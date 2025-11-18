import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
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

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (role && user.role !== role && user.role !== 'ADMIN') {
    // Redirect based on user role
    if (user.role === 'CANDIDATE') {
      return <Navigate to="/dashboard" />;
    } else if (user.role === 'RECRUITER') {
      return <Navigate to="/recruiter/dashboard" />;
    }
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;
