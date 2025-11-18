import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schema
const createVerificationSessionSchema = z.object({
  submissionId: z.string().optional(),
  verificationGameId: z.string(),
  rawData: z.object({}).passthrough(),
  score: z.number().min(0).max(1),
  passed: z.boolean()
});

// GET /api/verification/games - Get all verification games
router.get('/games', authenticate, async (req, res) => {
  try {
    const games = await prisma.verificationGame.findMany({
      orderBy: {
        name: 'asc'
      }
    });

    // Parse config JSON for each game
    const gamesWithParsedConfig = games.map(game => ({
      ...game,
      config: JSON.parse(game.config)
    }));

    res.json({ games: gamesWithParsedConfig });
  } catch (error) {
    console.error('Get verification games error:', error);
    res.status(500).json({ error: 'Failed to fetch verification games' });
  }
});

// GET /api/verification/games/:id - Get single verification game
router.get('/games/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const game = await prisma.verificationGame.findUnique({
      where: { id }
    });

    if (!game) {
      return res.status(404).json({ error: 'Verification game not found' });
    }

    res.json({ 
      game: {
        ...game,
        config: JSON.parse(game.config)
      }
    });
  } catch (error) {
    console.error('Get verification game error:', error);
    res.status(500).json({ error: 'Failed to fetch verification game' });
  }
});

// POST /api/verification/sessions - Create verification session
router.post('/sessions', authenticate, async (req, res) => {
  try {
    const validatedData = createVerificationSessionSchema.parse(req.body);

    // Verify game exists
    const game = await prisma.verificationGame.findUnique({
      where: { id: validatedData.verificationGameId }
    });

    if (!game) {
      return res.status(404).json({ error: 'Verification game not found' });
    }

    // If submissionId provided, verify it exists and belongs to user
    if (validatedData.submissionId) {
      const submission = await prisma.submission.findUnique({
        where: { id: validatedData.submissionId }
      });

      if (!submission) {
        return res.status(404).json({ error: 'Submission not found' });
      }

      if (submission.candidateId !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    // Create verification session
    const session = await prisma.verificationSession.create({
      data: {
        submissionId: validatedData.submissionId,
        userId: req.user.id,
        verificationGameId: validatedData.verificationGameId,
        rawData: JSON.stringify(validatedData.rawData),
        score: validatedData.score,
        passed: validatedData.passed
      },
      include: {
        verificationGame: {
          select: {
            id: true,
            name: true,
            type: true
          }
        }
      }
    });

    // Update submission verification score if submissionId provided
    if (validatedData.submissionId) {
      await updateSubmissionVerificationScore(validatedData.submissionId);
    }

    res.status(201).json({
      message: 'Verification session created successfully',
      session: {
        ...session,
        rawData: JSON.parse(session.rawData)
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create verification session error:', error);
    res.status(500).json({ error: 'Failed to create verification session' });
  }
});

// Helper function to update submission verification score
async function updateSubmissionVerificationScore(submissionId) {
  try {
    // Get all verification sessions for this submission
    const sessions = await prisma.verificationSession.findMany({
      where: { submissionId },
      orderBy: { createdAt: 'desc' }
    });

    if (sessions.length === 0) return;

    // Calculate average score
    const avgScore = sessions.reduce((sum, s) => sum + s.score, 0) / sessions.length;
    
    // Generate summary
    const passedCount = sessions.filter(s => s.passed).length;
    const summary = `${passedCount}/${sessions.length} verification checks passed. Average score: ${(avgScore * 100).toFixed(1)}%`;

    // Update submission
    await prisma.submission.update({
      where: { id: submissionId },
      data: {
        verificationScore: avgScore,
        verificationSummary: summary
      }
    });
  } catch (error) {
    console.error('Error updating submission verification score:', error);
  }
}

// GET /api/verification/sessions/:id - Get verification session
router.get('/sessions/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const session = await prisma.verificationSession.findUnique({
      where: { id },
      include: {
        verificationGame: true,
        submission: {
          include: {
            challenge: {
              select: {
                id: true,
                title: true
              }
            }
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!session) {
      return res.status(404).json({ error: 'Verification session not found' });
    }

    // Users can only see their own sessions, unless they're admin/recruiter
    if (req.user.role === 'CANDIDATE' && session.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json({ 
      session: {
        ...session,
        rawData: JSON.parse(session.rawData),
        verificationGame: {
          ...session.verificationGame,
          config: JSON.parse(session.verificationGame.config)
        }
      }
    });
  } catch (error) {
    console.error('Get verification session error:', error);
    res.status(500).json({ error: 'Failed to fetch verification session' });
  }
});

// GET /api/verification/sessions/submission/:submissionId - Get sessions for submission
router.get('/sessions/submission/:submissionId', authenticate, async (req, res) => {
  try {
    const { submissionId } = req.params;

    // Check if submission exists and user has access
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      select: {
        candidateId: true
      }
    });

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Candidates can only see sessions for their own submissions
    if (req.user.role === 'CANDIDATE' && submission.candidateId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const sessions = await prisma.verificationSession.findMany({
      where: { submissionId },
      include: {
        verificationGame: {
          select: {
            id: true,
            name: true,
            type: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const sessionsWithParsedData = sessions.map(session => ({
      ...session,
      rawData: JSON.parse(session.rawData)
    }));

    res.json({ sessions: sessionsWithParsedData });
  } catch (error) {
    console.error('Get verification sessions error:', error);
    res.status(500).json({ error: 'Failed to fetch verification sessions' });
  }
});

// POST /api/verification/analyze - Analyze verification data (helper endpoint)
router.post('/analyze', authenticate, async (req, res) => {
  try {
    const { type, data } = req.body;

    let score = 0;
    let passed = false;
    let analysis = {};

    switch (type) {
      case 'mouse_path':
        analysis = analyzeMousePath(data);
        score = analysis.score;
        passed = score >= 0.7;
        break;

      case 'drag_order':
        analysis = analyzeDragOrder(data);
        score = analysis.score;
        passed = score >= 0.8;
        break;

      case 'reading_comprehension':
        analysis = analyzeReadingComprehension(data);
        score = analysis.score;
        passed = score >= 0.7;
        break;

      default:
        return res.status(400).json({ error: 'Invalid verification type' });
    }

    res.json({
      score,
      passed,
      analysis
    });
  } catch (error) {
    console.error('Analyze verification error:', error);
    res.status(500).json({ error: 'Failed to analyze verification data' });
  }
});

// Analysis helper functions
function analyzeMousePath(data) {
  const { points = [], duration = 0 } = data;
  
  if (points.length < 50) {
    return { score: 0.3, reason: 'Insufficient mouse movement data' };
  }

  // Calculate smoothness (variance in distances between points)
  const distances = [];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    distances.push(Math.sqrt(dx * dx + dy * dy));
  }

  const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length;
  const variance = distances.reduce((sum, d) => sum + Math.pow(d - avgDistance, 2), 0) / distances.length;
  const smoothness = 1 / (1 + variance / 100);

  // Check duration (humans take time)
  const durationScore = Math.min(duration / 3000, 1);

  const finalScore = (smoothness * 0.7 + durationScore * 0.3);

  return {
    score: Math.min(finalScore, 1),
    smoothness,
    durationScore,
    pointsCount: points.length,
    duration
  };
}

function analyzeDragOrder(data) {
  const { items = [], timeTaken = 0, correctOrder = [] } = data;
  
  // Check if order is correct
  const isCorrect = JSON.stringify(items) === JSON.stringify(correctOrder);
  
  // Check time (too fast = suspicious)
  const minExpectedTime = 2000;
  const timeScore = Math.min(timeTaken / minExpectedTime, 1);

  const finalScore = isCorrect ? timeScore : 0;

  return {
    score: finalScore,
    isCorrect,
    timeTaken,
    timeScore
  };
}

function analyzeReadingComprehension(data) {
  const { answers = [], correctAnswers = [], readTime = 0 } = data;
  
  // Calculate accuracy
  let correct = 0;
  for (let i = 0; i < answers.length; i++) {
    if (answers[i] === correctAnswers[i]) {
      correct++;
    }
  }
  const accuracy = correct / correctAnswers.length;

  // Check read time (too fast = suspicious)
  const minReadTime = 5000;
  const readTimeScore = Math.min(readTime / minReadTime, 1);

  const finalScore = accuracy * 0.7 + readTimeScore * 0.3;

  return {
    score: finalScore,
    accuracy,
    readTimeScore,
    correctCount: correct,
    totalQuestions: correctAnswers.length
  };
}

export default router;
