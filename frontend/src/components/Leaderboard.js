import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Leaderboard = () => {
  const { user, backendUrl } = useAuth();
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLeaderboard = useCallback(async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/leaderboard`);
      setLeaderboardData(response.data.leaderboard);
    } catch (err) {
      setError('Failed to load leaderboard data');
      console.error('Leaderboard fetch error:', err);
    }
  }, [backendUrl]);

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
    fetchLeaderboard();
    fetchStats();
  }, [fetchLeaderboard, fetchStats]);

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
            <p className="mt-4">Loading leaderboard...</p>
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
            <p className="text-red-300">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-foundation-primary text-white rounded hover:bg-opacity-90 transition"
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

  const getRankIcon = (rank) => {
    switch(rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '🏅';
    }
  };

  const getRankStyle = (rank) => {
    switch(rank) {
      case 1: return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
      case 2: return 'bg-gradient-to-r from-gray-400 to-gray-600 text-white';
      case 3: return 'bg-gradient-to-r from-amber-400 to-amber-600 text-white';
      default: return 'bg-white border border-gray-200';
    }
  };

  // Find current user's rank
  const currentUserRank = leaderboardData.find(person => person.id === user?.id)?.rank || 'N/A';

  return (
    <div>
      <div style={backgroundImageStyle}></div>
      <div style={backgroundStyle}></div>
      <div style={contentStyle}>
        <div className="max-w-6xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="text-center mb-8">
            <div className="relative h-64 rounded-lg overflow-hidden mb-6">
              <img 
                src="https://images.unsplash.com/photo-1489851221632-0976a724c9fd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHw0fHxjaGFyaXR5JTIwZm91bmRhdGlvbnxlbnwwfHx8fDE3NTQxOTY2OTN8MA&ixlib=rb-4.1.0&q=85"
                alt="Community support"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-center justify-center">
                <div className="text-center text-white">
                  <h1 className="text-4xl font-bold mb-2">🏆 Leaderboard</h1>
                  <p className="text-lg opacity-90">Celebrating our top changemakers</p>
                  <div className="mt-4 flex items-center justify-center space-x-4 text-sm">
                    <span>Your Rank: <strong>#{currentUserRank}</strong></span>
                    <span>•</span>
                    <span>Total Interns: <strong>{stats?.total_interns || 0}</strong></span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <div className="text-3xl font-bold text-foundation-primary">{formatCurrency(stats.total_raised)}</div>
                <div className="text-sm text-gray-600 mt-1">Total Raised</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <div className="text-3xl font-bold text-foundation-secondary">{formatCurrency(stats.average_raised)}</div>
                <div className="text-sm text-gray-600 mt-1">Average per Intern</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 text-center">
                <div className="text-3xl font-bold text-foundation-accent">{stats.impact_stats.children_helped}</div>
                <div className="text-sm text-gray-600 mt-1">Children Helped</div>
              </div>
            </div>
          )}

          {/* Top 3 Spotlight */}
          {leaderboardData.length >= 3 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">🌟 Top Performers</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {leaderboardData.slice(0, 3).map((person) => (
                  <div key={person.id} className={`rounded-lg shadow-lg p-6 text-center transform hover:scale-105 transition-transform ${getRankStyle(person.rank)}`}>
                    <div className="text-4xl mb-3">{getRankIcon(person.rank)}</div>
                    <div className="w-16 h-16 bg-gradient-to-r from-foundation-secondary to-foundation-accent rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-white font-bold text-xl">
                        {person.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <h3 className={`font-bold text-lg mb-2 ${person.rank <= 3 ? 'text-white' : 'text-gray-900'}`}>
                      {person.name}
                    </h3>
                    <div className={`text-2xl font-bold mb-2 ${person.rank <= 3 ? 'text-white' : 'text-foundation-primary'}`}>
                      {formatCurrency(person.total_donations)}
                    </div>
                    <div className={`text-sm ${person.rank <= 3 ? 'text-white/80' : 'text-gray-600'}`}>
                      {person.referral_code}
                    </div>
                    <div className={`text-xs mt-2 ${person.rank <= 3 ? 'text-white/70' : 'text-gray-500'}`}>
                      Joined {formatDate(person.joined_date)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Full Leaderboard */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Full Leaderboard</h3>
              <p className="text-sm text-gray-600">All interns ranked by total donations raised</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Intern
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Referral Code
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Raised
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Join Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Impact
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {leaderboardData.map((person) => {
                    const isCurrentUser = person.id === user?.id;
                    return (
                      <tr 
                        key={person.id} 
                        className={`hover:bg-gray-50 transition-colors ${
                          isCurrentUser ? 'bg-blue-50 border-l-4 border-foundation-primary' : ''
                        }`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-2xl mr-2">{getRankIcon(person.rank)}</span>
                            <span className={`font-semibold ${isCurrentUser ? 'text-foundation-primary' : 'text-gray-900'}`}>
                              #{person.rank}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-r from-foundation-secondary to-foundation-accent rounded-full flex items-center justify-center mr-3">
                              <span className="text-white font-semibold">
                                {person.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className={`font-medium ${isCurrentUser ? 'text-foundation-primary' : 'text-gray-900'}`}>
                                {person.name}
                                {isCurrentUser && <span className="ml-2 text-xs bg-foundation-primary text-white px-2 py-1 rounded">YOU</span>}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">
                          {person.referral_code}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={`font-semibold ${isCurrentUser ? 'text-foundation-primary' : 'text-foundation-secondary'}`}>
                            {formatCurrency(person.total_donations)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {formatDate(person.joined_date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          <div className="flex space-x-4 text-xs">
                            <span>👶 {Math.floor(person.total_donations / 500)}</span>
                            <span>🍽️ {Math.floor(person.total_donations / 50)}</span>
                            <span>👨‍👩‍👧‍👦 {Math.floor(person.total_donations / 2000)}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Motivation Section */}
          <div className="mt-8 bg-gradient-to-r from-foundation-primary to-foundation-secondary rounded-lg p-6 text-white text-center">
            <h3 className="text-xl font-bold mb-2">🚀 Keep Going!</h3>
            <p className="text-blue-100">
              Every position on this leaderboard represents real impact in our communities. 
              Whether you're #1 or just getting started, your efforts make a difference!
            </p>
            <div className="mt-4 flex justify-center space-x-8 text-sm">
              <div>
                <div className="text-lg font-bold">₹500</div>
                <div className="text-blue-200">helps 1 child</div>
              </div>
              <div>
                <div className="text-lg font-bold">₹50</div>
                <div className="text-blue-200">provides 1 meal</div>
              </div>
              <div>
                <div className="text-lg font-bold">₹2000</div>
                <div className="text-blue-200">supports 1 family</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;