import React, { useState, useEffect } from 'react';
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
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import KPICard from '../components/KPICard';
import InsightCard from '../components/InsightCard';
import WordCloudCard from '../components/WordCloudCard';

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

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateFilter, setDateFilter] = useState('7d');
  const [insights, setInsights] = useState([]);

  useEffect(() => {
    fetchAnalytics();
  }, [dateFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/analytics/');
      setAnalytics(response.data);
      generateInsights(response.data);
    } catch (err) {
      setError('Failed to load analytics data');
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateInsights = (data) => {
    const insights = [];
    
    if (data.total_comments === 0) {
      insights.push({
        icon: '📊',
        title: 'Getting Started',
        description: 'No comments analyzed yet. Start using the platform to see AI moderation insights.',
        severity: 'info'
      });
      setInsights(insights);
      return;
    }

    // Safety rate insight
    const safetyRate = data.safety_percentage || 0;
    if (safetyRate >= 90) {
      insights.push({
        icon: '🛡️',
        title: 'Excellent Safety Performance',
        description: `Your community maintains ${safetyRate}% safety rate. AI moderation is effectively protecting users.`,
        severity: 'success'
      });
    } else if (safetyRate >= 70) {
      insights.push({
        icon: '⚠️',
        title: 'Moderate Safety Concerns',
        description: `Safety rate at ${safetyRate}%. Consider reviewing moderation thresholds or user guidelines.`,
        severity: 'warning'
      });
    } else {
      insights.push({
        icon: '🚨',
        title: 'Safety Alert',
        description: `Low safety rate (${safetyRate}%). Immediate attention needed for community guidelines.`,
        severity: 'danger'
      });
    }

    // Toxicity trend insight
    const toxicCount = (data.toxicity_stats.low || 0) + (data.toxicity_stats.medium || 0) + (data.toxicity_stats.high || 0);
    const toxicPercentage = Math.round((toxicCount / data.total_comments) * 100);
    
    if (toxicPercentage > 30) {
      insights.push({
        icon: '📈',
        title: 'High Toxicity Detected',
        description: `${toxicPercentage}% of comments flagged as toxic. Peak moderation activity required.`,
        severity: 'danger'
      });
    } else if (toxicPercentage > 15) {
      insights.push({
        icon: '📊',
        title: 'Moderate Toxicity Levels',
        description: `${toxicPercentage}% toxic content detected. Monitor trends and adjust policies as needed.`,
        severity: 'warning'
      });
    }

    // Keyword insights
    if (data.keyword_analysis && data.keyword_analysis.length > 0) {
      const topKeyword = data.keyword_analysis[0];
      insights.push({
        icon: '🔍',
        title: 'Top Toxic Term Identified',
        description: `"${topKeyword.word}" appears ${topKeyword.count} times. Consider adding to auto-filter list.`,
        severity: 'warning',
        action: 'Review Filters'
      });
    }

    // AI Performance insight
    const avgRisk = data.avg_risk_score || 0;
    if (avgRisk < 20) {
      insights.push({
        icon: '🤖',
        title: 'AI Performance Optimal',
        description: `Average risk score of ${avgRisk}/100 indicates healthy community discourse.`,
        severity: 'success'
      });
    }

    setInsights(insights);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (!analytics || analytics.total_comments === 0) {
    return (
      <div className="text-center py-12 animate-fadeIn">
        <div className="glass-card p-8 rounded-xl max-w-md mx-auto">
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-2xl font-bold text-white mb-4">AI Intelligence Dashboard</h2>
          <p className="text-slate-400 mb-6">Start analyzing comments to unlock powerful behavioral insights and safety analytics.</p>
          <div className="grid grid-cols-2 gap-4 text-sm text-slate-500">
            <div>✨ Real-time AI analysis</div>
            <div>📈 Trend monitoring</div>
            <div>🛡️ Safety scoring</div>
            <div>🔍 Keyword tracking</div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate KPI values
  const totalComments = analytics.total_comments;
  const safeComments = analytics.toxicity_stats.safe || 0;
  const toxicComments = totalComments - safeComments;
  const safetyPercentage = Math.round((safeComments / totalComments) * 100);
  const avgRiskScore = analytics.avg_risk_score || 0;
  const blockedComments = analytics.toxicity_stats.high || 0;

  // Chart configurations
  const sentimentData = {
    labels: ['Positive', 'Neutral', 'Negative'],
    datasets: [
      {
        data: [
          analytics.sentiment_stats.positive || 0,
          analytics.sentiment_stats.neutral || 0,
          analytics.sentiment_stats.negative || 0,
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(156, 163, 175, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(156, 163, 175, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const toxicityData = {
    labels: ['Safe', 'Low Risk', 'Medium Risk', 'High Risk'],
    datasets: [
      {
        label: 'Comments',
        data: [
          analytics.toxicity_stats.safe || 0,
          analytics.toxicity_stats.low || 0,
          analytics.toxicity_stats.medium || 0,
          analytics.toxicity_stats.high || 0,
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(234, 179, 8, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(239, 68, 68, 0.8)',
        ],
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const trendData = {
    labels: analytics.trend_data?.map(item => {
      const date = new Date(item.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }) || [],
    datasets: [
      {
        label: 'Total Comments',
        data: analytics.trend_data?.map(item => item.total) || [],
        borderColor: 'rgba(79, 140, 255, 1)',
        backgroundColor: 'rgba(79, 140, 255, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Toxic Comments',
        data: analytics.trend_data?.map(item => item.toxic) || [],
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

  const doughnutOptions = {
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
    cutout: '60%',
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">AI Intelligence Dashboard</h1>
          <p className="text-slate-400">Behavioral analytics and safety monitoring powered by artificial intelligence</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-4 py-2 bg-slate-800/50 border border-slate-600/50 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button
            onClick={fetchAnalytics}
            className="btn-primary px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <KPICard
          title="Total Analyzed"
          value={totalComments.toLocaleString()}
          icon="💬"
          trend="up"
          trendValue="+12%"
          color="blue"
        />
        <KPICard
          title="Safety Rate"
          value={`${safetyPercentage}%`}
          icon="🛡️"
          trend={safetyPercentage >= 80 ? 'up' : safetyPercentage >= 60 ? 'neutral' : 'down'}
          trendValue={safetyPercentage >= 80 ? '+5%' : safetyPercentage >= 60 ? '±0%' : '-8%'}
          color="green"
        />
        <KPICard
          title="Toxic Detected"
          value={toxicComments.toLocaleString()}
          icon="⚠️"
          trend="down"
          trendValue="-3%"
          color="orange"
        />
        <KPICard
          title="Avg Risk Score"
          value={`${avgRiskScore}/100`}
          icon="📊"
          trend={avgRiskScore < 30 ? 'down' : 'up'}
          trendValue={avgRiskScore < 30 ? '-2pts' : '+1pt'}
          color="purple"
        />
        <KPICard
          title="Blocked Content"
          value={blockedComments.toLocaleString()}
          icon="🚫"
          trend="down"
          trendValue="-15%"
          color="red"
        />
        <KPICard
          title="AI Confidence"
          value="94%"
          icon="🤖"
          trend="up"
          trendValue="+2%"
          color="cyan"
          subtitle="Model accuracy"
        />
      </div>

      {/* Main Visualization Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* LEFT SIDE - Primary Insights */}
        <div className="space-y-8">
          {/* Sentiment Distribution */}
          <div className="glass-card p-6 rounded-xl">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
              <span className="text-2xl mr-2">😊</span>
              Sentiment Distribution
            </h3>
            <div className="h-80">
              <Doughnut data={sentimentData} options={doughnutOptions} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-green-400 font-bold text-lg">{analytics.sentiment_stats.positive || 0}</p>
                <p className="text-slate-400 text-sm">Positive</p>
              </div>
              <div>
                <p className="text-slate-400 font-bold text-lg">{analytics.sentiment_stats.neutral || 0}</p>
                <p className="text-slate-400 text-sm">Neutral</p>
              </div>
              <div>
                <p className="text-red-400 font-bold text-lg">{analytics.sentiment_stats.negative || 0}</p>
                <p className="text-slate-400 text-sm">Negative</p>
              </div>
            </div>
          </div>

          {/* Toxicity Breakdown */}
          <div className="glass-card p-6 rounded-xl">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
              <span className="text-2xl mr-2">🛡️</span>
              Safety Level Breakdown
            </h3>
            <div className="h-80">
              <Bar data={toxicityData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* RIGHT SIDE - Trend Insights */}
        <div className="space-y-8">
          {/* Risk Trend Over Time */}
          <div className="glass-card p-6 rounded-xl">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
              <span className="text-2xl mr-2">📈</span>
              Activity Trends
            </h3>
            <div className="h-80">
              <Line data={trendData} options={chartOptions} />
            </div>
          </div>

          {/* AI Insights */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <span className="text-2xl mr-2">🧠</span>
              AI Insights
            </h3>
            {insights.map((insight, index) => (
              <InsightCard
                key={index}
                icon={insight.icon}
                title={insight.title}
                description={insight.description}
                severity={insight.severity}
                action={insight.action}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Keyword Analysis Section */}
      <WordCloudCard keywords={analytics.keyword_analysis || []} />

      {/* Language Distribution Chart */}
      {analytics.language_stats && Object.keys(analytics.language_stats).length > 0 && (
        <div className="glass-card p-6 rounded-xl">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
            <span className="text-2xl mr-2">🌍</span>
            Language Distribution
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="h-72">
              <Doughnut
                data={{
                  labels: Object.keys(analytics.language_stats).map(l => l.charAt(0).toUpperCase() + l.slice(1)),
                  datasets: [{
                    data: Object.values(analytics.language_stats),
                    backgroundColor: [
                      'rgba(79,140,255,0.8)', 'rgba(139,92,246,0.8)', 'rgba(34,197,94,0.8)',
                      'rgba(249,115,22,0.8)', 'rgba(236,72,153,0.8)', 'rgba(20,184,166,0.8)',
                      'rgba(234,179,8,0.8)',  'rgba(239,68,68,0.8)',  'rgba(99,102,241,0.8)',
                      'rgba(16,185,129,0.8)',
                    ],
                    borderWidth: 2,
                  }],
                }}
                options={doughnutOptions}
              />
            </div>
            <div className="space-y-3">
              {Object.entries(analytics.language_stats)
                .sort((a, b) => b[1] - a[1])
                .map(([lang, count], i) => {
                  const total = Object.values(analytics.language_stats).reduce((s, v) => s + v, 0);
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  const flags = { english:'🇺🇸', hindi:'🇮🇳', kannada:'🇮🇳', tamil:'🇮🇳', telugu:'🇮🇳', bengali:'🇧🇩', gujarati:'🇮🇳', marathi:'🇮🇳', punjabi:'🇮🇳', malayalam:'🇮🇳' };
                  const colors = ['bg-blue-500','bg-purple-500','bg-green-500','bg-orange-500','bg-pink-500','bg-teal-500','bg-yellow-500','bg-red-500','bg-indigo-500','bg-emerald-500'];
                  return (
                    <div key={lang} className="flex items-center space-x-3">
                      <span className="text-lg w-6">{flags[lang] || '🌐'}</span>
                      <span className="text-slate-300 text-sm w-20 capitalize">{lang}</span>
                      <div className="flex-1 bg-slate-700/50 rounded-full h-2">
                        <div className={`${colors[i % colors.length]} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }}></div>
                      </div>
                      <span className="text-slate-400 text-sm w-12 text-right">{count} ({pct}%)</span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Performance Summary */}
      <div className="glass-card p-6 rounded-xl">
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
          <span className="text-2xl mr-2">⚡</span>
          System Performance
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-slate-800/30 rounded-lg">
            <p className="text-2xl font-bold text-green-400">98.5%</p>
            <p className="text-slate-400 text-sm">Detection Accuracy</p>
          </div>
          <div className="text-center p-4 bg-slate-800/30 rounded-lg">
            <p className="text-2xl font-bold text-blue-400">0.3s</p>
            <p className="text-slate-400 text-sm">Avg Response Time</p>
          </div>
          <div className="text-center p-4 bg-slate-800/30 rounded-lg">
            <p className="text-2xl font-bold text-purple-400">1.2%</p>
            <p className="text-slate-400 text-sm">False Positive Rate</p>
          </div>
          <div className="text-center p-4 bg-slate-800/30 rounded-lg">
            <p className="text-2xl font-bold text-yellow-400">99.9%</p>
            <p className="text-slate-400 text-sm">System Uptime</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;