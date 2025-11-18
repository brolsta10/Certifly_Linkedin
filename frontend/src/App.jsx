import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Auth pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';

// Candidate pages
import CandidateDashboard from './pages/candidate/Dashboard';
import ChallengeArena from './pages/candidate/ChallengeArena';
import ChallengeDetail from './pages/candidate/ChallengeDetail';
import MySubmissions from './pages/candidate/MySubmissions';
import MyBadges from './pages/candidate/MyBadges';
import Profile from './pages/candidate/Profile';

// Recruiter pages
import RecruiterDashboard from './pages/recruiter/Dashboard';
import CandidateSearch from './pages/recruiter/CandidateSearch';
import CandidateProfile from './pages/recruiter/CandidateProfile';
import ReviewSubmission from './pages/recruiter/ReviewSubmission';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageSkills from './pages/admin/ManageSkills';
import ManageChallenges from './pages/admin/ManageChallenges';
import ManageBadges from './pages/admin/ManageBadges';
import ManageCompanies from './pages/admin/ManageCompanies';
import ManageUsers from './pages/admin/ManageUsers';
import ImportChallenges from './pages/admin/ImportChallenges';

// Public pages
import PublicProfile from './pages/public/PublicProfile';
import Leaderboard from './pages/public/Leaderboard';
import Home from './pages/Home';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup />} />
        <Route path="/profile/:userId" element={<PublicProfile />} />
        <Route path="/leaderboard" element={<Leaderboard />} />

        {/* Protected routes - Candidate */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="CANDIDATE">
              <CandidateDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/challenges"
          element={
            <ProtectedRoute role="CANDIDATE">
              <ChallengeArena />
            </ProtectedRoute>
          }
        />
        <Route
          path="/challenges/:id"
          element={
            <ProtectedRoute role="CANDIDATE">
              <ChallengeDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/submissions"
          element={
            <ProtectedRoute role="CANDIDATE">
              <MySubmissions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/badges"
          element={
            <ProtectedRoute role="CANDIDATE">
              <MyBadges />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-profile"
          element={
            <ProtectedRoute role="CANDIDATE">
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Protected routes - Recruiter */}
        <Route
          path="/recruiter/dashboard"
          element={
            <ProtectedRoute role="RECRUITER">
              <RecruiterDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruiter/candidates"
          element={
            <ProtectedRoute role="RECRUITER">
              <CandidateSearch />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruiter/candidates/:id"
          element={
            <ProtectedRoute role="RECRUITER">
              <CandidateProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruiter/submissions/:id"
          element={
            <ProtectedRoute role="RECRUITER">
              <ReviewSubmission />
            </ProtectedRoute>
          }
        />

        {/* Protected routes - Admin */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/skills"
          element={
            <ProtectedRoute role="ADMIN">
              <ManageSkills />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/challenges"
          element={
            <ProtectedRoute role="ADMIN">
              <ManageChallenges />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/badges"
          element={
            <ProtectedRoute role="ADMIN">
              <ManageBadges />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/companies"
          element={
            <ProtectedRoute role="ADMIN">
              <ManageCompanies />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="ADMIN">
              <ManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/import"
          element={
            <ProtectedRoute role="ADMIN">
              <ImportChallenges />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
