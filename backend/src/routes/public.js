import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/public/profile/:userId - Get public candidate profile
router.get('/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        bio: true,
        role: true,
        createdAt: true,
        userSkills: {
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
        badges: {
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
              select: {
                id: true,
                challengeId: true,
                createdAt: true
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
                description: true,
                difficulty: true,
                maxScore: true
              }
            },
            reviews: {
              select: {
                score: true,
                feedback: true,
                createdAt: true,
                reviewer: {
                  select: {
                    name: true,
                    role: true
                  }
                }
              },
              orderBy: {
                createdAt: 'desc'
              },
              take: 1
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Only show public profiles for candidates
    if (user.role !== 'CANDIDATE') {
      return res.status(404).json({ error: 'Profile not found' });
    }

    // Calculate statistics
    const stats = {
      totalSubmissions: user.submissions.length,
      totalBadges: user.badges.length,
      averageScore: 0,
      skills: user.userSkills.length
    };

    if (user.submissions.length > 0) {
      const scores = user.submissions
        .filter(s => s.reviews.length > 0)
        .map(s => s.reviews[0].score);
      
      if (scores.length > 0) {
        stats.averageScore = Math.round(
          scores.reduce((sum, score) => sum + score, 0) / scores.length
        );
      }
    }

    res.json({
      profile: {
        id: user.id,
        name: user.name,
        bio: user.bio,
        memberSince: user.createdAt,
        skills: user.userSkills.map(us => us.skill),
        badges: user.badges,
        submissions: user.submissions,
        stats
      }
    });
  } catch (error) {
    console.error('Get public profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// GET /api/public/leaderboard - Get global leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { skillId, limit = '10' } = req.query;
    const limitNum = parseInt(limit);

    // Get candidates with approved submissions
    const where = {
      role: 'CANDIDATE',
      submissions: {
        some: {
          status: 'APPROVED'
        }
      }
    };

    const candidates = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        submissions: {
          where: {
            status: 'APPROVED',
            ...(skillId && {
              challenge: {
                skills: {
                  some: {
                    skillId
                  }
                }
              }
            })
          },
          include: {
            reviews: {
              orderBy: {
                createdAt: 'desc'
              },
              take: 1
            },
            challenge: {
              select: {
                maxScore: true
              }
            }
          }
        },
        badges: {
          select: {
            id: true
          }
        }
      }
    });

    // Calculate scores for each candidate
    const leaderboard = candidates
      .map(candidate => {
        const submissions = candidate.submissions;
        
        if (submissions.length === 0) return null;

        // Calculate total score and average
        let totalScore = 0;
        let totalMaxScore = 0;
        let reviewedCount = 0;

        submissions.forEach(submission => {
          if (submission.reviews.length > 0) {
            totalScore += submission.reviews[0].score;
            totalMaxScore += submission.challenge.maxScore;
            reviewedCount++;
          }
        });

        if (reviewedCount === 0) return null;

        const averageScore = Math.round(totalScore / reviewedCount);
        const percentageScore = totalMaxScore > 0 
          ? Math.round((totalScore / totalMaxScore) * 100)
          : 0;

        return {
          rank: 0, // Will be set after sorting
          candidate: {
            id: candidate.id,
            name: candidate.name
          },
          score: averageScore,
          percentageScore,
          submissionsCount: submissions.length,
          badgesCount: candidate.badges.length
        };
      })
      .filter(entry => entry !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, limitNum)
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

// GET /api/public/stats - Get platform statistics
router.get('/stats', async (req, res) => {
  try {
    const [
      totalCandidates,
      totalChallenges,
      totalSubmissions,
      totalBadgesAwarded
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CANDIDATE' } }),
      prisma.challenge.count({ where: { status: 'PUBLISHED' } }),
      prisma.submission.count(),
      prisma.userBadge.count()
    ]);

    res.json({
      stats: {
        candidates: totalCandidates,
        challenges: totalChallenges,
        submissions: totalSubmissions,
        badgesAwarded: totalBadgesAwarded
      }
    });
  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// GET /api/public/challenges - Get published challenges (no auth required)
router.get('/challenges', async (req, res) => {
  try {
    const { difficulty, skillId, limit = '20' } = req.query;
    const limitNum = parseInt(limit);

    const where = {
      status: 'PUBLISHED'
    };

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (skillId) {
      where.skills = {
        some: {
          skillId
        }
      };
    }

    const challenges = await prisma.challenge.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        maxScore: true,
        skills: {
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
        _count: {
          select: {
            submissions: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limitNum
    });

    res.json({ challenges });
  } catch (error) {
    console.error('Get public challenges error:', error);
    res.status(500).json({ error: 'Failed to fetch challenges' });
  }
});

export default router;
