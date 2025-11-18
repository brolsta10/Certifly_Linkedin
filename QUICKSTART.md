# 🚀 Certifly Arena - Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- npm or yarn installed
- A terminal/command prompt

## Step-by-Step Setup

### 1️⃣ Install Backend Dependencies

```bash
cd certifly-arena/backend
npm install
```

Wait for installation to complete (~1-2 minutes)

### 2️⃣ Setup Database

```bash
# Still in backend directory
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
```

You should see:
- ✅ Prisma Client generated
- ✅ Database migrations applied
- ✅ Sample data seeded

### 3️⃣ Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

Wait for installation to complete (~1-2 minutes)

### 4️⃣ Start Backend Server

Open a new terminal window:

```bash
cd certifly-arena/backend
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:5000
```

**Keep this terminal running!**

### 5️⃣ Start Frontend Server

Open another new terminal window:

```bash
cd certifly-arena/frontend
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

**Keep this terminal running too!**

### 6️⃣ Open Your Browser

Navigate to: **http://localhost:3000**

## 🎉 You're Ready!

### Test the Application

#### Login as Candidate
1. Click "Login"
2. Email: `candidate@example.com`
3. Password: `candidate123`
4. Explore: Dashboard → Challenges → Submit a challenge

#### Login as Recruiter
1. Logout (if logged in)
2. Email: `recruiter@techcorp.com`
3. Password: `recruiter123`
4. Explore: Dashboard → Candidates → Review submissions

#### Login as Admin
1. Logout (if logged in)
2. Email: `admin@certifly.com`
3. Password: `admin123`
4. Explore: Dashboard → Import Challenges → Upload `sample-challenges.json`

## 📦 Import Sample Challenges

1. Login as Admin
2. Go to "Import" in the navigation
3. Click "Upload Challenge File"
4. Select `certifly-arena/sample-challenges.json`
5. Click "Import"
6. See 10 new challenges imported!

## 🔍 What to Explore

### As Candidate
- ✅ Browse challenges by difficulty
- ✅ View challenge details
- ✅ Submit solutions
- ✅ Track submission status
- ✅ View earned badges
- ✅ Check your public profile

### As Recruiter
- ✅ Search candidates
- ✅ Filter by skills and badges
- ✅ Review submissions
- ✅ Approve/reject with feedback
- ✅ Add private notes
- ✅ View verification scores

### As Admin
- ✅ View platform statistics
- ✅ Import challenges from files
- ✅ Manage skills and badges
- ✅ Manage companies and users
- ✅ View all activity

## 🛠️ Troubleshooting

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

### Database Issues

Reset the database:
```bash
cd backend
npx prisma migrate reset
```

This will:
- Drop the database
- Recreate it
- Run migrations
- Seed sample data

### Module Not Found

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

### Can't See Changes

1. Hard refresh browser: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
2. Clear browser cache
3. Restart both servers

## 📊 Database GUI

View and edit database directly:

```bash
cd backend
npx prisma studio
```

Opens at: http://localhost:5555

## 🎯 Key Features to Test

### 1. Challenge Import
- Upload `sample-challenges.json`
- See challenges appear in Challenge Arena
- View challenge pack in Import page

### 2. Submission Flow
- Login as candidate
- Select a challenge
- Submit evidence (any URL or text)
- Check submission status

### 3. Review Flow
- Login as recruiter
- Find candidate submissions
- Approve with score and feedback
- See badge auto-awarded if criteria met

### 4. Public Profile
- Login as candidate
- Go to "My Profile"
- Copy the public profile URL
- Open in incognito/private window
- See public view of profile

### 5. Leaderboard
- Click "Leaderboard" in navigation
- See top candidates by score
- Filter by skills

## 📱 Responsive Design

Test on different screen sizes:
- Desktop: Full layout
- Tablet: Adjusted layout
- Mobile: Stacked layout

Use browser DevTools to test responsive design.

## 🔐 Security Note

**Important**: The demo accounts use simple passwords for testing. In production:
- Use strong passwords
- Change JWT_SECRET in .env
- Enable HTTPS
- Add rate limiting
- Implement CSRF protection

## 📚 Next Steps

1. ✅ Complete the quick start (you're here!)
2. 📖 Read `README.md` for full documentation
3. 🔧 Check `SETUP.md` for detailed setup
4. 📊 Review `PROJECT_SUMMARY.md` for architecture
5. 💻 Start customizing the code!

## 🎓 Learning Path

### Beginner
1. Explore the UI as different users
2. Import sample challenges
3. Submit a challenge as candidate
4. Review a submission as recruiter

### Intermediate
1. Modify existing pages
2. Add new API endpoints
3. Create custom challenges
4. Customize the design

### Advanced
1. Add new features
2. Implement verification games UI
3. Add real-time notifications
4. Deploy to production

## 💡 Tips

- **Two terminals**: Keep backend and frontend running
- **Browser DevTools**: Use for debugging
- **Prisma Studio**: Great for viewing database
- **Demo accounts**: Test all three roles
- **Sample file**: Use for testing imports

## 🆘 Need Help?

1. Check the error message carefully
2. Look in the terminal for backend errors
3. Check browser console for frontend errors
4. Review the troubleshooting section above
5. Read the full documentation in README.md

## ✅ Checklist

- [ ] Node.js 18+ installed
- [ ] Backend dependencies installed
- [ ] Database setup complete
- [ ] Frontend dependencies installed
- [ ] Backend server running on port 5000
- [ ] Frontend server running on port 3000
- [ ] Can access http://localhost:3000
- [ ] Can login with demo accounts
- [ ] Imported sample challenges
- [ ] Tested candidate flow
- [ ] Tested recruiter flow
- [ ] Tested admin flow

## 🎉 Success!

If you've completed all steps, you now have a fully functional multi-tenant proof-of-skill platform running locally!

**Enjoy exploring Certifly Arena!** 🚀

---

**Time to complete**: ~5 minutes
**Difficulty**: Beginner-friendly
**Support**: Check README.md and SETUP.md for more details
