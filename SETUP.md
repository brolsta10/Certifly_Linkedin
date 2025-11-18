# Certifly Arena - Setup Guide

This guide will help you set up and run the Certifly Arena application.

## Quick Start

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Set Up Database

From the `backend/` directory:

```bash
# Generate Prisma Client
npx prisma generate

# Create and run migrations
npx prisma migrate dev --name init

# Seed the database with sample data
npm run prisma:seed
```

### 3. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
The backend API will start on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
The frontend will start on `http://localhost:3000`

### 4. Access the Application

Open your browser and go to: `http://localhost:3000`

## Demo Accounts

After seeding, use these accounts to test different roles:

### Admin Account
- **Email:** admin@certifly.com
- **Password:** admin123
- **Access:** Full platform control, manage all resources

### Recruiter Account
- **Email:** recruiter@techcorp.com
- **Password:** recruiter123
- **Access:** Review submissions, search candidates, add notes

### Candidate Account
- **Email:** candidate@example.com
- **Password:** candidate123
- **Access:** Complete challenges, submit evidence, earn badges

## Testing the Features

### As a Candidate:
1. Login with candidate credentials
2. Go to "Challenges" to browse available challenges
3. Click on a challenge to view details
4. Submit your solution with evidence (URL or description)
5. Complete a verification game (mouse tracking simulation)
6. View your submissions and badges

### As a Recruiter:
1. Login with recruiter credentials
2. Go to "Candidates" to search for candidates
3. Filter by skills, badges, or verification scores
4. Click on a candidate to view their profile
5. Review their submissions
6. Approve/reject with scores and feedback
7. Add private notes about candidates

### As an Admin:
1. Login with admin credentials
2. Access the admin dashboard for platform statistics
3. Go to "Challenges" to create/edit challenges
4. Go to "Import" to upload challenge files
5. Manage skills, badges, companies, and users
6. View all platform activity

## Challenge Import Feature

### Importing Challenges

1. Login as admin
2. Navigate to "Admin > Import"
3. Click "Upload Challenge File"
4. Select a `.json`, `.js`, `.jsx`, `.ts`, or `.tsx` file

### Sample Challenge File (JSON)

Create a file named `sample-challenges.json`:

```json
[
  {
    "title": "Build a Calculator",
    "description": "Create a functional calculator with basic operations",
    "difficulty": "beginner",
    "skills": ["JavaScript", "HTML", "CSS"],
    "maxScore": 80
  },
  {
    "title": "REST API with Authentication",
    "description": "Build a REST API with JWT authentication",
    "difficulty": "intermediate",
    "skills": ["Node.js", "Express", "JWT"],
    "maxScore": 120
  },
  {
    "title": "React State Management",
    "description": "Implement complex state management in React",
    "difficulty": "advanced",
    "skills": ["React", "JavaScript"],
    "maxScore": 150
  }
]
```

### Sample Challenge File (TypeScript)

Create a file named `sample-challenges.ts`:

```typescript
export default [
  {
    title: "CSS Grid Layout",
    description: "Create a responsive layout using CSS Grid",
    difficulty: "beginner",
    skills: ["CSS", "HTML"],
    maxScore: 90
  },
  {
    title: "Database Design",
    description: "Design a normalized database schema",
    difficulty: "intermediate",
    skills: ["SQL", "Database Design"],
    maxScore: 110
  }
];
```

## Verification Games

The platform includes three verification games to detect bots:

### 1. Mouse Path Tracker
- Tracks mouse movement during submission
- Analyzes smoothness and natural patterns
- Minimum 50 points, 3 seconds duration

### 2. Drag and Order
- Drag items into correct sequence
- Measures time and accuracy
- Detects too-fast completions

### 3. Reading Comprehension
- Read text and answer questions
- Tracks reading time
- Validates understanding

## Database Management

### View Database (Prisma Studio)
```bash
cd backend
npx prisma studio
```
Opens a GUI at `http://localhost:5555`

### Reset Database
```bash
cd backend
npx prisma migrate reset
```
This will:
- Drop the database
- Create a new database
- Run all migrations
- Run the seed script

### Create New Migration
```bash
cd backend
npx prisma migrate dev --name your_migration_name
```

## Troubleshooting

### Port Already in Use

**Backend (Port 5000):**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

**Frontend (Port 3000):**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Database Connection Issues

1. Check if `backend/prisma/dev.db` exists
2. Run `npx prisma generate`
3. Run `npx prisma migrate dev`
4. Run `npm run prisma:seed`

### Module Not Found Errors

```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### CORS Issues

Make sure the backend `.env` file has:
```env
NODE_ENV=development
```

The backend is configured to allow CORS in development mode.

## Production Deployment

### Backend

1. Set environment variables:
```env
NODE_ENV=production
DATABASE_URL="postgresql://user:password@host:5432/dbname"
JWT_SECRET="your-secure-secret-key"
```

2. Build and start:
```bash
npm start
```

### Frontend

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. The `dist/` folder contains the production build

3. Serve with a static file server or deploy to:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - Any static hosting service

### Database

For production, switch from SQLite to PostgreSQL:

1. Update `backend/prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

2. Update `.env` with PostgreSQL connection string
3. Run migrations: `npx prisma migrate deploy`

## API Documentation

### Base URL
- Development: `http://localhost:5000/api`
- Production: `https://your-domain.com/api`

### Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-token>
```

### Key Endpoints

**Authentication:**
- `POST /auth/signup` - Register
- `POST /auth/login` - Login
- `GET /auth/me` - Get current user

**Challenges:**
- `GET /challenges` - List challenges
- `GET /challenges/:id` - Get challenge
- `POST /challenges` - Create (admin)

**Submissions:**
- `GET /submissions` - List submissions
- `POST /submissions` - Create submission
- `GET /submissions/:id` - Get submission

**Reviews:**
- `POST /reviews` - Create review (recruiter/admin)

**Public:**
- `GET /public/profile/:userId` - Public profile
- `GET /public/leaderboard` - Leaderboard
- `GET /public/stats` - Platform stats

See `README.md` for complete API documentation.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the README.md file
3. Check the code comments in the source files

## Next Steps

1. ✅ Set up the application
2. ✅ Test with demo accounts
3. ✅ Import sample challenges
4. ✅ Complete a challenge as a candidate
5. ✅ Review a submission as a recruiter
6. ✅ Explore admin features
7. 🚀 Customize for your needs!

---

Happy coding! 🎉
