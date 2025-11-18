# Certifly Arena - Project Structure

## 📁 Complete Directory Tree

```
certifly-arena/
│
├── 📄 README.md                      # Complete project documentation
├── 📄 QUICKSTART.md                  # 5-minute setup guide
├── 📄 SETUP.md                       # Detailed setup instructions
├── 📄 PROJECT_SUMMARY.md             # Architecture & features overview
├── 📄 STRUCTURE.md                   # This file
├── 📄 .gitignore                     # Git ignore rules
├── 📄 sample-challenges.json         # Sample import file (10 challenges)
├── 📄 create-pages.js                # Script to generate placeholder pages
│
├── 📂 backend/                       # Node.js/Express API
│   ├── 📄 package.json               # Backend dependencies
│   ├── 📄 .env                       # Environment variables
│   ├── 📄 .env.example               # Environment template
│   ├── 📄 .gitignore                 # Backend-specific ignores
│   │
│   ├── 📂 prisma/                    # Database layer
│   │   ├── 📄 schema.prisma          # Database schema (11 models)
│   │   └── 📄 seed.js                # Sample data seeder
│   │
│   └── 📂 src/                       # Source code
│       ├── 📄 server.js              # Express server entry point
│       │
│       ├── 📂 middleware/            # Express middleware
│       │   └── 📄 auth.js            # JWT authentication & authorization
│       │
│       └── 📂 routes/                # API endpoints (18 files)
│           ├── 📄 auth.js            # Authentication (signup, login)
│           ├── 📄 challenges.js      # Challenge CRUD operations
│           ├── 📄 submissions.js     # Submission management
│           ├── 📄 reviews.js         # Review system
│           ├── 📄 verification.js    # Verification games
│           ├── 📄 import.js          # Challenge import system
│           ├── 📄 skills.js          # Skill taxonomy
│           ├── 📄 badges.js          # Badge templates & awards
│           ├── 📄 users.js           # User management
│           ├── 📄 companies.js       # Multi-tenant companies
│           ├── 📄 notes.js           # Recruiter private notes
│           └── 📄 public.js          # Public endpoints
│
└── 📂 frontend/                      # React application
    ├── 📄 package.json               # Frontend dependencies
    ├── 📄 vite.config.js             # Vite configuration
    ├── 📄 tailwind.config.js         # Tailwind CSS config
    ├── 📄 postcss.config.js          # PostCSS config
    ├── 📄 index.html                 # HTML entry point
    │
    └── 📂 src/                       # Source code
        ├── 📄 main.jsx               # React entry point
        ├── 📄 App.jsx                # Main app with routing
        ├── 📄 index.css              # Global styles + Tailwind
        │
        ├── 📂 components/            # Reusable components
        │   ├── 📄 Navbar.jsx         # Navigation bar
        │   └── 📄 ProtectedRoute.jsx # Route protection wrapper
        │
        ├── 📂 context/               # React Context
        │   └── 📄 AuthContext.jsx    # Authentication state
        │
        ├── 📂 utils/                 # Utilities
        │   └── 📄 api.js             # Axios API client
        │
        └── 📂 pages/                 # Page components
            │
            ├── 📄 Home.jsx           # Landing page
            │
            ├── 📂 auth/              # Authentication pages
            │   ├── 📄 Login.jsx      # Login page
            │   └── 📄 Signup.jsx     # Signup page
            │
            ├── 📂 candidate/         # Candidate pages
            │   ├── 📄 Dashboard.jsx          # Candidate dashboard
            │   ├── 📄 ChallengeArena.jsx     # Browse challenges
            │   ├── 📄 ChallengeDetail.jsx    # Challenge details
            │   ├── 📄 MySubmissions.jsx      # Submission tracking
            │   ├── 📄 MyBadges.jsx           # Badge showcase
            │   └── 📄 Profile.jsx            # Profile editor
            │
            ├── 📂 recruiter/         # Recruiter pages
            │   ├── 📄 Dashboard.jsx          # Recruiter dashboard
            │   ├── 📄 CandidateSearch.jsx    # Search candidates
            │   ├── 📄 CandidateProfile.jsx   # View candidate
            │   └── 📄 ReviewSubmission.jsx   # Review interface
            │
            ├── 📂 admin/             # Admin pages
            │   ├── 📄 Dashboard.jsx          # Admin dashboard
            │   ├── 📄 ManageSkills.jsx       # Skill management
            │   ├── 📄 ManageChallenges.jsx   # Challenge management
            │   ├── 📄 ManageBadges.jsx       # Badge management
            │   ├── 📄 ManageCompanies.jsx    # Company management
            │   ├── 📄 ManageUsers.jsx        # User management
            │   └── 📄 ImportChallenges.jsx   # Import interface ✨
            │
            └── 📂 public/            # Public pages
                ├── 📄 PublicProfile.jsx      # Public candidate profile
                └── 📄 Leaderboard.jsx        # Global leaderboard
```

## 🎯 Key Files Explained

### Backend Core Files

| File | Purpose | Lines |
|------|---------|-------|
| `server.js` | Express server setup, middleware, routes | ~50 |
| `schema.prisma` | Database schema with 11 models | ~250 |
| `seed.js` | Sample data for testing | ~200 |
| `auth.js` (middleware) | JWT verification & role checks | ~60 |

### Backend Route Files

| Route | Endpoints | Purpose |
|-------|-----------|---------|
| `auth.js` | 3 | Signup, login, get current user |
| `challenges.js` | 5 | CRUD operations for challenges |
| `submissions.js` | 5 | Submission management |
| `reviews.js` | 2 | Review creation & retrieval |
| `verification.js` | 3 | Verification games & analysis |
| `import.js` | 2 | Challenge import from files |
| `skills.js` | 4 | Skill taxonomy management |
| `badges.js` | 4 | Badge templates & awards |
| `users.js` | 4 | User management & stats |
| `companies.js` | 4 | Company CRUD operations |
| `notes.js` | 4 | Recruiter private notes |
| `public.js` | 3 | Public profiles & leaderboard |

**Total API Endpoints**: ~43

### Frontend Core Files

| File | Purpose | Lines |
|------|---------|-------|
| `App.jsx` | Main app with all routes | ~200 |
| `AuthContext.jsx` | Authentication state management | ~100 |
| `Navbar.jsx` | Navigation with role-based menus | ~150 |
| `api.js` | Axios client with interceptors | ~30 |

### Frontend Page Files

| Category | Pages | Status |
|----------|-------|--------|
| Auth | 2 | ✅ Complete |
| Candidate | 6 | ✅ 2 Complete, 4 Placeholder |
| Recruiter | 4 | ✅ Placeholder |
| Admin | 7 | ✅ 1 Complete, 6 Placeholder |
| Public | 2 | ✅ Placeholder |

**Total Pages**: 21

## 📊 Code Statistics

### Backend
- **Total Files**: 25
- **Total Lines**: ~3,500
- **Languages**: JavaScript, Prisma Schema
- **Dependencies**: 10 packages

### Frontend
- **Total Files**: 30
- **Total Lines**: ~2,500
- **Languages**: JavaScript (JSX)
- **Dependencies**: 12 packages

### Documentation
- **Total Files**: 5
- **Total Lines**: ~1,500
- **Formats**: Markdown, JSON

## 🗄️ Database Schema

### Models (11 total)

```
User ──────────┬─── Company
               │
               ├─── Submission ──── Challenge ──── ChallengePack
               │         │              │
               │         │              └─── ChallengeSkill ──── Skill
               │         │
               │         ├─── Review
               │         │
               │         └─── VerificationSession ──── VerificationGame
               │
               ├─── UserBadge ──── Badge
               │
               └─── RecruiterNote
```

### Relationships
- **One-to-Many**: 15 relationships
- **Many-to-Many**: 2 relationships (via join tables)
- **Total Tables**: 11 main + 1 join table

## 🎨 UI Components

### Reusable Classes (Tailwind)
- `card` - Card container
- `btn` - Button base
- `btn-primary` - Primary button
- `btn-secondary` - Secondary button
- `input` - Input field
- `badge` - Badge/tag
- `badge-success` - Success badge
- `badge-warning` - Warning badge
- `badge-danger` - Danger badge
- `badge-info` - Info badge

### Icons (Lucide React)
- Navigation: Trophy, Home, User, Shield, Briefcase
- Actions: Upload, Download, Edit, Trash, Plus
- Status: CheckCircle, AlertCircle, Clock, Target
- UI: Search, Filter, Menu, X, ArrowRight

## 🔐 Security Layers

1. **Authentication**: JWT tokens
2. **Authorization**: Role-based middleware
3. **Validation**: Zod schemas
4. **Database**: Prisma (SQL injection prevention)
5. **Passwords**: bcrypt hashing
6. **CORS**: Configured for development

## 📦 Dependencies

### Backend
```json
{
  "express": "REST API framework",
  "prisma": "Database ORM",
  "@prisma/client": "Database client",
  "bcryptjs": "Password hashing",
  "jsonwebtoken": "JWT authentication",
  "multer": "File uploads",
  "cors": "CORS middleware",
  "dotenv": "Environment variables",
  "zod": "Validation"
}
```

### Frontend
```json
{
  "react": "UI library",
  "react-dom": "React DOM",
  "react-router-dom": "Routing",
  "axios": "HTTP client",
  "lucide-react": "Icons",
  "tailwindcss": "CSS framework",
  "vite": "Build tool"
}
```

## 🚀 Build Outputs

### Development
- Backend: Running on port 5000
- Frontend: Running on port 3000
- Database: SQLite file (`dev.db`)

### Production
- Backend: Compiled JavaScript
- Frontend: Static files in `dist/`
- Database: PostgreSQL (recommended)

## 📈 Scalability

### Current (Development)
- Single server
- SQLite database
- Local file storage
- ~100 concurrent users

### Production Ready
- Load balanced servers
- PostgreSQL database
- S3 file storage
- ~10,000+ concurrent users

## 🎓 Learning Paths

### File to Study by Skill Level

**Beginner**:
1. `frontend/src/pages/Home.jsx` - React basics
2. `frontend/src/components/Navbar.jsx` - Component structure
3. `backend/src/routes/auth.js` - API basics

**Intermediate**:
1. `backend/src/middleware/auth.js` - Authentication
2. `frontend/src/context/AuthContext.jsx` - State management
3. `backend/src/routes/import.js` - File handling

**Advanced**:
1. `backend/prisma/schema.prisma` - Database design
2. `backend/src/routes/verification.js` - Complex logic
3. `frontend/src/App.jsx` - Routing architecture

## 📝 Notes

- ✅ **Complete**: Fully implemented with all features
- 🚧 **Placeholder**: Structure in place, needs implementation
- ✨ **Featured**: Highlighted implementation example

---

**Total Project Size**: ~7,500 lines of code
**Estimated Development Time**: 40-60 hours
**Complexity Level**: Intermediate to Advanced
