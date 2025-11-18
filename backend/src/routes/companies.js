import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, isAdmin, checkCompanyAccess } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createCompanySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  plan: z.string().default('free')
});

const updateCompanySchema = createCompanySchema.partial();

// GET /api/companies - Get all companies (admin only)
router.get('/', authenticate, isAdmin, async (req, res) => {
  try {
    const companies = await prisma.company.findMany({
      include: {
        _count: {
          select: {
            users: true,
            recruiterNotes: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    res.json({ companies });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
});

// GET /api/companies/:id - Get single company
router.get('/:id', authenticate, checkCompanyAccess, async (req, res) => {
  try {
    const { id } = req.params;

    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        _count: {
          select: {
            recruiterNotes: true
          }
        }
      }
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json({ company });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
});

// POST /api/companies - Create new company (admin only)
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const validatedData = createCompanySchema.parse(req.body);

    // Check if slug already exists
    const existing = await prisma.company.findUnique({
      where: { slug: validatedData.slug }
    });

    if (existing) {
      return res.status(400).json({ error: 'Company with this slug already exists' });
    }

    const company = await prisma.company.create({
      data: validatedData
    });

    res.status(201).json({
      message: 'Company created successfully',
      company
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create company error:', error);
    res.status(500).json({ error: 'Failed to create company' });
  }
});

// PUT /api/companies/:id - Update company (admin only)
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateCompanySchema.parse(req.body);

    const company = await prisma.company.findUnique({
      where: { id }
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    // If slug is being updated, check for duplicates
    if (validatedData.slug && validatedData.slug !== company.slug) {
      const existing = await prisma.company.findUnique({
        where: { slug: validatedData.slug }
      });

      if (existing) {
        return res.status(400).json({ error: 'Company with this slug already exists' });
      }
    }

    const updatedCompany = await prisma.company.update({
      where: { id },
      data: validatedData
    });

    res.json({
      message: 'Company updated successfully',
      company: updatedCompany
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update company error:', error);
    res.status(500).json({ error: 'Failed to update company' });
  }
});

// DELETE /api/companies/:id - Delete company (admin only)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true
          }
        }
      }
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    // Cannot delete company with users
    if (company._count.users > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete company with existing users',
        userCount: company._count.users
      });
    }

    await prisma.company.delete({
      where: { id }
    });

    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
});

export default router;
