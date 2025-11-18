import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Trophy, Target, Award, TrendingUp, Clock, CheckCircle } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, submissionsRes] = await Promise.all([
          api.get(`/users/${user.id}/stats`),
          api.get('/submissions?limit=5')
        ]);
        setStats(statsRes.data.stats);
        setRecentSubmissions(submissionsRes.data.submissions);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const badges = {
      PENDING: 'badge badge-warning',
      APPROVED: 'badge badge-success',
      REJECTED: 'badge badge-danger'
    };
    return badges[status] || 'badge';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user.name}!</h1>
        <p className="text-gray-600 mt-2">Track your progress and continue your skill journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Submissions</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.submissions.total || 0}</p>
            </div>
            <Target className="h-12 w-12 text-primary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Approved</p>
              <p className="text-3xl font-bold text-green-600">{stats?.submissions.approved || 0}</p>
            </div>
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Badges Earned</p>
              <p className="text-3xl font-bold text-yellow-600">{stats?.badges || 0}</p>
            </div>
            <Award className="h-12 w-12 text-yellow-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Average Score</p>
              <p className="text-3xl font-bold text-blue-600">{stats?.averageScore || 0}</p>
            </div>
            <TrendingUp className="h-12 w-12 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link to="/challenges" className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center space-x-4">
            <div className="bg-primary-100 rounded-lg p-3">
              <Target className="h-8 w-8 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Browse Challenges</h3>
              <p className="text-sm text-gray-600">Find new challenges to complete</p>
            </div>
          </div>
        </Link>

        <Link to="/submissions" className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 rounded-lg p-3">
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">My Submissions</h3>
              <p className="text-sm text-gray-600">Track your submission status</p>
            </div>
          </div>
        </Link>

        <Link to="/badges" className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center space-x-4">
            <div className="bg-yellow-100 rounded-lg p-3">
              <Trophy className="h-8 w-8 text-yellow-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">My Badges</h3>
              <p className="text-sm text-gray-600">View your achievements</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Submissions */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Recent Submissions</h2>
          <Link to="/submissions" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            View All
          </Link>
        </div>

        {recentSubmissions.length === 0 ? (
          <div className="text-center py-12">
            <Target className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No submissions yet</p>
            <Link to="/challenges" className="btn btn-primary">
              Start Your First Challenge
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentSubmissions.map((submission) => (
              <div key={submission.id} className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{submission.challenge.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Submitted {new Date(submission.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    {submission.verificationScore && (
                      <div className="text-center">
                        <p className="text-xs text-gray-600">Verification</p>
                        <p className="text-sm font-semibold text-gray-900">
                          {(submission.verificationScore * 100).toFixed(0)}%
                        </p>
                      </div>
                    )}
                    <span className={getStatusBadge(submission.status)}>
                      {submission.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
