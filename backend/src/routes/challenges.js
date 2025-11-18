import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createChallengeSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  maxScore: z.number().int().positive().default(100),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
  skillIds: z.array(z.string()).min(1),
  sourcePackId: z.string().optional()
});

const updateChallengeSchema = createChallengeSchema.partial();

// GET /api/challenges - Get all challenges (with filters)
router.get('/', authenticate, async (req, res) => {
  try {
    const { 
      difficulty, 
      status, 
      skillId, 
      search,
      page = '1',
      limit = '10'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where = {};

    // Only show published challenges to non-admins
    if (req.user.role !== 'ADMIN') {
      where.status = 'PUBLISHED';
    } else if (status) {
      where.status = status;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (skillId) {
      where.skills = {
        some: {
          skillId: skillId
        }
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [challenges, total] = await Promise.all([
      prisma.challenge.findMany({
        where,
        include: {
          skills: {
            include: {
              skill: true
            }
          },
          sourcePack: {
            select: {
              id: true,
              name: true
            }
          },
          _count: {
            select: {
              submissions: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limitNum
      }),
      prisma.challenge.count({ where })
    ]);

    res.json({
      challenges,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get challenges error:', error);
    res.status(500).json({ error: 'Failed to fetch challenges' });
  }
});

// GET /api/challenges/:id - Get single challenge
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        skills: {
          include: {
            skill: true
          }
        },
        sourcePack: {
          select: {
            id: true,
            name: true,
            description: true
          }
        },
        submissions: {
          where: {
            candidateId: req.user.id
          },
          orderBy: {
            createdAt: 'desc'
          },
          take: 1
        },
        _count: {
          select: {
            submissions: true
          }
        }
      }
    });

    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    // Non-admins can only see published challenges
    if (req.user.role !== 'ADMIN' && challenge.status !== 'PUBLISHED') {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    res.json({ challenge });
  } catch (error) {
    console.error('Get challenge error:', error);
    res.status(500).json({ error: 'Failed to fetch challenge' });
  }
});

// POST /api/challenges - Create new challenge (admin only)
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const validatedData = createChallengeSchema.parse(req.body);
    const { skillIds, ...challengeData } = validatedData;

    // Verify all skills exist
    const skills = await prisma.skill.findMany({
      where: {
        id: {
          in: skillIds
        }
      }
    });

    if (skills.length !== skillIds.length) {
      return res.status(400).json({ error: 'One or more invalid skill IDs' });
    }

    // Create challenge with skills
    const challenge = await prisma.challenge.create({
      data: {
        ...challengeData,
        skills: {
          create: skillIds.map(skillId => ({
            skillId
          }))
        }
      },
      include: {
        skills: {
          include: {
            skill: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Challenge created successfully',
      challenge
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create challenge error:', error);
    res.status(500).json({ error: 'Failed to create challenge' });
  }
});

// PUT /api/challenges/:id - Update challenge (admin only)
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateChallengeSchema.parse(req.body);
    const { skillIds, ...challengeData } = validatedData;

    // Check if challenge exists
    const existingChallenge = await prisma.challenge.findUnique({
      where: { id }
    });

    if (!existingChallenge) {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    // Update challenge
    const updateData = { ...challengeData };

    // If skillIds provided, update skills
    if (skillIds) {
      // Verify all skills exist
      const skills = await prisma.skill.findMany({
        where: {
          id: {
            in: skillIds
          }
        }
      });

      if (skills.length !== skillIds.length) {
        return res.status(400).json({ error: 'One or more invalid skill IDs' });
      }

      // Delete existing skills and create new ones
      await prisma.challengeSkill.deleteMany({
        where: { challengeId: id }
      });

      updateData.skills = {
        create: skillIds.map(skillId => ({
          skillId
        }))
      };
    }

    const challenge = await prisma.challenge.update({
      where: { id },
      data: updateData,
      include: {
        skills: {
          include: {
            skill: true
          }
        }
      }
    });

    res.json({
      message: 'Challenge updated successfully',
      challenge
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update challenge error:', error);
    res.status(500).json({ error: 'Failed to update challenge' });
  }
});

// DELETE /api/challenges/:id - Delete challenge (admin only)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            submissions: true
          }
        }
      }
    });

    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    // Warn if challenge has submissions
    if (challenge._count.submissions > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete challenge with existing submissions',
        submissionsCount: challenge._count.submissions
      });
    }

    await prisma.challenge.delete({
      where: { id }
    });

    res.json({ message: 'Challenge deleted successfully' });
  } catch (error) {
    console.error('Delete challenge error:', error);
    res.status(500).json({ error: 'Failed to delete challenge' });
  }
});

// GET /api/challenges/:id/leaderboard - Get challenge leaderboard
router.get('/:id/leaderboard', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = '10' } = req.query;

    const challenge = await prisma.challenge.findUnique({
      where: { id }
    });

    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' });
    }

    // Get top submissions with reviews
    const topSubmissions = await prisma.submission.findMany({
      where: {
        challengeId: id,
        status: 'APPROVED'
      },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        reviews: {
          orderBy: {
            createdAt: 'desc'
          },
          take: 1
        }
      },
      orderBy: {
        reviews: {
          _count: 'desc'
        }
      },
      take: parseInt(limit)
    });

    // Calculate scores and sort
    const leaderboard = topSubmissions
      .map(submission => ({
        rank: 0, // Will be set below
        candidate: submission.candidate,
        score: submission.reviews[0]?.score || 0,
        verificationScore: submission.verificationScore,
        submittedAt: submission.createdAt
      }))
      .sort((a, b) => b.score - a.score)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));

    res.json({ leaderboard });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

export default router;
