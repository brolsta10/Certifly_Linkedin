import express from 'express';
import multer from 'multer';
import { PrismaClient } from '@prisma/client';
import { authenticate, isAdmin } from '../middleware/auth.js';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const prisma = new PrismaClient();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/challenges');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error, null);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'challenge-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760 // 10MB default
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.ts', '.tsx', '.js', '.jsx', '.json'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only .ts, .tsx, .js, .jsx, and .json files are allowed.'));
    }
  }
});

// POST /api/import/challenges - Import challenges from file
router.post('/challenges', authenticate, isAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const fileContent = await fs.readFile(filePath, 'utf-8');

    // Parse the file content
    let challenges;
    try {
      challenges = await parseChallengFile(fileContent, req.file.originalname);
    } catch (parseError) {
      await fs.unlink(filePath); // Clean up uploaded file
      return res.status(400).json({ 
        error: 'Failed to parse challenge file',
        details: parseError.message
      });
    }

    if (!Array.isArray(challenges) || challenges.length === 0) {
      await fs.unlink(filePath);
      return res.status(400).json({ error: 'No valid challenges found in file' });
    }

    // Create challenge pack
    const packName = req.body.packName || path.basename(req.file.originalname, path.extname(req.file.originalname));
    const packDescription = req.body.packDescription || `Imported from ${req.file.originalname}`;

    const challengePack = await prisma.challengePack.create({
      data: {
        name: packName,
        description: packDescription,
        sourceFileName: req.file.originalname
      }
    });

    // Import challenges
    const importedChallenges = [];
    const errors = [];

    for (const challengeData of challenges) {
      try {
        const imported = await importChallenge(challengeData, challengePack.id);
        importedChallenges.push(imported);
      } catch (error) {
        errors.push({
          challenge: challengeData.title || 'Unknown',
          error: error.message
        });
      }
    }

    // Clean up uploaded file
    await fs.unlink(filePath);

    res.status(201).json({
      message: 'Challenges imported successfully',
      challengePack: {
        id: challengePack.id,
        name: challengePack.name,
        description: challengePack.description
      },
      imported: importedChallenges.length,
      total: challenges.length,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Import challenges error:', error);
    
    // Clean up uploaded file on error
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to clean up file:', unlinkError);
      }
    }

    res.status(500).json({ error: 'Failed to import challenges' });
  }
});

// Helper function to parse challenge file
async function parseChallengFile(content, filename) {
  const ext = path.extname(filename).toLowerCase();

  if (ext === '.json') {
    return JSON.parse(content);
  }

  // For .ts, .tsx, .js, .jsx files, try to extract exported data
  // Remove TypeScript types and extract the export
  let cleanContent = content
    .replace(/import\s+.*?from\s+['"].*?['"];?/g, '') // Remove imports
    .replace(/export\s+default\s+/, '') // Remove export default
    .replace(/export\s+/, '') // Remove export
    .replace(/:\s*\w+(\[\])?/g, '') // Remove type annotations
    .replace(/as\s+const/g, '') // Remove as const
    .trim();

  // Remove trailing semicolon
  if (cleanContent.endsWith(';')) {
    cleanContent = cleanContent.slice(0, -1);
  }

  // Try to parse as JSON
  try {
    return JSON.parse(cleanContent);
  } catch (error) {
    // If direct JSON parse fails, try to evaluate as JavaScript
    // This is a simplified approach - in production, use a proper parser
    const match = cleanContent.match(/\[[\s\S]*\]/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('Could not parse challenge data from file');
  }
}

// Helper function to import a single challenge
async function importChallenge(challengeData, packId) {
  // Validate required fields
  if (!challengeData.title || !challengeData.description) {
    throw new Error('Challenge must have title and description');
  }

  // Validate difficulty
  const validDifficulties = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
  const difficulty = challengeData.difficulty?.toUpperCase() || 'BEGINNER';
  if (!validDifficulties.includes(difficulty)) {
    throw new Error(`Invalid difficulty: ${challengeData.difficulty}`);
  }

  // Get or create skills
  const skillNames = challengeData.skills || [];
  const skillIds = [];

  for (const skillName of skillNames) {
    let skill = await prisma.skill.findFirst({
      where: {
        name: {
          equals: skillName,
          mode: 'insensitive'
        }
      }
    });

    if (!skill) {
      // Create new skill with default category
      skill = await prisma.skill.create({
        data: {
          name: skillName,
          category: 'General',
          description: `Auto-created from challenge import`
        }
      });
    }

    skillIds.push(skill.id);
  }

  // Create challenge
  const challenge = await prisma.challenge.create({
    data: {
      title: challengeData.title,
      description: challengeData.description,
      difficulty,
      maxScore: challengeData.maxScore || 100,
      status: challengeData.status?.toUpperCase() || 'DRAFT',
      sourcePackId: packId,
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

  return challenge;
}

// GET /api/import/packs - Get all challenge packs
router.get('/packs', authenticate, isAdmin, async (req, res) => {
  try {
    const packs = await prisma.challengePack.findMany({
      include: {
        _count: {
          select: {
            challenges: true
          }
        }
      },
      orderBy: {
        importedAt: 'desc'
      }
    });

    res.json({ packs });
  } catch (error) {
    console.error('Get challenge packs error:', error);
    res.status(500).json({ error: 'Failed to fetch challenge packs' });
  }
});

// GET /api/import/packs/:id - Get single challenge pack with challenges
router.get('/packs/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const pack = await prisma.challengePack.findUnique({
      where: { id },
      include: {
        challenges: {
          include: {
            skills: {
              include: {
                skill: true
              }
            },
            _count: {
              select: {
                submissions: true
              }
            }
          }
        }
      }
    });

    if (!pack) {
      return res.status(404).json({ error: 'Challenge pack not found' });
    }

    res.json({ pack });
  } catch (error) {
    console.error('Get challenge pack error:', error);
    res.status(500).json({ error: 'Failed to fetch challenge pack' });
  }
});

// DELETE /api/import/packs/:id - Delete challenge pack
router.delete('/packs/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const pack = await prisma.challengePack.findUnique({
      where: { id },
      include: {
        challenges: {
          include: {
            _count: {
              select: {
                submissions: true
              }
            }
          }
        }
      }
    });

    if (!pack) {
      return res.status(404).json({ error: 'Challenge pack not found' });
    }

    // Check if any challenges have submissions
    const hasSubmissions = pack.challenges.some(c => c._count.submissions > 0);
    if (hasSubmissions) {
      return res.status(400).json({ 
        error: 'Cannot delete pack with challenges that have submissions'
      });
    }

    // Delete pack (cascades to challenges)
    await prisma.challengePack.delete({
      where: { id }
    });

    res.json({ message: 'Challenge pack deleted successfully' });
  } catch (error) {
    console.error('Delete challenge pack error:', error);
    res.status(500).json({ error: 'Failed to delete challenge pack' });
  }
});

export default router;
