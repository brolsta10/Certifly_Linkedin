import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, isCandidate, isRecruiterOrAdmin } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createSubmissionSchema = z.object({
  challengeId: z.string(),
  evidenceUrl: z.string().url().optional(),
  evidence: z.string().optional(),
  notes: z.string().optional(),
  verificationScore: z.number().min(0).max(1).optional(),
  verificationSummary: z.string().optional()
});

const updateSubmissionSchema = z.object({
  evidenceUrl: z.string().url().optional(),
  evidence: z.string().optional(),
  notes: z.string().optional()
});

// GET /api/submissions - Get submissions (filtered by role)
router.get('/', authenticate, async (req, res) => {
  try {
    const { 
      challengeId, 
      status, 
      candidateId,
      page = '1',
      limit = '10'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = {};

    // Candidates can only see their own submissions
    if (req.user.role === 'CANDIDATE') {
      where.candidateId = req.user.id;
    } else if (candidateId) {
      where.candidateId = candidateId;
    }

    if (challengeId) {
      where.challengeId = challengeId;
    }

    if (status) {
      where.status = status;
    }

    const [submissions, total] = await Promise.all([
      prisma.submission.findMany({
        where,
        include: {
          challenge: {
            select: {
              id: true,
              title: true,
              difficulty: true,
              maxScore: true
            }
          },
          candidate: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          reviews: {
            include: {
              reviewer: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            },
            orderBy: {
              createdAt: 'desc'
            }
          },
          _count: {
            select: {
              reviews: true,
              verificationSessions: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limitNum
      }),
      prisma.submission.count({ where })
    ]);

    res.json({
      submissions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

// GET /api/submissions/:id - Get single submission
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await prisma.submission.findUnique({
      where: { id },
      include: {
        challenge: {
          include: {
            skills: {
              include: {
                skill: true
              }
            }
          }
        },
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
            bio: true
          }
        },
        reviews: {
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
        },
        verificationSessions: {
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
        },
        awardedBadges: {
          include: {
            badge: {
              include: {
                skill: true
              }
            }
          }
        }
      }
    });

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Candidates can only see their own submissions
    if (req.user.role === 'CANDIDATE' && submission.candidateId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json({ submission });
  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({ error: 'Failed to fetch submission' });
  }
});

// POST /api/submissions - Create new submission (candidate only)
router.post('/', authenticate, isCandidate, async (req, res) => {
  try {
    const validatedData = createSubmissionSchema.parse(req.body);

    // Verify challenge exists and is published
    const challenge = await prisma.challenge.findUnique({
      where: { id: validatedData.challengeId }
    });

    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    if (challenge.status !== 'PUBLISHED') {
      return res.status(400).json({ error: 'Challenge is not published' });
    }

    // Check if user already has a pending submission for this challenge
    const existingSubmission = await prisma.submission.findFirst({
      where: {
        challengeId: validatedData.challengeId,
        candidateId: req.user.id,
        status: 'PENDING'
      }
    });

    if (existingSubmission) {
      return res.status(400).json({ 
        error: 'You already have a pending submission for this challenge',
        submissionId: existingSubmission.id
      });
    }

    // Create submission
    const submission = await prisma.submission.create({
      data: {
        ...validatedData,
        candidateId: req.user.id,
        status: 'PENDING'
      },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            difficulty: true,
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
    });

    res.status(201).json({
      message: 'Submission created successfully',
      submission
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create submission error:', error);
    res.status(500).json({ error: 'Failed to create submission' });
  }
});

// PUT /api/submissions/:id - Update submission (candidate only, before review)
router.put('/:id', authenticate, isCandidate, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateSubmissionSchema.parse(req.body);

    const submission = await prisma.submission.findUnique({
      where: { id }
    });

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Only owner can update
    if (submission.candidateId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Can only update pending submissions
    if (submission.status !== 'PENDING') {
      return res.status(400).json({ 
        error: 'Cannot update submission that has been reviewed',
        status: submission.status
      });
    }

    const updatedSubmission = await prisma.submission.update({
      where: { id },
      data: validatedData,
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            difficulty: true,
            maxScore: true
          }
        }
      }
    });

    res.json({
      message: 'Submission updated successfully',
      submission: updatedSubmission
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update submission error:', error);
    res.status(500).json({ error: 'Failed to update submission' });
  }
});

// DELETE /api/submissions/:id - Delete submission (candidate only, before review)
router.delete('/:id', authenticate, isCandidate, async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await prisma.submission.findUnique({
      where: { id },
      include: {
        reviews: true
      }
    });

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Only owner can delete
    if (submission.candidateId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Cannot delete if already reviewed
    if (submission.reviews.length > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete submission that has been reviewed'
      });
    }

    await prisma.submission.delete({
      where: { id }
    });

    res.json({ message: 'Submission deleted successfully' });
  } catch (error) {
    console.error('Delete submission error:', error);
    res.status(500).json({ error: 'Failed to delete submission' });
  }
});

// GET /api/submissions/stats/overview - Get submission statistics
router.get('/stats/overview', authenticate, async (req, res) => {
  try {
    const where = {};

    // Candidates see only their stats
    if (req.user.role === 'CANDIDATE') {
      where.candidateId = req.user.id;
    }

    const [total, pending, approved, rejected] = await Promise.all([
      prisma.submission.count({ where }),
      prisma.submission.count({ where: { ...where, status: 'PENDING' } }),
      prisma.submission.count({ where: { ...where, status: 'APPROVED' } }),
      prisma.submission.count({ where: { ...where, status: 'REJECTED' } })
    ]);

    // Get average verification score
    const avgVerification = await prisma.submission.aggregate({
      where: {
        ...where,
        verificationScore: {
          not: null
        }
      },
      _avg: {
        verificationScore: true
      }
    });

    res.json({
      stats: {
        total,
        pending,
        approved,
        rejected,
        averageVerificationScore: avgVerification._avg.verificationScore || 0
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;
