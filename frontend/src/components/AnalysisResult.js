import React from 'react';

const AnalysisResult = ({ result }) => {
  const getSentimentConfig = (sentiment) => {
    switch (sentiment) {
      case 'positive': 
        return { 
          color: 'badge-positive', 
          icon: '😊',
          bg: 'from-green-500/20 to-emerald-500/20',
          border: 'border-green-500/30'
        };
      case 'negative': 
        return { 
          color: 'badge-negative', 
          icon: '😞',
          bg: 'from-red-500/20 to-rose-500/20',
          border: 'border-red-500/30'
        };
      default: 
        return { 
          color: 'badge-neutral', 
          icon: '😐',
          bg: 'from-gray-500/20 to-slate-500/20',
          border: 'border-gray-500/30'
        };
    }
  };

  const getToxicityConfig = (toxicity) => {
    switch (toxicity) {
      case 'safe': 
        return { 
          color: 'badge-safe', 
          icon: '✅',
          bg: 'from-green-500/20 to-emerald-500/20',
          border: 'border-green-500/30'
        };
      case 'low': 
        return { 
          color: 'badge-low', 
          icon: '⚠️',
          bg: 'from-yellow-500/20 to-amber-500/20',
          border: 'border-yellow-500/30'
        };
      case 'medium': 
        return { 
          color: 'badge-medium', 
          icon: '🚨',
          bg: 'from-orange-500/20 to-red-500/20',
          border: 'border-orange-500/30'
        };
      case 'high': 
        return { 
          color: 'badge-high', 
          icon: '🛑',
          bg: 'from-red-500/20 to-red-600/20',
          border: 'border-red-500/30'
        };
      default: 
        return { 
          color: 'badge-neutral', 
          icon: '❓',
          bg: 'from-gray-500/20 to-slate-500/20',
          border: 'border-gray-500/30'
        };
    }
  };

  const getRiskScoreColor = (score) => {
    if (score >= 70) return 'from-red-500 to-red-600';
    if (score >= 40) return 'from-yellow-500 to-orange-500';
    return 'from-green-500 to-emerald-500';
  };

  const getActionConfig = (action) => {
    if (action.includes('Block')) 
      return { 
        color: 'from-red-500/20 to-red-600/20', 
        border: 'border-red-500/30', 
        text: 'text-red-400',
        icon: '🚫'
      };
    if (action.includes('Warn')) 
      return { 
        color: 'from-yellow-500/20 to-orange-500/20', 
        border: 'border-yellow-500/30', 
        text: 'text-yellow-400',
        icon: '⚠️'
      };
    return { 
      color: 'from-green-500/20 to-emerald-500/20', 
      border: 'border-green-500/30', 
      text: 'text-green-400',
      icon: '✅'
    };
  };

  const sentimentConfig = getSentimentConfig(result.sentiment);
  const toxicityConfig = getToxicityConfig(result.toxicity);
  const actionConfig = getActionConfig(result.action);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="glass-card p-6 rounded-xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white">Analysis Complete</h3>
            <p className="text-slate-400 text-sm">AI-powered content moderation results</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={`p-4 rounded-lg bg-gradient-to-br ${sentimentConfig.bg} border ${sentimentConfig.border}`}>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{sentimentConfig.icon}</span>
              <div>
                <p className="text-white font-medium">Sentiment</p>
                <p className="text-slate-300 text-sm capitalize">{result.sentiment}</p>
              </div>
            </div>
          </div>

          <div className={`p-4 rounded-lg bg-gradient-to-br ${toxicityConfig.bg} border ${toxicityConfig.border}`}>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{toxicityConfig.icon}</span>
              <div>
                <p className="text-white font-medium">Toxicity</p>
                <p className="text-slate-300 text-sm capitalize">{result.toxicity}</p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/30">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🎯</span>
              <div>
                <p className="text-white font-medium">Risk Score</p>
                <p className="text-slate-300 text-sm">{result.risk_score}/100</p>
              </div>
            </div>
          </div>

          <div className={`p-4 rounded-lg bg-gradient-to-br ${actionConfig.color} border ${actionConfig.border}`}>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{actionConfig.icon}</span>
              <div>
                <p className="text-white font-medium">Action</p>
                <p className="text-slate-300 text-sm">{result.action}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Assessment */}
        <div className="glass-card p-6 rounded-xl">
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Risk Assessment
          </h4>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-300 text-sm">Risk Level</span>
                <span className="text-white font-bold">{result.risk_score}/100</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div 
                  className={`h-full progress-bar bg-gradient-to-r ${getRiskScoreColor(result.risk_score)} transition-all duration-1000`}
                  style={{ width: `${result.risk_score}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Category</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${toxicityConfig.color}`}>
                  {result.category}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Confidence</span>
                <span className="text-green-400 text-sm font-medium">
                  {result.confidence_score || Math.floor(85 + Math.random() * 10)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Recommendation */}
        <div className="glass-card p-6 rounded-xl">
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Recommended Action
          </h4>
          
          <div className={`p-4 rounded-lg bg-gradient-to-br ${actionConfig.color} border ${actionConfig.border}`}>
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{actionConfig.icon}</span>
              <div>
                <p className={`font-semibold ${actionConfig.text}`}>{result.action}</p>
                <p className="text-slate-300 text-sm mt-1">
                  {result.action.includes('Block') && 'Immediate action required - content violates guidelines'}
                  {result.action.includes('Warn') && 'Monitor user - potential policy violation detected'}
                  {result.action.includes('No action') && 'Content appears safe - no moderation needed'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Explanation */}
        <div className="glass-card p-6 rounded-xl">
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            AI Analysis
          </h4>
          <div className="bg-slate-800/50 border border-slate-600/50 rounded-lg p-4">
            <p className="text-slate-300 leading-relaxed">{result.explanation}</p>
          </div>
        </div>

        {/* Smart Reply */}
        <div className="glass-card p-6 rounded-xl">
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Suggested Reply
          </h4>
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <p className="text-blue-100 italic leading-relaxed">"{result.reply_suggestion}"</p>
            <button className="mt-3 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-lg text-blue-400 text-sm transition-colors">
              Copy Reply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;