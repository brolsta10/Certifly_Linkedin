import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, isAdmin, isRecruiterOrAdmin } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().optional(),
  skillIds: z.array(z.string()).optional()
});

// GET /api/users - Get all users (admin/recruiter only)
router.get('/', authenticate, isRecruiterOrAdmin, async (req, res) => {
  try {
    const { role, search, page = '1', limit = '10' } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const where = {};

    if (role) {
      where.role = role;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          companyId: true,
          bio: true,
          createdAt: true,
          company: {
            select: {
              id: true,
              name: true,
              slug: true
            }
          },
          _count: {
            select: {
              submissions: true,
              badges: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limitNum
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET /api/users/:id - Get single user
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        companyId: true,
        bio: true,
        createdAt: true,
        company: {
          select: {
            id: true,
            name: true,
            slug: true,
            plan: true
          }
        },
        userSkills: {
          include: {
            skill: true
          }
        },
        badges: {
          include: {
            badge: {
              include: {
                skill: true
              }
            },
            sourceSubmission: {
              select: {
                id: true,
                challengeId: true
              }
            }
          },
          orderBy: {
            awardedAt: 'desc'
          }
        },
        submissions: {
          where: {
            status: 'APPROVED'
          },
          include: {
            challenge: {
              select: {
                id: true,
                title: true,
                difficulty: true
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
            createdAt: 'desc'
          },
          take: 5
        },
        _count: {
          select: {
            submissions: true,
            reviews: true,
            badges: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateUserSchema.parse(req.body);

    // Users can only update their own profile unless they're admin
    if (req.user.role !== 'ADMIN' && req.user.id !== id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { skillIds, ...userData } = validatedData;

    // Update user data
    const updatedUser = await prisma.user.update({
      where: { id },
      data: userData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        companyId: true,
        bio: true,
        createdAt: true
      }
    });

    // Update skills if provided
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

      // Delete existing user skills
      await prisma.userSkill.deleteMany({
        where: { userId: id }
      });

      // Create new user skills
      await prisma.userSkill.createMany({
        data: skillIds.map(skillId => ({
          userId: id,
          skillId
        }))
      });
    }

    // Fetch updated user with skills
    const userWithSkills = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        companyId: true,
        bio: true,
        createdAt: true,
        userSkills: {
          include: {
            skill: true
          }
        }
      }
    });

    res.json({
      message: 'User updated successfully',
      user: userWithSkills
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// DELETE /api/users/:id - Delete user (admin only)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Cannot delete yourself
    if (user.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    await prisma.user.delete({
      where: { id }
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// GET /api/users/:id/stats - Get user statistics
router.get('/:id/stats', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Users can only see their own stats unless they're admin/recruiter
    if (req.user.role === 'CANDIDATE' && req.user.id !== id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [
      totalSubmissions,
      approvedSubmissions,
      pendingSubmissions,
      rejectedSubmissions,
      totalBadges,
      avgVerificationScore
    ] = await Promise.all([
      prisma.submission.count({ where: { candidateId: id } }),
      prisma.submission.count({ where: { candidateId: id, status: 'APPROVED' } }),
      prisma.submission.count({ where: { candidateId: id, status: 'PENDING' } }),
      prisma.submission.count({ where: { candidateId: id, status: 'REJECTED' } }),
      prisma.userBadge.count({ where: { userId: id } }),
      prisma.submission.aggregate({
        where: {
          candidateId: id,
          verificationScore: { not: null }
        },
        _avg: {
          verificationScore: true
        }
      })
    ]);

    // Get average score from reviews
    const reviewsWithScores = await prisma.review.findMany({
      where: {
        submission: {
          candidateId: id
        }
      },
      select: {
        score: true
      }
    });

    const avgScore = reviewsWithScores.length > 0
      ? reviewsWithScores.reduce((sum, r) => sum + r.score, 0) / reviewsWithScores.length
      : 0;

    res.json({
      stats: {
        submissions: {
          total: totalSubmissions,
          approved: approvedSubmissions,
          pending: pendingSubmissions,
          rejected: rejectedSubmissions
        },
        badges: totalBadges,
        averageScore: Math.round(avgScore),
        averageVerificationScore: avgVerificationScore._avg.verificationScore || 0
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Failed to fetch user statistics' });
  }
});

export default router;
