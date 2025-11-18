import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create Skills
  const skills = await Promise.all([
    prisma.skill.create({
      data: { name: 'JavaScript', category: 'Frontend', description: 'JavaScript programming language' }
    }),
    prisma.skill.create({
      data: { name: 'React', category: 'Frontend', description: 'React framework' }
    }),
    prisma.skill.create({
      data: { name: 'Node.js', category: 'Backend', description: 'Node.js runtime' }
    }),
    prisma.skill.create({
      data: { name: 'Python', category: 'Backend', description: 'Python programming language' }
    }),
    prisma.skill.create({
      data: { name: 'CSS', category: 'Frontend', description: 'Cascading Style Sheets' }
    }),
    prisma.skill.create({
      data: { name: 'SQL', category: 'Data', description: 'Structured Query Language' }
    }),
    prisma.skill.create({
      data: { name: 'Communication', category: 'Soft Skill', description: 'Effective communication' }
    }),
  ]);
  console.log('✅ Created skills');

  // Create Verification Games
  const verificationGames = await Promise.all([
    prisma.verificationGame.create({
      data: {
        name: 'Mouse Path Tracker',
        description: 'Track mouse movement patterns to detect human behavior',
        type: 'mouse_path',
        config: JSON.stringify({
          minPoints: 50,
          minDuration: 3000,
          smoothnessThreshold: 0.7
        })
      }
    }),
    prisma.verificationGame.create({
      data: {
        name: 'Drag and Order',
        description: 'Drag items in correct order',
        type: 'drag_order',
        config: JSON.stringify({
          minTime: 2000,
          maxTime: 30000
        })
      }
    }),
    prisma.verificationGame.create({
      data: {
        name: 'Reading Comprehension',
        description: 'Answer questions about a short text',
        type: 'reading_comprehension',
        config: JSON.stringify({
          minReadTime: 5000,
          questionsCount: 3
        })
      }
    }),
  ]);
  console.log('✅ Created verification games');

  // Create Admin User
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@certifly.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
      bio: 'Platform administrator'
    }
  });
  console.log('✅ Created admin user (admin@certifly.com / admin123)');

  // Create Company
  const company = await prisma.company.create({
    data: {
      name: 'TechCorp Inc.',
      slug: 'techcorp',
      plan: 'pro'
    }
  });
  console.log('✅ Created company');

  // Create Recruiter
  const recruiterPassword = await bcrypt.hash('recruiter123', 10);
  const recruiter = await prisma.user.create({
    data: {
      email: 'recruiter@techcorp.com',
      password: recruiterPassword,
      name: 'Jane Recruiter',
      role: 'RECRUITER',
      companyId: company.id,
      bio: 'Senior Technical Recruiter at TechCorp'
    }
  });
  console.log('✅ Created recruiter user (recruiter@techcorp.com / recruiter123)');

  // Create Candidate
  const candidatePassword = await bcrypt.hash('candidate123', 10);
  const candidate = await prisma.user.create({
    data: {
      email: 'candidate@example.com',
      password: candidatePassword,
      name: 'John Candidate',
      role: 'CANDIDATE',
      bio: 'Full-stack developer passionate about building great products'
    }
  });
  console.log('✅ Created candidate user (candidate@example.com / candidate123)');

  // Add skills to candidate
  await Promise.all([
    prisma.userSkill.create({
      data: { userId: candidate.id, skillId: skills[0].id } // JavaScript
    }),
    prisma.userSkill.create({
      data: { userId: candidate.id, skillId: skills[1].id } // React
    }),
    prisma.userSkill.create({
      data: { userId: candidate.id, skillId: skills[2].id } // Node.js
    }),
  ]);
  console.log('✅ Added skills to candidate');

  // Create Badges
  const badges = await Promise.all([
    prisma.badge.create({
      data: {
        title: 'JavaScript Master',
        description: 'Completed advanced JavaScript challenges',
        skillId: skills[0].id,
        minScoreRequired: 80,
        icon: '🏆'
      }
    }),
    prisma.badge.create({
      data: {
        title: 'React Expert',
        description: 'Built complex React applications',
        skillId: skills[1].id,
        minScoreRequired: 85,
        icon: '⚛️'
      }
    }),
    prisma.badge.create({
      data: {
        title: 'Backend Wizard',
        description: 'Mastered backend development',
        skillId: skills[2].id,
        minScoreRequired: 80,
        icon: '🧙'
      }
    }),
  ]);
  console.log('✅ Created badges');

  // Create Challenge Pack
  const challengePack = await prisma.challengePack.create({
    data: {
      name: 'Frontend Fundamentals',
      description: 'Essential frontend development challenges',
      sourceFileName: 'frontend-pack.json'
    }
  });
  console.log('✅ Created challenge pack');

  // Create Challenges
  const challenges = await Promise.all([
    prisma.challenge.create({
      data: {
        title: 'Build a Todo App',
        description: 'Create a fully functional todo application with React. Must include add, delete, and mark as complete functionality.',
        difficulty: 'BEGINNER',
        maxScore: 100,
        status: 'PUBLISHED',
        sourcePackId: challengePack.id,
        skills: {
          create: [
            { skillId: skills[0].id }, // JavaScript
            { skillId: skills[1].id }, // React
          ]
        }
      }
    }),
    prisma.challenge.create({
      data: {
        title: 'CSS Flexbox Mastery',
        description: 'Create a responsive layout using CSS Flexbox. Must work on mobile, tablet, and desktop.',
        difficulty: 'BEGINNER',
        maxScore: 80,
        status: 'PUBLISHED',
        skills: {
          create: [
            { skillId: skills[4].id }, // CSS
          ]
        }
      }
    }),
    prisma.challenge.create({
      data: {
        title: 'REST API Development',
        description: 'Build a RESTful API with Node.js and Express. Must include CRUD operations and proper error handling.',
        difficulty: 'INTERMEDIATE',
        maxScore: 120,
        status: 'PUBLISHED',
        skills: {
          create: [
            { skillId: skills[2].id }, // Node.js
          ]
        }
      }
    }),
    prisma.challenge.create({
      data: {
        title: 'Advanced React Patterns',
        description: 'Implement advanced React patterns including custom hooks, context API, and performance optimization.',
        difficulty: 'ADVANCED',
        maxScore: 150,
        status: 'PUBLISHED',
        skills: {
          create: [
            { skillId: skills[1].id }, // React
            { skillId: skills[0].id }, // JavaScript
          ]
        }
      }
    }),
    prisma.challenge.create({
      data: {
        title: 'Database Design Challenge',
        description: 'Design and implement a normalized database schema for an e-commerce platform.',
        difficulty: 'INTERMEDIATE',
        maxScore: 100,
        status: 'PUBLISHED',
        skills: {
          create: [
            { skillId: skills[5].id }, // SQL
          ]
        }
      }
    }),
  ]);
  console.log('✅ Created challenges');

  // Create a sample submission
  const submission = await prisma.submission.create({
    data: {
      challengeId: challenges[0].id,
      candidateId: candidate.id,
      status: 'APPROVED',
      evidenceUrl: 'https://github.com/candidate/todo-app',
      evidence: 'Implemented all required features with clean code and good practices.',
      notes: 'Added extra features like filtering and local storage.',
      verificationScore: 0.92,
      verificationSummary: 'High confidence - natural interaction patterns detected'
    }
  });
  console.log('✅ Created sample submission');

  // Create a review for the submission
  await prisma.review.create({
    data: {
      submissionId: submission.id,
      reviewerId: recruiter.id,
      score: 95,
      feedback: 'Excellent work! Clean code, good practices, and extra features. Well done!'
    }
  });
  console.log('✅ Created review');

  // Award badge to candidate
  await prisma.userBadge.create({
    data: {
      badgeId: badges[1].id, // React Expert
      userId: candidate.id,
      sourceSubmissionId: submission.id
    }
  });
  console.log('✅ Awarded badge to candidate');

  // Create verification session
  await prisma.verificationSession.create({
    data: {
      submissionId: submission.id,
      userId: candidate.id,
      verificationGameId: verificationGames[0].id,
      rawData: JSON.stringify({
        points: 127,
        duration: 4523,
        smoothness: 0.89,
        timestamp: new Date().toISOString()
      }),
      score: 0.92,
      passed: true
    }
  });
  console.log('✅ Created verification session');

  // Create recruiter note
  await prisma.recruiterNote.create({
    data: {
      recruiterId: recruiter.id,
      candidateId: candidate.id,
      companyId: company.id,
      note: 'Strong candidate with excellent React skills. Consider for senior positions.'
    }
  });
  console.log('✅ Created recruiter note');

  console.log('🎉 Database seeded successfully!');
  console.log('\n📝 Test Accounts:');
  console.log('   Admin: admin@certifly.com / admin123');
  console.log('   Recruiter: recruiter@techcorp.com / recruiter123');
  console.log('   Candidate: candidate@example.com / candidate123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
