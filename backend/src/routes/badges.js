import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createBadgeSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  skillId: z.string().optional(),
  minScoreRequired: z.number().int().min(0).default(0),
  icon: z.string().optional()
});

const updateBadgeSchema = createBadgeSchema.partial();

// GET /api/badges - Get all badges
router.get('/', authenticate, async (req, res) => {
  try {
    const { skillId } = req.query;

    const where = {};

    if (skillId) {
      where.skillId = skillId;
    }

    const badges = await prisma.badge.findMany({
      where,
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true
          }
        },
        _count: {
          select: {
            userBadges: true
          }
        }
      },
      orderBy: {
        title: 'asc'
      }
    });

    res.json({ badges });
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({ error: 'Failed to fetch badges' });
  }
});

// GET /api/badges/:id - Get single badge
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const badge = await prisma.badge.findUnique({
      where: { id },
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true
          }
        },
        userBadges: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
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
          },
          take: 10
        },
        _count: {
          select: {
            userBadges: true
          }
        }
      }
    });

    if (!badge) {
      return res.status(404).json({ error: 'Badge not found' });
    }

    res.json({ badge });
  } catch (error) {
    console.error('Get badge error:', error);
    res.status(500).json({ error: 'Failed to fetch badge' });
  }
});

// POST /api/badges - Create new badge (admin only)
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const validatedData = createBadgeSchema.parse(req.body);

    // Verify skill exists if provided
    if (validatedData.skillId) {
      const skill = await prisma.skill.findUnique({
        where: { id: validatedData.skillId }
      });

      if (!skill) {
        return res.status(400).json({ error: 'Invalid skill ID' });
      }
    }

    const badge = await prisma.badge.create({
      data: validatedData,
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true
          }
        }
      }
    });

    res.status(201).json({
      message: 'Badge created successfully',
      badge
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create badge error:', error);
    res.status(500).json({ error: 'Failed to create badge' });
  }
});

// PUT /api/badges/:id - Update badge (admin only)
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateBadgeSchema.parse(req.body);

    const badge = await prisma.badge.findUnique({
      where: { id }
    });

    if (!badge) {
      return res.status(404).json({ error: 'Badge not found' });
    }

    // Verify skill exists if provided
    if (validatedData.skillId) {
      const skill = await prisma.skill.findUnique({
        where: { id: validatedData.skillId }
      });

      if (!skill) {
        return res.status(400).json({ error: 'Invalid skill ID' });
      }
    }

    const updatedBadge = await prisma.badge.update({
      where: { id },
      data: validatedData,
      include: {
        skill: {
          select: {
            id: true,
            name: true,
            category: true
          }
        }
      }
    });

    res.json({
      message: 'Badge updated successfully',
      badge: updatedBadge
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update badge error:', error);
    res.status(500).json({ error: 'Failed to update badge' });
  }
});

// DELETE /api/badges/:id - Delete badge (admin only)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const badge = await prisma.badge.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            userBadges: true
          }
        }
      }
    });

    if (!badge) {
      return res.status(404).json({ error: 'Badge not found' });
    }

    // Warn if badge has been awarded
    if (badge._count.userBadges > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete badge that has been awarded to users',
        awardedCount: badge._count.userBadges
      });
    }

    await prisma.badge.delete({
      where: { id }
    });

    res.json({ message: 'Badge deleted successfully' });
  } catch (error) {
    console.error('Delete badge error:', error);
    res.status(500).json({ error: 'Failed to delete badge' });
  }
});

// GET /api/badges/user/:userId - Get badges for a user
router.get('/user/:userId', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;

    // Users can only see their own badges unless they're admin/recruiter
    if (req.user.role === 'CANDIDATE' && req.user.id !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const userBadges = await prisma.userBadge.findMany({
      where: { userId },
      include: {
        badge: {
          include: {
            skill: {
              select: {
                id: true,
                name: true,
                category: true
              }
            }
          }
        },
        sourceSubmission: {
          include: {
            challenge: {
              select: {
                id: true,
                title: true
              }
            }
          }
        }
      },
      orderBy: {
        awardedAt: 'desc'
      }
    });

    res.json({ badges: userBadges });
  } catch (error) {
    console.error('Get user badges error:', error);
    res.status(500).json({ error: 'Failed to fetch user badges' });
  }
});

export default router;
