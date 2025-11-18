import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Trophy, Target, Award, Users, ArrowRight, CheckCircle } from 'lucide-react';

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/public/stats');
        setStats(response.data.stats);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };

    fetchStats();
  }, []);

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'RECRUITER') return '/recruiter/dashboard';
    return '/dashboard';
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <Trophy className="h-20 w-20" />
            </div>
            <h1 className="text-5xl font-bold mb-6">
              Welcome to Certifly Arena
            </h1>
            <p className="text-xl mb-8 text-primary-100 max-w-3xl mx-auto">
              Turn your résumé into proof. Complete challenges, earn verifiable badges, 
              and showcase your skills to recruiters with concrete evidence.
            </p>
            <div className="flex justify-center space-x-4">
              {isAuthenticated ? (
                <Link to={getDashboardLink()} className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/signup" className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg">
                    Get Started
                  </Link>
                  <Link to="/login" className="btn bg-primary-700 text-white hover:bg-primary-800 px-8 py-3 text-lg">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      {stats && (
        <div className="bg-white py-12 border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-600">{stats.candidates}</div>
                <div className="text-gray-600 mt-2">Active Candidates</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-600">{stats.challenges}</div>
                <div className="text-gray-600 mt-2">Challenges</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-600">{stats.submissions}</div>
                <div className="text-gray-600 mt-2">Submissions</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-primary-600">{stats.badgesAwarded}</div>
                <div className="text-gray-600 mt-2">Badges Awarded</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Features Section */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              A structured platform to prove your skills and get hired
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <Target className="h-10 w-10 text-primary-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Complete Challenges
              </h3>
              <p className="text-gray-600">
                Browse skill-based challenges across various domains. Submit your solutions 
                with code, demos, or documentation as evidence.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-primary-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Get Verified
              </h3>
              <p className="text-gray-600">
                Complete verification games to prove authenticity. Recruiters review your 
                submissions and provide scores and feedback.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <Award className="h-10 w-10 text-primary-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Earn Badges
              </h3>
              <p className="text-gray-600">
                Earn verifiable badges linked to your submissions. Share your public 
                profile with recruiters to showcase your proven skills.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* For Recruiters Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                For Recruiters
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Stop relying on résumés alone. Review actual work, see verification scores, 
                and make data-driven hiring decisions.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <CheckCircle className="h-6 w-6 text-green-500 mr-3 flex-shrink-0 mt-1" />
                  <span className="text-gray-700">
                    <strong>Filter by Skills & Badges:</strong> Find candidates with proven expertise
                  </span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-6 w-6 text-green-500 mr-3 flex-shrink-0 mt-1" />
                  <span className="text-gray-700">
                    <strong>Review Evidence:</strong> See actual code, demos, and documentation
                  </span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-6 w-6 text-green-500 mr-3 flex-shrink-0 mt-1" />
                  <span className="text-gray-700">
                    <strong>Verification Scores:</strong> Detect authentic vs. automated submissions
                  </span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-6 w-6 text-green-500 mr-3 flex-shrink-0 mt-1" />
                  <span className="text-gray-700">
                    <strong>Private Notes:</strong> Track candidates within your company
                  </span>
                </li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg p-8">
              <Users className="h-16 w-16 text-primary-600 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Multi-Tenant Platform
              </h3>
              <p className="text-gray-700 mb-6">
                Each company gets its own workspace with private candidate notes, 
                custom challenges, and team collaboration features.
              </p>
              {!isAuthenticated && (
                <Link to="/signup" className="btn btn-primary inline-flex items-center">
                  Join as Recruiter
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Prove Your Skills?
          </h2>
          <p className="text-xl mb-8 text-primary-100">
            Join thousands of candidates showcasing their abilities through real challenges
          </p>
          <div className="flex justify-center space-x-4">
            {!isAuthenticated && (
              <>
                <Link to="/signup" className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg">
                  Create Account
                </Link>
                <Link to="/leaderboard" className="btn bg-primary-700 text-white hover:bg-primary-800 px-8 py-3 text-lg">
                  View Leaderboard
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
