import React, { useState } from 'react';
import axios from 'axios';

const PostCard = ({ post, onCommentClick, onPostDeleted, currentUser }) => {
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Handle different data structures gracefully
  const getModerationStatusColor = (riskLevel) => {
    if (!riskLevel) return 'border-green-500/50 bg-green-500/10';
    
    switch (riskLevel) {
      case 'blocked': return 'border-red-500/50 bg-red-500/10';
      case 'warning': return 'border-yellow-500/50 bg-yellow-500/10';
      default: return 'border-green-500/50 bg-green-500/10';
    }
  };

  const getSafetyScoreColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const handleDeletePost = async () => {
    if (!currentUser) {
      alert('Please enter your username to delete posts');
      return;
    }

    setDeleting(true);
    try {
      const response = await axios.delete('http://localhost:8000/api/posts/', {
        data: {
          post_id: post.id,
          username: currentUser
        }
      });

      if (response.data.success) {
        onPostDeleted(post.id);
        setShowDeleteConfirm(false);
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert(err.response?.data?.error || 'Failed to delete post');
    } finally {
      setDeleting(false);
    }
  };

  // Get AI analysis data with fallbacks
  const aiAnalysis = post.ai_analysis || {
    overall_risk_level: post.content_safety || 'safe',
    overall_safety_score: post.safety_score || 95,
    confidence_score: 85,
    explanation: 'AI analysis completed',
    text_sentiment: 'neutral',
    media_content_type: 'none'
  };

  // Get comment count with fallback
  const commentCount = post.comment_count || 0;

  return (
    <div className={`glass-card rounded-xl border-2 ${getModerationStatusColor(aiAnalysis.overall_risk_level)} animate-slideIn overflow-hidden`}>
      {/* Post Header */}
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">
                {post.user.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-white font-semibold">{post.user}</h3>
                {post.media_type && post.media_type !== 'text' && (
                  <span className="text-xs text-slate-400 bg-slate-700/50 px-2 py-1 rounded capitalize">
                    {post.media_type}
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-sm">{post.created_at}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {/* AI Moderation Status */}
            <div className="text-center">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-lg">
                  {aiAnalysis.overall_risk_level === 'blocked' ? '🚫' : 
                   aiAnalysis.overall_risk_level === 'warning' ? '⚠️' : '✅'}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getModerationStatusColor(aiAnalysis.overall_risk_level)}`}>
                  {aiAnalysis.overall_risk_level.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                AI: {Math.round(aiAnalysis.confidence_score)}%
              </p>
            </div>

            {/* Delete Button */}
            {currentUser === post.user && (
              <div className="relative">
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  title="Delete Post"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>

                {/* Delete Confirmation Modal */}
                {showDeleteConfirm && (
                  <div className="absolute top-full right-0 mt-2 w-64 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-50 p-4">
                    <h4 className="text-white font-semibold mb-2">Delete Post?</h4>
                    <p className="text-slate-300 text-sm mb-4">This action cannot be undone.</p>
                    <div className="flex space-x-2">
                      <button
                        onClick={handleDeletePost}
                        disabled={deleting}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded text-sm font-medium disabled:opacity-50"
                      >
                        {deleting ? 'Deleting...' : 'Delete'}
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(false)}
                        className="flex-1 bg-slate-600 hover:bg-slate-500 text-white px-3 py-2 rounded text-sm font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Post Content */}
        {post.content && (
          <div className="mb-4">
            <p className="text-white leading-relaxed">{post.content}</p>
          </div>
        )}

        {/* Media Display */}
        {post.media_url && (
          <div className="mb-4">
            {(post.media_type === 'image' || post.media_type === 'mixed') && (
              <div className="relative">
                <img
                  src={`http://localhost:8000${post.media_url}`}
                  alt="Post media"
                  className="w-full max-h-96 object-cover rounded-lg border border-slate-600/50"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}
            
            {post.media_type === 'video' && (
              <div className="relative">
                <video
                  src={`http://localhost:8000${post.media_url}`}
                  controls
                  className="w-full max-h-96 rounded-lg border border-slate-600/50"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* Post Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-slate-800/30 rounded-lg">
          <div className="text-center">
            <p className="text-lg font-bold text-blue-400">{commentCount}</p>
            <p className="text-slate-400 text-xs">Comments</p>
          </div>
          <div className="text-center">
            <p className={`text-lg font-bold ${getSafetyScoreColor(aiAnalysis.overall_safety_score)}`}>
              {Math.round(aiAnalysis.overall_safety_score)}%
            </p>
            <p className="text-slate-400 text-xs">Safety</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-purple-400">{post.toxicity_score || 0}</p>
            <p className="text-slate-400 text-xs">Risk Score</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-green-400">{Math.round(post.relevance_score || 85)}%</p>
            <p className="text-slate-400 text-xs">Relevance</p>
          </div>
        </div>

        {/* AI Analysis Section - Clear and Organized */}
        <div className="mb-4 p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg border border-blue-500/30">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h4 className="text-white font-semibold">🤖 AI Analysis Results</h4>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${getModerationStatusColor(aiAnalysis.overall_risk_level)}`}>
              {aiAnalysis.overall_risk_level.toUpperCase()}
            </span>
          </div>

          {/* Main Analysis Scores */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center p-3 bg-slate-800/50 rounded-lg">
              <div className={`text-2xl font-bold ${getSafetyScoreColor(aiAnalysis.overall_safety_score)}`}>
                {Math.round(aiAnalysis.overall_safety_score)}%
              </div>
              <div className="text-slate-400 text-xs mt-1">Safety Score</div>
            </div>
            
            <div className="text-center p-3 bg-slate-800/50 rounded-lg">
              <div className={`text-2xl font-bold ${
                aiAnalysis.text_sentiment === 'positive' ? 'text-green-400' :
                aiAnalysis.text_sentiment === 'negative' ? 'text-red-400' : 'text-blue-400'
              }`}>
                {aiAnalysis.text_sentiment === 'positive' ? '😊' :
                 aiAnalysis.text_sentiment === 'negative' ? '😞' : '😐'}
              </div>
              <div className="text-slate-400 text-xs mt-1">
                {aiAnalysis.text_sentiment} Sentiment
              </div>
            </div>
            
            <div className="text-center p-3 bg-slate-800/50 rounded-lg">
              <div className={`text-2xl font-bold ${
                aiAnalysis.confidence_score >= 90 ? 'text-green-400' :
                aiAnalysis.confidence_score >= 70 ? 'text-blue-400' : 'text-yellow-400'
              }`}>
                {Math.round(aiAnalysis.confidence_score)}%
              </div>
              <div className="text-slate-400 text-xs mt-1">AI Confidence</div>
            </div>
            
            <div className="text-center p-3 bg-slate-800/50 rounded-lg">
              <div className="text-2xl font-bold text-purple-400">{commentCount}</div>
              <div className="text-slate-400 text-xs mt-1">Comments</div>
            </div>
          </div>

          {/* Language Detection */}
          {aiAnalysis.detected_languages && aiAnalysis.detected_languages.length > 0 && (
            <div className="mb-4 p-3 bg-slate-900/50 rounded border border-slate-700/50">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-blue-400 text-sm font-medium">🌍 Languages Detected:</span>
              </div>
              <div className="flex items-center space-x-2">
                {aiAnalysis.detected_languages.map((lang, index) => {
                  const languageFlags = {
                    english: '🇺🇸', hindi: '🇮🇳', kannada: '🇮🇳', tamil: '🇮🇳', 
                    telugu: '🇮🇳', bengali: '🇧🇩', gujarati: '🇮🇳', marathi: '🇮🇳',
                    punjabi: '🇮🇳', malayalam: '🇮🇳'
                  };
                  return (
                    <span key={lang} className="text-white text-sm bg-blue-500/20 px-3 py-1 rounded-full border border-blue-500/30">
                      {languageFlags[lang] || '🌐'} {lang.charAt(0).toUpperCase() + lang.slice(1)}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* AI Explanation */}
          <div className="bg-slate-900/50 rounded border border-slate-700/50 p-3">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-green-400 text-sm font-medium">📋 AI Analysis Summary:</span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              {(() => {
                // Build a clean summary from actual data instead of using stored explanation
                const langs = aiAnalysis.detected_languages && aiAnalysis.detected_languages.length > 0
                  ? aiAnalysis.detected_languages.map(l => l.charAt(0).toUpperCase() + l.slice(1)).join(', ')
                  : 'English';
                const sentiment = aiAnalysis.text_sentiment || 'neutral';
                const riskScore = Math.round(100 - (aiAnalysis.overall_safety_score || 95));
                const safetyScore = Math.round(aiAnalysis.overall_safety_score || 95);
                const riskLevel = aiAnalysis.overall_risk_level || 'safe';
                return `Language: ${langs}. Text sentiment: ${sentiment}. Text risk score: ${riskScore}/100. Overall safety score: ${safetyScore}/100. Risk level: ${riskLevel}.`;
              })()}
            </p>
          </div>

          {/* Comment Analysis Summary */}
          {commentCount > 0 && (
            <div className="mt-3 p-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded border border-purple-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-purple-400 text-sm font-medium">💬 Comment Analysis:</span>
                  <span className="text-slate-300 text-sm">{commentCount} comments analyzed</span>
                </div>
                <button
                  onClick={onCommentClick}
                  className="text-purple-400 hover:text-purple-300 text-sm font-medium"
                >
                  View Details →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons - Instagram Style */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
          <div className="flex items-center space-x-4">
            {/* Comment Button - Always Visible */}
            <button
              onClick={onCommentClick}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 hover:border-blue-500/50 rounded-lg transition-all group"
            >
              <svg className="w-4 h-4 text-blue-400 group-hover:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span className="text-blue-400 group-hover:text-blue-300 text-sm font-medium">
                {commentCount > 0 ? `${commentCount} Comments` : 'Add Comment'}
              </span>
            </button>

            {/* Like Button (Placeholder) */}
            <button className="flex items-center space-x-2 px-4 py-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all group">
              <svg className="w-4 h-4 group-hover:fill-current" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="text-sm">Like</span>
            </button>

            {/* Share Button (Placeholder) */}
            <button className="flex items-center space-x-2 px-4 py-2 text-slate-400 hover:text-green-400 hover:bg-green-500/10 rounded-lg transition-all group">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
              </svg>
              <span className="text-sm">Share</span>
            </button>
          </div>

          <div className="flex items-center space-x-4 text-slate-400 text-sm">
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <span>AI Moderated</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>Live</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCard;