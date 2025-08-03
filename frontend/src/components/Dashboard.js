import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, backendUrl } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/dashboard/${user.id}`);
      setDashboardData(response.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard fetch error:', err);
    }
  }, [user?.id, backendUrl]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/stats`);
      setStats(response.data);
    } catch (err) {
      console.error('Stats fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [backendUrl]);

  useEffect(() => {
    if (user?.id) {
      fetchDashboardData();
      fetchStats();
    }
  }, [user?.id, fetchDashboardData, fetchStats]);

  // Background style with the specified Unsplash image and color grading
  const backgroundStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `linear-gradient(
      rgba(0, 0, 0, 0.4),
      rgba(0, 0, 0, 0.6)
    )`,
    zIndex: -2
  };

  const backgroundImageStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundImage: 'url(https://images.unsplash.com/photo-1523050853548-5bd6c1e9d7d8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    zIndex: -3
  };

  const contentStyle = {
    position: 'relative',
    zIndex: 1,
    color: 'white',
    padding: '20px',
    minHeight: '100vh',
    width: '100%'
  };

  if (loading) {
    return (
      <div style={{ ...backgroundStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={contentStyle} className="flex items-center justify-center">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto"></div>
            <p className="mt-4">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ ...backgroundStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={contentStyle} className="flex items-center justify-center">
          <div className="text-center text-white">
            <div className="text-red-500 mb-4">⚠️</div>
            <p className="text-red-600">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-foundation-primary text-white rounded-md hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div>
      <div style={backgroundImageStyle}></div>
      <div style={backgroundStyle}></div>
      <div style={contentStyle}>
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          {/* Welcome Section */}
          <div className="bg-gradient-to-r from-foundation-primary to-foundation-secondary rounded-lg shadow-lg p-6 mb-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.name}! 👋</h1>
                <p className="text-blue-100">Your referral code: <span className="font-semibold">{user?.referral_code}</span></p>
                <p className="text-blue-100 text-sm mt-1">Keep up the amazing work making a difference!</p>
              </div>
              <div className="hidden md:block">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-3xl">🌟</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-foundation-secondary">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Raised</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(user?.total_donations || 0)}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <span className="text-2xl">💰</span>
                </div>
              </div>
            </div>

            {stats && (
              <>
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-foundation-accent">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Children Helped</p>
                      <p className="text-2xl font-bold text-gray-900">{Math.floor((user?.total_donations || 0) / 500)}</p>
                    </div>
                    <div className="p-3 bg-amber-100 rounded-full">
                      <span className="text-2xl">👶</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-foundation-primary">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Meals Provided</p>
                      <p className="text-2xl font-bold text-gray-900">{Math.floor((user?.total_donations || 0) / 50)}</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <span className="text-2xl">🍽️</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Families Supported</p>
                      <p className="text-2xl font-bold text-gray-900">{Math.floor((user?.total_donations || 0) / 2000)}</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <span className="text-2xl">👨‍👩‍👧‍👦</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Donations */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Donations</h3>
                </div>
                <div className="p-6">
                  {dashboardData?.recent_donations?.length > 0 ? (
                    <div className="space-y-4">
                      {dashboardData.recent_donations.map((donation) => (
                        <div key={donation.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-gradient-to-r from-foundation-secondary to-foundation-accent rounded-full flex items-center justify-center">
                              <span className="text-white font-semibold">
                                {donation.donor.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{donation.donor}</p>
                              <p className="text-sm text-gray-600">{formatDate(donation.date)}</p>
                              {donation.message && (
                                <p className="text-sm text-gray-500 italic mt-1">"{donation.message}"</p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-foundation-secondary">{formatCurrency(donation.amount)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="text-gray-400 text-4xl mb-4">💝</div>
                      <p className="text-gray-600">No donations yet</p>
                      <p className="text-gray-500 text-sm mt-1">Start sharing your referral code to see donations here!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Rewards Section */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Rewards & Achievements</h3>
                </div>
                <div className="p-6">
                  {dashboardData?.rewards?.length > 0 ? (
                    <div className="space-y-4">
                      {dashboardData.rewards.map((reward) => (
                        <div key={reward.id} className={`p-4 rounded-lg border-2 transition-all ${
                          reward.unlocked 
                            ? 'border-foundation-secondary bg-green-50' 
                            : 'border-gray-200 bg-gray-50'
                        }`}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-2xl">{reward.icon}</span>
                            {reward.unlocked && (
                              <span className="bg-foundation-secondary text-white text-xs font-semibold px-2 py-1 rounded">
                                UNLOCKED
                              </span>
                            )}
                          </div>
                          <h4 className={`font-semibold ${
                            reward.unlocked ? 'text-gray-900' : 'text-gray-600'
                          }`}>
                            {reward.title}
                          </h4>
                          <p className={`text-sm ${
                            reward.unlocked ? 'text-gray-700' : 'text-gray-500'
                          }`}>
                            {reward.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="text-gray-400 text-4xl mb-4">🏆</div>
                      <p className="text-gray-600">No rewards available</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Impact Summary */}
              <div className="mt-6 bg-gradient-to-br from-foundation-light to-blue-50 rounded-lg p-6">
                <h4 className="font-semibold text-gray-900 mb-4">Your Impact</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Member since:</span>
                    <span className="font-medium">{formatDate(user?.joined_date)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Donations raised:</span>
                    <span className="font-medium text-foundation-secondary">{formatCurrency(user?.total_donations || 0)}</span>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-xs text-gray-500 italic">
                      "Every rupee you raise brings hope to a family in need. Thank you for making a difference!"
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Community Impact Section */}
          {stats && (
            <div className="mt-8 bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Community Impact</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-foundation-primary">{formatCurrency(stats.total_raised)}</div>
                  <div className="text-sm text-gray-600 mt-1">Total Raised by All Interns</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-foundation-secondary">{stats.total_interns}</div>
                  <div className="text-sm text-gray-600 mt-1">Active Interns</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-foundation-accent">{stats.impact_stats.children_helped}</div>
                  <div className="text-sm text-gray-600 mt-1">Children Helped Collectively</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;