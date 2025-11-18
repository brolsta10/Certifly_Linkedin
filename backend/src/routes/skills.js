import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createSkillSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  description: z.string().optional()
});

const updateSkillSchema = createSkillSchema.partial();

// GET /api/skills - Get all skills
router.get('/', authenticate, async (req, res) => {
  try {
    const { category, search } = req.query;

    const where = {};

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const skills = await prisma.skill.findMany({
      where,
      include: {
        _count: {
          select: {
            challenges: true,
            badges: true,
            userSkills: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    res.json({ skills });
  } catch (error) {
    console.error('Get skills error:', error);
    res.status(500).json({ error: 'Failed to fetch skills' });
  }
});

// GET /api/skills/categories - Get all skill categories
router.get('/categories', authenticate, async (req, res) => {
  try {
    const skills = await prisma.skill.findMany({
      select: {
        category: true
      },
      distinct: ['category']
    });

    const categories = skills.map(s => s.category).sort();

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET /api/skills/:id - Get single skill
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const skill = await prisma.skill.findUnique({
      where: { id },
      include: {
        challenges: {
          include: {
            challenge: {
              select: {
                id: true,
                title: true,
                difficulty: true,
                status: true
              }
            }
          }
        },
        badges: {
          select: {
            id: true,
            title: true,
            description: true,
            icon: true
          }
        },
        _count: {
          select: {
            userSkills: true
          }
        }
      }
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    res.json({ skill });
  } catch (error) {
    console.error('Get skill error:', error);
    res.status(500).json({ error: 'Failed to fetch skill' });
  }
});

// POST /api/skills - Create new skill (admin only)
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const validatedData = createSkillSchema.parse(req.body);

    // Check if skill already exists
    const existing = await prisma.skill.findFirst({
      where: {
        name: {
          equals: validatedData.name,
          mode: 'insensitive'
        }
      }
    });

    if (existing) {
      return res.status(400).json({ error: 'Skill with this name already exists' });
    }

    const skill = await prisma.skill.create({
      data: validatedData
    });

    res.status(201).json({
      message: 'Skill created successfully',
      skill
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create skill error:', error);
    res.status(500).json({ error: 'Failed to create skill' });
  }
});

// PUT /api/skills/:id - Update skill (admin only)
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateSkillSchema.parse(req.body);

    const skill = await prisma.skill.findUnique({
      where: { id }
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    // If name is being updated, check for duplicates
    if (validatedData.name && validatedData.name !== skill.name) {
      const existing = await prisma.skill.findFirst({
        where: {
          name: {
            equals: validatedData.name,
            mode: 'insensitive'
          },
          id: {
            not: id
          }
        }
      });

      if (existing) {
        return res.status(400).json({ error: 'Skill with this name already exists' });
      }
    }

    const updatedSkill = await prisma.skill.update({
      where: { id },
      data: validatedData
    });

    res.json({
      message: 'Skill updated successfully',
      skill: updatedSkill
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update skill error:', error);
    res.status(500).json({ error: 'Failed to update skill' });
  }
});

// DELETE /api/skills/:id - Delete skill (admin only)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const skill = await prisma.skill.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            challenges: true,
            badges: true,
            userSkills: true
          }
        }
      }
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    // Check if skill is in use
    if (skill._count.challenges > 0 || skill._count.badges > 0 || skill._count.userSkills > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete skill that is in use',
        usage: {
          challenges: skill._count.challenges,
          badges: skill._count.badges,
          users: skill._count.userSkills
        }
      });
    }

    await prisma.skill.delete({
      where: { id }
    });

    res.json({ message: 'Skill deleted successfully' });
  } catch (error) {
    console.error('Delete skill error:', error);
    res.status(500).json({ error: 'Failed to delete skill' });
  }
});

export default router;
