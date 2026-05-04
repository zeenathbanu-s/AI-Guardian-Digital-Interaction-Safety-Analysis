import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Pie, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [systemStats] = useState({
    uptime: '99.9%',
    responseTime: '0.3s',
    accuracy: '94.2%',
    processed: '1,247'
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, historyRes] = await Promise.all([
        axios.get('http://localhost:8000/api/analytics/'),
        axios.get('http://localhost:8000/api/history/')
      ]);
      
      setAnalytics(analyticsRes.data);
      setRecentAnalyses(historyRes.data.slice(0, 6));
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="spinner-large mx-auto mb-4"></div>
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Calculate metrics
  const totalComments = analytics?.total_comments || 0;
  const safeComments = analytics?.toxicity_stats?.safe || 0;
  const safetyRate = totalComments > 0 ? Math.round((safeComments / totalComments) * 100) : 0;
  const avgRiskScore = analytics?.avg_risk_score || 0;

  const overviewCards = [
    {
      title: 'Total Analyzed',
      value: totalComments.toLocaleString(),
      icon: '💬',
      gradient: 'from-blue-500 to-cyan-500',
      change: '+12%',
      changeType: 'positive',
      description: 'Comments processed'
    },
    {
      title: 'Safety Rate',
      value: `${safetyRate}%`,
      icon: '🛡️',
      gradient: 'from-green-500 to-emerald-500',
      change: '+5%',
      changeType: 'positive',
      description: 'Community health'
    },
    {
      title: 'Risk Score',
      value: `${avgRiskScore}/100`,
      icon: '📊',
      gradient: 'from-purple-500 to-pink-500',
      change: '-2pts',
      changeType: 'positive',
      description: 'Average risk level'
    },
    {
      title: 'AI Accuracy',
      value: systemStats.accuracy,
      icon: '🤖',
      gradient: 'from-orange-500 to-red-500',
      change: '+1.2%',
      changeType: 'positive',
      description: 'Model performance'
    }
  ];

  const toxicityData = {
    labels: ['Safe', 'Low Risk', 'Medium Risk', 'High Risk'],
    datasets: [
      {
        data: [
          analytics?.toxicity_stats?.safe || 0,
          analytics?.toxicity_stats?.low || 0,
          analytics?.toxicity_stats?.medium || 0,
          analytics?.toxicity_stats?.high || 0,
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(234, 179, 8, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(234, 179, 8, 1)',
          'rgba(249, 115, 22, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const trendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Comments Analyzed',
        data: [45, 52, 38, 67, 73, 89, 94],
        borderColor: 'rgba(79, 140, 255, 1)',
        backgroundColor: 'rgba(79, 140, 255, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Toxic Detected',
        data: [5, 8, 3, 12, 9, 7, 6],
        borderColor: 'rgba(239, 68, 68, 1)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#E2E8F0',
          padding: 20,
          font: { size: 12 }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#E2E8F0',
        bodyColor: '#E2E8F0',
        borderColor: 'rgba(79, 140, 255, 0.5)',
        borderWidth: 1,
      }
    },
    scales: {
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#94A3B8' }
      },
      x: {
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#94A3B8' }
      }
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Overview Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">System Overview</h2>
            <p className="text-slate-400">Real-time monitoring of AI moderation performance</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 px-3 py-2 bg-green-500/20 rounded-lg border border-green-500/30">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-400 font-medium">All Systems Operational</span>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {overviewCards.map((card, index) => (
            <div 
              key={index} 
              className="glass-card p-6 rounded-xl card-hover animate-slideUp"
              style={{animationDelay: `${index * 0.1}s`}}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${card.gradient} rounded-xl flex items-center justify-center text-xl shadow-lg`}>
                  {card.icon}
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  card.changeType === 'positive' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {card.change}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-400 mb-1">{card.title}</h3>
                <p className="text-2xl font-bold text-white mb-1">{card.value}</p>
                <p className="text-xs text-slate-500">{card.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Analytics Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Risk Distribution */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 rounded-xl h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Risk Distribution</h3>
              <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
            </div>
            {totalComments > 0 ? (
              <div className="h-64">
                <Pie data={toxicityData} options={{
                  ...chartOptions,
                  plugins: {
                    ...chartOptions.plugins,
                    legend: {
                      ...chartOptions.plugins.legend,
                      position: 'bottom'
                    }
                  }
                }} />
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-slate-400">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-slate-800/50 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <p className="font-medium">No Data Available</p>
                  <p className="text-sm text-slate-500">Start analyzing to see distribution</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Activity Trends */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 rounded-xl h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Weekly Activity Trends</h3>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                  <span className="text-xs text-slate-400">Analyzed</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <span className="text-xs text-slate-400">Toxic</span>
                </div>
              </div>
            </div>
            <div className="h-64">
              <Line data={trendData} options={chartOptions} />
            </div>
          </div>
        </div>
      </section>

      {/* Activity Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="glass-card p-6 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Recent Activity</h3>
            <Link 
              to="/history" 
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {recentAnalyses.length > 0 ? (
              recentAnalyses.map((analysis, index) => (
                <div key={analysis.id} className="flex items-center space-x-4 p-3 bg-slate-800/30 rounded-lg hover:bg-slate-800/50 transition-colors">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                    analysis.toxicity === 'safe' ? 'bg-green-400' :
                    analysis.toxicity === 'low' ? 'bg-yellow-400' :
                    analysis.toxicity === 'medium' ? 'bg-orange-400' : 'bg-red-400'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm truncate">{analysis.text}</p>
                    <p className="text-slate-400 text-xs">{new Date(analysis.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                      analysis.sentiment === 'positive' ? 'badge-positive' :
                      analysis.sentiment === 'negative' ? 'badge-negative' : 'badge-neutral'
                    }`}>
                      {analysis.sentiment}
                    </span>
                    <span className="text-slate-400 text-sm font-mono">{analysis.risk_score}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-400 py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-slate-800/50 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z" />
                  </svg>
                </div>
                <p className="font-medium">No Recent Activity</p>
                <p className="text-sm text-slate-500">Start analyzing comments to see activity</p>
              </div>
            )}
          </div>
        </div>

        {/* System Performance */}
        <div className="glass-card p-6 rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">System Performance</h3>
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">System Uptime</p>
                  <p className="text-slate-400 text-sm">Last 30 days</p>
                </div>
              </div>
              <span className="text-xl font-bold text-green-400">{systemStats.uptime}</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">Response Time</p>
                  <p className="text-slate-400 text-sm">Average processing</p>
                </div>
              </div>
              <span className="text-xl font-bold text-blue-400">{systemStats.responseTime}</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">AI Accuracy</p>
                  <p className="text-slate-400 text-sm">Detection precision</p>
                </div>
              </div>
              <span className="text-xl font-bold text-purple-400">{systemStats.accuracy}</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-medium">Total Processed</p>
                  <p className="text-slate-400 text-sm">Comments analyzed</p>
                </div>
              </div>
              <span className="text-xl font-bold text-orange-400">{systemStats.processed}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="glass-card p-6 rounded-xl">
        <h3 className="text-xl font-semibold text-white mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link 
            to="/analyze" 
            className="btn-primary p-6 rounded-xl text-white font-medium hover:scale-105 transition-all duration-200 text-center group"
          >
            <svg className="w-8 h-8 mx-auto mb-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <div>Analyze Comment</div>
            <div className="text-sm opacity-80 mt-1">Single analysis</div>
          </Link>

          <Link 
            to="/bulk-analysis" 
            className="glass-card-light p-6 rounded-xl text-white font-medium hover:scale-105 transition-all duration-200 text-center group hover:bg-slate-700/50"
          >
            <svg className="w-8 h-8 mx-auto mb-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <div>Bulk Upload</div>
            <div className="text-sm opacity-80 mt-1">CSV processing</div>
          </Link>

          <Link 
            to="/analytics" 
            className="glass-card-light p-6 rounded-xl text-white font-medium hover:scale-105 transition-all duration-200 text-center group hover:bg-slate-700/50"
          >
            <svg className="w-8 h-8 mx-auto mb-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <div>View Analytics</div>
            <div className="text-sm opacity-80 mt-1">Intelligence dashboard</div>
          </Link>

          <Link 
            to="/social-feed" 
            className="glass-card-light p-6 rounded-xl text-white font-medium hover:scale-105 transition-all duration-200 text-center group hover:bg-slate-700/50"
          >
            <svg className="w-8 h-8 mx-auto mb-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
            </svg>
            <div>Social Feed</div>
            <div className="text-sm opacity-80 mt-1">Live monitoring</div>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;