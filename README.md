# Certifly Arena

A **multi-tenant proof-of-skill CMS + arena** where candidates earn verifiable skill certificates by completing challenges, and recruiters can review evidence instead of just reading résumés.

## 🎯 Features

### Core Features
- **Multi-tenant Architecture**: Company-based access control for recruiters
- **Role-based Access Control**: Admin, Recruiter, and Candidate roles
- **Challenge System**: Browse, filter, and complete skill challenges
- **Submission & Review System**: Submit evidence and get reviewed by recruiters
- **Badge/Certificate System**: Earn badges based on performance
- **Verification Games**: Interactive authenticity checks to detect bots
- **Challenge Import System**: Upload and parse challenge metadata files
- **Public Profiles**: Shareable candidate portfolios
- **Leaderboards**: Global and skill-based rankings

### User Roles

#### 1. **Candidate**
- Complete profile with skills
- Browse and filter challenges
- Submit evidence (code, links, writeups)
- Play verification games
- Track submissions and badges
- Public shareable profile

#### 2. **Recruiter**
- Search and filter candidates
- Review submissions
- Approve/reject with scores and feedback
- Add private notes about candidates
- View verification scores

#### 3. **Admin**
- Manage skills, challenges, and badges
- Import challenge packs from files
- Manage companies and users
- View platform analytics

## 🏗️ Tech Stack

### Backend
- **Node.js** + **Express**: REST API
- **Prisma ORM**: Database management
- **SQLite**: Development database (easily switch to PostgreSQL)
- **JWT**: Authentication
- **Multer**: File uploads
- **Zod**: Validation

### Frontend
- **React 18**: UI library
- **Vite**: Build tool
- **React Router**: Navigation
- **Tailwind CSS**: Styling
- **Axios**: HTTP client
- **Lucide React**: Icons

## 📁 Project Structure

```
certifly-arena/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.js             # Sample data
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.js         # Authentication middleware
│   │   ├── routes/
│   │   │   ├── auth.js         # Auth endpoints
│   │   │   ├── challenges.js   # Challenge CRUD
│   │   │   ├── submissions.js  # Submission management
│   │   │   ├── reviews.js      # Review system
│   │   │   ├── verification.js # Verification games
│   │   │   ├── import.js       # Challenge import
│   │   │   ├── skills.js       # Skill management
│   │   │   ├── badges.js       # Badge system
│   │   │   ├── users.js        # User management
│   │   │   ├── companies.js    # Company management
│   │   │   ├── notes.js        # Recruiter notes
│   │   │   └── public.js       # Public endpoints
│   │   └── server.js           # Express server
│   ├── .env                    # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── auth/           # Login, Signup
│   │   │   ├── candidate/      # Candidate pages
│   │   │   ├── recruiter/      # Recruiter pages
│   │   │   ├── admin/          # Admin pages
│   │   │   └── public/         # Public pages
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
```bash
cd certifly-arena
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Set up the database**
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed the database with sample data
npm run prisma:seed
```

4. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

### Running the Application

1. **Start the backend server** (from `backend/` directory)
```bash
npm run dev
```
Backend will run on `http://localhost:5000`

2. **Start the frontend** (from `frontend/` directory)
```bash
npm run dev
```
Frontend will run on `http://localhost:3000`

3. **Access the application**
Open your browser and navigate to `http://localhost:3000`

### Demo Accounts

After seeding the database, you can use these accounts:

- **Admin**: 
  - Email: `admin@certifly.com`
  - Password: `admin123`

- **Recruiter**: 
  - Email: `recruiter@techcorp.com`
  - Password: `recruiter123`

- **Candidate**: 
  - Email: `candidate@example.com`
  - Password: `candidate123`

## 📊 Database Schema

### Key Entities

- **User**: Users with roles (Admin, Recruiter, Candidate)
- **Company**: Multi-tenant companies
- **Skill**: Skill taxonomy
- **Challenge**: Skill challenges
- **Submission**: Candidate submissions
- **Review**: Recruiter reviews
- **Badge**: Achievement badges
- **VerificationGame**: Authenticity check definitions
- **VerificationSession**: User verification attempts
- **ChallengePack**: Imported challenge collections
- **RecruiterNote**: Private candidate notes

## 🎮 Verification Games

The platform includes three types of verification games to detect bots:

### 1. Mouse Path Tracker
- Tracks mouse movement patterns
- Analyzes smoothness and duration
- Detects human-like behavior

### 2. Drag and Order
- Drag items into correct order
- Measures time and accuracy
- Validates interaction patterns

### 3. Reading Comprehension
- Short text with questions
- Measures reading time
- Validates understanding

## 📦 Challenge Import System

Admins can import challenges from files:

### Supported Formats
- `.json`, `.js`, `.jsx`, `.ts`, `.tsx`

### Example Challenge File

```json
[
  {
    "title": "CSS Flexbox Mastery",
    "description": "Master CSS Flexbox by completing an interactive challenge.",
    "difficulty": "beginner",
    "skills": ["CSS", "Frontend"],
    "maxScore": 100
  },
  {
    "title": "REST API Development",
    "description": "Build a RESTful API with proper error handling.",
    "difficulty": "intermediate",
    "skills": ["Node.js", "Backend"],
    "maxScore": 120
  }
]
```

### TypeScript/JavaScript Format

```typescript
export default [
  {
    title: "Build a Todo App",
    description: "Create a fully functional todo application with React.",
    difficulty: "beginner",
    skills: ["JavaScript", "React"],
    maxScore: 100
  }
];
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Challenges
- `GET /api/challenges` - List challenges
- `GET /api/challenges/:id` - Get challenge details
- `POST /api/challenges` - Create challenge (admin)
- `PUT /api/challenges/:id` - Update challenge (admin)
- `DELETE /api/challenges/:id` - Delete challenge (admin)

### Submissions
- `GET /api/submissions` - List submissions
- `GET /api/submissions/:id` - Get submission details
- `POST /api/submissions` - Create submission
- `PUT /api/submissions/:id` - Update submission
- `DELETE /api/submissions/:id` - Delete submission

### Reviews
- `POST /api/reviews` - Create review (recruiter/admin)
- `GET /api/reviews/:id` - Get review details

### Verification
- `GET /api/verification/games` - List verification games
- `POST /api/verification/sessions` - Create verification session
- `POST /api/verification/analyze` - Analyze verification data

### Import
- `POST /api/import/challenges` - Import challenges from file (admin)
- `GET /api/import/packs` - List challenge packs (admin)

### Public
- `GET /api/public/profile/:userId` - Get public candidate profile
- `GET /api/public/leaderboard` - Get leaderboard
- `GET /api/public/stats` - Get platform statistics

## 🎨 UI Components

### Candidate Interface
- Dashboard with stats
- Challenge arena with filters
- Submission form with verification
- Badge showcase
- Public profile

### Recruiter Interface
- Candidate search and filters
- Submission review interface
- Private notes system
- Verification score display

### Admin Interface
- Analytics dashboard
- Skill management
- Challenge management
- Challenge import interface
- Badge template management
- Company and user management

## 🔧 Configuration

### Environment Variables

Backend (`.env`):
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="file:./dev.db"
JWT_SECRET=your-secret-key
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
```

## 📝 Development

### Database Management

```bash
# Open Prisma Studio (database GUI)
npm run prisma:studio

# Create a new migration
npm run prisma:migrate

# Reset database
npx prisma migrate reset
```

### Building for Production

Backend:
```bash
npm start
```

Frontend:
```bash
npm run build
npm run preview
```

## 🤝 Contributing

This is a demonstration project showcasing a full-stack proof-of-skill platform.

## 📄 License

MIT License

## 🎯 Future Enhancements

- Real-time notifications
- Video submission support
- AI-powered code review
- Integration with GitHub/GitLab
- Advanced analytics dashboard
- Mobile app
- API rate limiting
- Email notifications
- Social sharing features
- Team challenges

---

Built with ❤️ for Certifly Arena
