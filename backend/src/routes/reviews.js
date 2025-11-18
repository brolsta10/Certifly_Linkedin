import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, isRecruiterOrAdmin } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schema
const createReviewSchema = z.object({
  submissionId: z.string(),
  score: z.number().int().min(0),
  feedback: z.string().optional(),
  status: z.enum(['APPROVED', 'REJECTED'])
});

// POST /api/reviews - Create review (recruiter/admin only)
router.post('/', authenticate, isRecruiterOrAdmin, async (req, res) => {
  try {
    const validatedData = createReviewSchema.parse(req.body);

    // Get submission with challenge info
    const submission = await prisma.submission.findUnique({
      where: { id: validatedData.submissionId },
      include: {
        challenge: true,
        candidate: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Validate score against challenge maxScore
    if (validatedData.score > submission.challenge.maxScore) {
      return res.status(400).json({ 
        error: `Score cannot exceed challenge max score of ${submission.challenge.maxScore}`
      });
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        submissionId: validatedData.submissionId,
        reviewerId: req.user.id,
        score: validatedData.score,
        feedback: validatedData.feedback
      },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    // Update submission status
    await prisma.submission.update({
      where: { id: validatedData.submissionId },
      data: {
        status: validatedData.status
      }
    });

    // Check if badge should be awarded
    if (validatedData.status === 'APPROVED') {
      await checkAndAwardBadges(submission, validatedData.score);
    }

    res.status(201).json({
      message: 'Review created successfully',
      review
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Failed to create review' });
  }
});

// Helper function to check and award badges
async function checkAndAwardBadges(submission, score) {
  try {
    // Get challenge skills
    const challenge = await prisma.challenge.findUnique({
      where: { id: submission.challengeId },
      include: {
        skills: {
          include: {
            skill: true
          }
        }
      }
    });

    if (!challenge) return;

    // Check each skill for eligible badges
    for (const challengeSkill of challenge.skills) {
      const badges = await prisma.badge.findMany({
        where: {
          skillId: challengeSkill.skillId,
          minScoreRequired: {
            lte: score
          }
        }
      });

      // Award badges that user doesn't already have
      for (const badge of badges) {
        const existingBadge = await prisma.userBadge.findUnique({
          where: {
            badgeId_userId: {
              badgeId: badge.id,
              userId: submission.candidateId
            }
          }
        });

        if (!existingBadge) {
          await prisma.userBadge.create({
            data: {
              badgeId: badge.id,
              userId: submission.candidateId,
              sourceSubmissionId: submission.id
            }
          });
        }
      }
    }
  } catch (error) {
    console.error('Error awarding badges:', error);
  }
}

// GET /api/reviews/:id - Get single review
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const review = await prisma.review.findUnique({
      where: { id },
      include: {
        submission: {
          include: {
            challenge: {
              select: {
                id: true,
                title: true,
                maxScore: true
              }
            },
            candidate: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        reviewer: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      }
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // Candidates can only see reviews of their own submissions
    if (req.user.role === 'CANDIDATE' && review.submission.candidateId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json({ review });
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({ error: 'Failed to fetch review' });
  }
});

// GET /api/reviews/submission/:submissionId - Get reviews for a submission
router.get('/submission/:submissionId', authenticate, async (req, res) => {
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

    // Candidates can only see reviews of their own submissions
    if (req.user.role === 'CANDIDATE' && submission.candidateId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const reviews = await prisma.review.findMany({
      where: { submissionId },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({ reviews });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

export default router;
