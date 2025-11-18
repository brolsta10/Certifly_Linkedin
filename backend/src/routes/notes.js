import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, isRecruiterOrAdmin } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const createNoteSchema = z.object({
  candidateId: z.string(),
  note: z.string().min(1)
});

const updateNoteSchema = z.object({
  note: z.string().min(1)
});

// GET /api/notes - Get notes (filtered by company for recruiters)
router.get('/', authenticate, isRecruiterOrAdmin, async (req, res) => {
  try {
    const { candidateId } = req.query;

    const where = {};

    // Recruiters can only see notes from their company
    if (req.user.role === 'RECRUITER') {
      where.companyId = req.user.companyId;
    }

    if (candidateId) {
      where.candidateId = candidateId;
    }

    const notes = await prisma.recruiterNote.findMany({
      where,
      include: {
        recruiter: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        candidate: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        company: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({ notes });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// GET /api/notes/:id - Get single note
router.get('/:id', authenticate, isRecruiterOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const note = await prisma.recruiterNote.findUnique({
      where: { id },
      include: {
        recruiter: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        candidate: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        company: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Recruiters can only see notes from their company
    if (req.user.role === 'RECRUITER' && note.companyId !== req.user.companyId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    res.json({ note });
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// POST /api/notes - Create new note (recruiter/admin only)
router.post('/', authenticate, isRecruiterOrAdmin, async (req, res) => {
  try {
    const validatedData = createNoteSchema.parse(req.body);

    // Verify candidate exists
    const candidate = await prisma.user.findUnique({
      where: { id: validatedData.candidateId }
    });

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    if (candidate.role !== 'CANDIDATE') {
      return res.status(400).json({ error: 'User is not a candidate' });
    }

    // Recruiters must have a company
    if (req.user.role === 'RECRUITER' && !req.user.companyId) {
      return res.status(400).json({ error: 'Recruiter must belong to a company' });
    }

    // For admin, use a default company or require companyId
    let companyId = req.user.companyId;
    if (req.user.role === 'ADMIN') {
      if (!req.body.companyId) {
        return res.status(400).json({ error: 'Company ID required for admin notes' });
      }
      companyId = req.body.companyId;

      // Verify company exists
      const company = await prisma.company.findUnique({
        where: { id: companyId }
      });

      if (!company) {
        return res.status(404).json({ error: 'Company not found' });
      }
    }

    const note = await prisma.recruiterNote.create({
      data: {
        recruiterId: req.user.id,
        candidateId: validatedData.candidateId,
        companyId,
        note: validatedData.note
      },
      include: {
        recruiter: {
          select: {
            id: true,
            name: true,
            email: true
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
      message: 'Note created successfully',
      note
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create note error:', error);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// PUT /api/notes/:id - Update note
router.put('/:id', authenticate, isRecruiterOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const validatedData = updateNoteSchema.parse(req.body);

    const note = await prisma.recruiterNote.findUnique({
      where: { id }
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Only the note creator or admin can update
    if (req.user.role !== 'ADMIN' && note.recruiterId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Recruiters can only update notes from their company
    if (req.user.role === 'RECRUITER' && note.companyId !== req.user.companyId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const updatedNote = await prisma.recruiterNote.update({
      where: { id },
      data: validatedData,
      include: {
        recruiter: {
          select: {
            id: true,
            name: true,
            email: true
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

    res.json({
      message: 'Note updated successfully',
      note: updatedNote
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update note error:', error);
    res.status(500).json({ error: 'Failed to update note' });
  }
});

// DELETE /api/notes/:id - Delete note
router.delete('/:id', authenticate, isRecruiterOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const note = await prisma.recruiterNote.findUnique({
      where: { id }
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    // Only the note creator or admin can delete
    if (req.user.role !== 'ADMIN' && note.recruiterId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Recruiters can only delete notes from their company
    if (req.user.role === 'RECRUITER' && note.companyId !== req.user.companyId) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await prisma.recruiterNote.delete({
      where: { id }
    });

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

export default router;
