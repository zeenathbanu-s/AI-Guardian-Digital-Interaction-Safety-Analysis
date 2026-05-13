
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// ─── Full-Screen Comment Detail View ────────────────────────────────────────
const CommentDetailScreen = ({ comment, post, onBack }) => {
  const langFlags = {
    english: '🇺🇸', hindi: '🇮🇳', kannada: '🇮🇳', tamil: '🇮🇳',
    telugu: '🇮🇳', bengali: '🇧🇩', gujarati: '🇮🇳', marathi: '🇮🇳',
    punjabi: '🇮🇳', malayalam: '🇮🇳'
  };

  const sentimentColor = {
    positive: { text: 'text-green-400', bg: 'bg-green-500/20', border: 'border-green-500/40', emoji: '😊' },
    negative: { text: 'text-red-400',   bg: 'bg-red-500/20',   border: 'border-red-500/40',   emoji: '😞' },
    neutral:  { text: 'text-blue-400',  bg: 'bg-blue-500/20',  border: 'border-blue-500/40',  emoji: '😐' },
  };
  const sc = sentimentColor[comment.sentiment] || sentimentColor.neutral;

  const riskColor = comment.risk_score >= 70 ? 'text-red-400' :
                    comment.risk_score >= 40 ? 'text-yellow-400' : 'text-green-400';
  const riskBg   = comment.risk_score >= 70 ? 'bg-red-500/20 border-red-500/40' :
                   comment.risk_score >= 40 ? 'bg-yellow-500/20 border-yellow-500/40' : 'bg-green-500/20 border-green-500/40';

  const actionColor = {
    block: { text: 'text-red-400',    bg: 'bg-red-500/20',    border: 'border-red-500/50',    label: '🚫 BLOCKED BY AI',  desc: 'This comment was blocked due to high-risk content.' },
    warn:  { text: 'text-yellow-400', bg: 'bg-yellow-500/20', border: 'border-yellow-500/50', label: '⚠️ FLAGGED BY AI',  desc: 'This comment was flagged for review.' },
    allow: { text: 'text-green-400',  bg: 'bg-green-500/20',  border: 'border-green-500/50',  label: '✅ APPROVED BY AI', desc: 'This comment passed all safety checks.' },
  };
  const ac = actionColor[comment.action] || actionColor.allow;

  const postSentiment = post.ai_analysis?.text_sentiment || 'neutral';
  const sentimentMatch = comment.sentiment === postSentiment || comment.sentiment === 'neutral';

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 overflow-y-auto">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 bg-slate-900 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 px-5 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-semibold text-base transition-all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>← Back to Comments</span>
        </button>
        <div className="text-center">
          <h1 className="text-white font-bold text-xl">🤖 Full AI Analysis</h1>
          <p className="text-slate-400 text-sm">Comment by <span className="text-blue-400 font-semibold">{comment.user}</span></p>
        </div>
        <div className={`px-5 py-2 rounded-lg font-bold text-base border ${ac.bg} ${ac.text} ${ac.border}`}>
          {ac.label}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-6 space-y-5">

        {/* ── SECTION 1: The Comment ── */}
        <div className="bg-slate-800/60 rounded-xl border border-slate-700 p-5">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-base">
              {comment.user.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-white font-bold text-base">{comment.user}</p>
              <p className="text-slate-400 text-sm">{comment.created_at}</p>
            </div>
          </div>

          {comment.action === 'block' ? (
            <div className="relative">
              <p className="blur-sm select-none text-slate-600 text-base leading-relaxed">{comment.text}</p>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-red-500/30 border-2 border-red-500 rounded-xl px-6 py-3">
                  <p className="text-red-400 font-bold text-base text-center">🚫 CONTENT BLOCKED BY AI</p>
                  <p className="text-red-300 text-sm text-center mt-1">This comment violated community guidelines</p>
                </div>
              </div>
            </div>
          ) : (
            <p className={`text-base leading-relaxed font-medium ${comment.action === 'warn' ? 'text-yellow-100' : 'text-white'}`}>
              "{comment.text}"
            </p>
          )}

          {comment.action === 'warn' && (
            <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/40 rounded-lg">
              <p className="text-yellow-400 font-semibold text-sm">⚠️ This comment has been flagged for review by AI moderation.</p>
            </div>
          )}
        </div>

        {/* ── SECTION 2: AI Decision ── */}
        <div className={`rounded-xl border-2 p-4 ${ac.bg} ${ac.border}`}>
          <div className="flex items-center space-x-3">
            <div>
              <h2 className={`text-base font-bold ${ac.text}`}>🤖 AI MODERATION DECISION — {ac.label}</h2>
              <p className="text-slate-300 text-sm mt-1">{ac.desc}</p>
            </div>
          </div>
        </div>

        {/* ── SECTION 3: Score Cards ── */}
        <div>
          <h2 className="text-white font-bold text-base mb-3">📊 AI ANALYSIS SCORES</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

            {/* Sentiment */}
            <div className={`rounded-xl border-2 p-4 text-center ${sc.bg} ${sc.border}`}>
              <div className="text-2xl mb-1">{sc.emoji}</div>
              <div className={`text-base font-black ${sc.text} uppercase`}>{comment.sentiment}</div>
              <div className="text-slate-400 text-xs font-semibold mt-1">SENTIMENT</div>
            </div>

            {/* Risk Score */}
            <div className={`rounded-xl border-2 p-4 text-center ${riskBg}`}>
              <div className={`text-2xl font-black ${riskColor}`}>{comment.risk_score}</div>
              <div className="text-slate-300 text-xs font-semibold mt-1">RISK SCORE</div>
              <div className="text-slate-400 text-xs">out of 100</div>
            </div>

            {/* AI Confidence */}
            <div className="rounded-xl border-2 border-blue-500/40 bg-blue-500/20 p-4 text-center">
              <div className="text-2xl font-black text-blue-400">{comment.confidence_score || 85}%</div>
              <div className="text-slate-300 text-xs font-semibold mt-1">AI CONFIDENCE</div>
              <div className="text-slate-400 text-xs">accuracy level</div>
            </div>

            {/* Safety */}
            <div className={`rounded-xl border-2 p-4 text-center ${
              comment.toxicity === 'safe' ? 'bg-green-500/20 border-green-500/40' :
              comment.toxicity === 'low'  ? 'bg-yellow-500/20 border-yellow-500/40' :
                                            'bg-red-500/20 border-red-500/40'
            }`}>
              <div className="text-2xl mb-1">
                {comment.toxicity === 'safe' ? '✅' : comment.toxicity === 'low' ? '⚠️' : '🚫'}
              </div>
              <div className={`text-base font-black uppercase ${
                comment.toxicity === 'safe' ? 'text-green-400' :
                comment.toxicity === 'low'  ? 'text-yellow-400' : 'text-red-400'
              }`}>{comment.toxicity}</div>
              <div className="text-slate-400 text-xs font-semibold mt-1">SAFETY LEVEL</div>
            </div>
          </div>
        </div>

        {/* ── SECTION 4: Language Detection ── */}
        {comment.multilingual_info?.detected_languages?.length > 0 && (
          <div className="bg-slate-800/60 rounded-xl border border-purple-500/40 p-4">
            <h2 className="text-purple-400 font-bold text-base mb-3">🌍 LANGUAGE DETECTION</h2>
            <div className="flex flex-wrap gap-2">
              {comment.multilingual_info.detected_languages.map(lang => (
                <div key={lang} className="flex items-center space-x-2 px-3 py-2 bg-purple-500/20 border border-purple-500/40 rounded-lg">
                  <span className="text-lg">{langFlags[lang] || '🌐'}</span>
                  <span className="text-white font-semibold text-sm capitalize">{lang}</span>
                </div>
              ))}
              {comment.multilingual_info.is_multilingual && (
                <div className="flex items-center space-x-2 px-3 py-2 bg-cyan-500/20 border border-cyan-500/40 rounded-lg">
                  <span className="text-lg">🌐</span>
                  <span className="text-cyan-400 font-semibold text-sm">MULTILINGUAL</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── SECTION 5: Post vs Comment Sentiment Match ── */}
        <div className="bg-slate-800/60 rounded-xl border border-slate-700 p-4">
          <h2 className="text-white font-bold text-base mb-4">🔗 POST vs COMMENT SENTIMENT MATCH</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="text-center p-4 bg-slate-900/60 rounded-xl border border-slate-600">
              <p className="text-slate-400 text-xs font-semibold mb-1">POST SENTIMENT</p>
              <p className="text-lg font-black text-blue-400 uppercase">{postSentiment}</p>
              <p className="text-2xl mt-1">
                {postSentiment === 'positive' ? '😊' : postSentiment === 'negative' ? '😞' : '😐'}
              </p>
            </div>
            <div className="text-center">
              <div className={`inline-block px-5 py-3 rounded-xl border-2 font-black text-sm ${
                sentimentMatch
                  ? 'bg-green-500/20 border-green-500 text-green-400'
                  : 'bg-orange-500/20 border-orange-500 text-orange-400'
              }`}>
                {sentimentMatch ? '✅ MATCHING' : '⚠️ DIFFERENT'}
              </div>
              <p className="text-slate-400 text-xs mt-2">
                {sentimentMatch ? 'Comment tone matches the post' : 'Comment tone differs from post'}
              </p>
            </div>
            <div className="text-center p-4 bg-slate-900/60 rounded-xl border border-slate-600">
              <p className="text-slate-400 text-xs font-semibold mb-1">COMMENT SENTIMENT</p>
              <p className={`text-lg font-black uppercase ${sc.text}`}>{comment.sentiment}</p>
              <p className="text-2xl mt-1">{sc.emoji}</p>
            </div>
          </div>
        </div>

        {/* ── SECTION 6: AI Explanation ── */}
        {comment.ai_explanation && (
          <div className="bg-slate-800/60 rounded-xl border border-blue-500/40 p-4">
            <h2 className="text-blue-400 font-bold text-base mb-3">📋 DETAILED AI EXPLANATION</h2>
            <p className="text-slate-200 text-sm leading-relaxed">{comment.ai_explanation}</p>
          </div>
        )}

        {/* ── SECTION 7: AI Suggested Reply ── */}
        <div className="bg-gradient-to-r from-green-500/10 to-blue-500/10 rounded-xl border border-green-500/40 p-4">
          <h2 className="text-green-400 font-bold text-base mb-2">💬 AI SUGGESTED REPLY</h2>
          {comment.reply_suggestion ? (
            <>
              <p className="text-green-100 text-sm leading-relaxed italic mb-3">"{comment.reply_suggestion}"</p>
              <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50">
                <p className="text-slate-400 text-xs font-semibold mb-1">ℹ️ WHAT THIS MEANS:</p>
                {comment.action === 'block' && (
                  <p className="text-slate-300 text-xs leading-relaxed">
                    This comment was <span className="text-red-400 font-bold">BLOCKED</span> because it contains high-risk content (risk score: {comment.risk_score}/100).
                    The AI suggests this reply to inform the user about community guidelines.
                  </p>
                )}
                {comment.action === 'warn' && (
                  <p className="text-slate-300 text-xs leading-relaxed">
                    This comment was <span className="text-yellow-400 font-bold">FLAGGED</span> because it contains potentially harmful content (risk score: {comment.risk_score}/100).
                    The AI suggests this reply to encourage more constructive communication.
                  </p>
                )}
                {comment.action === 'allow' && (
                  <p className="text-slate-300 text-xs leading-relaxed">
                    This comment was <span className="text-green-400 font-bold">APPROVED</span> (risk score: {comment.risk_score}/100).
                    The AI suggests this reply to engage positively with the commenter.
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="text-slate-400 text-sm">No reply suggestion available for this comment.</p>
          )}
        </div>

        {/* ── SECTION 8: Relevance ── */}
        <div className="bg-slate-800/60 rounded-xl border border-slate-700 p-4">
          <h2 className="text-white font-bold text-base mb-3">🎯 RELEVANCE TO POST</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-slate-900/60 rounded-xl">
              <div className={`text-2xl font-black ${
                (comment.relevance_score || 75) >= 70 ? 'text-green-400' :
                (comment.relevance_score || 75) >= 40 ? 'text-yellow-400' : 'text-red-400'
              }`}>{comment.relevance_score || 75}</div>
              <div className="text-slate-300 text-base font-semibold mt-2">RELEVANCE SCORE</div>
              <div className="text-slate-400 text-sm">out of 100</div>
            </div>
            <div className="text-center p-4 bg-slate-900/60 rounded-xl">
              <div className="text-base font-black text-purple-400 capitalize">{comment.category || 'general'}</div>
              <div className="text-slate-400 text-xs font-semibold mt-1">CATEGORY</div>
            </div>
          </div>
        </div>

        {/* Back Button Bottom */}
        <div className="flex justify-center pb-6">
          <button
            onClick={onBack}
            className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl font-bold text-sm transition-all"
          >
            ← Back to All Comments
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Comment Modal (Full Screen) ───────────────────────────────────────
const CommentModal = ({ post, onClose, onCommentAdded, currentUser }) => {
  const [comments, setComments]               = useState([]);
  const [newComment, setNewComment]           = useState('');
  const [username, setUsername]               = useState(currentUser || '');
  const [loading, setLoading]                 = useState(false);
  const [submitting, setSubmitting]           = useState(false);
  const [error, setError]                     = useState('');
  const [successMessage, setSuccessMessage]   = useState('');
  const [showBlocked, setShowBlocked]         = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('auto');
  const [detectedLanguages, setDetectedLanguages] = useState([]);
  const [selectedComment, setSelectedComment] = useState(null); // full-screen detail

  const supportedLanguages = [
    { code: 'auto',      name: 'Auto-detect',          flag: '🌐' },
    { code: 'english',   name: 'English',               flag: '🇺🇸' },
    { code: 'hindi',     name: 'हिंदी (Hindi)',          flag: '🇮🇳' },
    { code: 'kannada',   name: 'ಕನ್ನಡ (Kannada)',        flag: '🇮🇳' },
    { code: 'tamil',     name: 'தமிழ் (Tamil)',          flag: '🇮🇳' },
    { code: 'telugu',    name: 'తెలుగు (Telugu)',        flag: '🇮🇳' },
    { code: 'bengali',   name: 'বাংলা (Bengali)',        flag: '🇧🇩' },
    { code: 'gujarati',  name: 'ગુજરાતી (Gujarati)',     flag: '🇮🇳' },
    { code: 'marathi',   name: 'मराठी (Marathi)',        flag: '🇮🇳' },
    { code: 'punjabi',   name: 'ਪੰਜਾਬੀ (Punjabi)',       flag: '🇮🇳' },
    { code: 'malayalam', name: 'മലയാളം (Malayalam)',     flag: '🇮🇳' },
  ];

  useEffect(() => { fetchComments(); }, [post.id, showBlocked]); // eslint-disable-line
  useEffect(() => { if (currentUser) setUsername(currentUser); }, [currentUser]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:8000/api/comments/${post.id}/?show_blocked=${showBlocked}`);
      setComments(res.data.comments);
    } catch (err) {
      setError('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const detectLanguagesInText = (text) => {
    if (!text.trim()) { setDetectedLanguages([]); return; }
    const patterns = {
      hindi: /[\u0900-\u097F]+/, kannada: /[\u0C80-\u0CFF]+/,
      tamil: /[\u0B80-\u0BFF]+/, telugu: /[\u0C00-\u0C7F]+/,
      bengali: /[\u0980-\u09FF]+/, gujarati: /[\u0A80-\u0AFF]+/,
      punjabi: /[\u0A00-\u0A7F]+/, malayalam: /[\u0D00-\u0D7F]+/,
      english: /[a-zA-Z]+/,
    };
    const detected = Object.entries(patterns).filter(([, p]) => p.test(text)).map(([l]) => l);
    setDetectedLanguages(detected.length ? detected : ['english']);
  };

  const handleCommentChange = (e) => {
    setNewComment(e.target.value);
    detectLanguagesInText(e.target.value);
  };

  const handleDeleteComment = async (commentId, commentUser) => {
    try {
      const res = await axios.delete(`http://localhost:8000/api/comments/${post.id}/`, {
        data: { comment_id: commentId, username: commentUser }
      });
      if (res.data.success) {
        setComments(comments.filter(c => c.id !== commentId));
        onCommentAdded({ post_id: post.id, deleted: true });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete comment');
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !username.trim()) { setError('Username and comment are required'); return; }
    setSubmitting(true); setError(''); setSuccessMessage('');
    try {
      const res = await axios.post('http://localhost:8000/api/comments/create/', {
        post_id: post.id, text: newComment.trim(),
        username: username.trim(), preferred_language: selectedLanguage,
      });
      const data = res.data;
      if (data.success) {
        const enhanced = {
          ...data,
          multilingual_info: data.multilingual_info || {
            detected_languages: ['english'], language_breakdown: {},
            preferred_language: selectedLanguage, is_multilingual: false,
          },
        };
        setComments([enhanced, ...comments]);
        onCommentAdded(enhanced);
        setNewComment(''); setDetectedLanguages([]);
        const msg = data.action === 'block' ? '⚠️ Comment posted but hidden (policy violation).'
                  : data.action === 'warn'  ? '✅ Comment posted — flagged for review.'
                  : '✅ Comment posted! AI found no issues.';
        setSuccessMessage(msg);
        setTimeout(() => setSuccessMessage(''), 5000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusStyle = (action) => {
    if (action === 'block') return 'border-red-500/50 bg-red-500/5';
    if (action === 'warn')  return 'border-yellow-500/50 bg-yellow-500/5';
    return 'border-green-500/30 bg-green-500/5';
  };

  // ── If a comment is selected, show full-screen detail ──
  if (selectedComment) {
    return (
      <CommentDetailScreen
        comment={selectedComment}
        post={post}
        onBack={() => setSelectedComment(null)}
      />
    );
  }

  // ── Average stats ──
  const avgRisk       = comments.length ? Math.round(comments.reduce((s, c) => s + (c.risk_score || 0), 0) / comments.length) : 0;
  const avgConf       = comments.length ? Math.round(comments.reduce((s, c) => s + (c.confidence_score || 85), 0) / comments.length) : 0;
  const postSentiment = post.ai_analysis?.text_sentiment || 'neutral';
  const matchRate     = comments.length ? Math.round(comments.filter(c => c.sentiment === postSentiment || c.sentiment === 'neutral').length / comments.length * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 overflow-y-auto">

      {/* ── Sticky Header ── */}
      <div className="sticky top-0 z-10 bg-slate-900 border-b border-slate-700 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-white font-black text-2xl">💬 Comments & AI Analysis</h1>
            <p className="text-slate-400 text-base mt-1">
              Post by <span className="text-blue-400 font-semibold">{post.user}</span>
              {comments.length > 0 && <span className="ml-3 text-slate-500">• {comments.length} comments</span>}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 text-slate-300 text-base cursor-pointer">
              <input type="checkbox" checked={showBlocked} onChange={e => setShowBlocked(e.target.checked)} className="w-4 h-4 rounded" />
              <span>Show blocked</span>
            </label>
            <button onClick={onClose} className="p-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl transition-all font-bold text-lg">
              ✕ Close
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* ── POST CONTENT + AI ANALYSIS ── */}
        <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500/20 to-blue-500/20 px-6 py-4 border-b border-slate-700">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">📝</span>
              <div>
                <h2 className="text-white font-black text-lg">ORIGINAL POST</h2>
                <span className="px-3 py-1 bg-green-500/20 text-green-400 border border-green-500/30 rounded-full text-xs font-bold">✅ AI ANALYZED</span>
              </div>
            </div>
          </div>
          <div className="px-6 py-5">
            <p className="text-white text-base leading-relaxed mb-5">{post.content}</p>

            {/* Post AI scores - medium size */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div className="text-center p-3 bg-slate-900/60 rounded-xl border border-green-500/30">
                <div className="text-2xl font-black text-green-400">{Math.round(post.ai_analysis?.overall_safety_score || 95)}%</div>
                <div className="text-green-300 text-xs font-bold mt-1">POST SAFETY</div>
              </div>
              <div className="text-center p-3 bg-slate-900/60 rounded-xl border border-blue-500/30">
                <div className="text-2xl">
                  {postSentiment === 'positive' ? '😊' : postSentiment === 'negative' ? '😞' : '😐'}
                </div>
                <div className="text-blue-300 text-xs font-bold mt-1">POST SENTIMENT</div>
                <div className="text-blue-200 text-xs uppercase font-bold">{postSentiment}</div>
              </div>
              <div className="text-center p-3 bg-slate-900/60 rounded-xl border border-purple-500/30">
                <div className="text-2xl font-black text-purple-400">{Math.round(post.ai_analysis?.confidence_score || 85)}%</div>
                <div className="text-purple-300 text-xs font-bold mt-1">AI CONFIDENCE</div>
              </div>
              <div className="text-center p-3 bg-slate-900/60 rounded-xl border border-orange-500/30">
                <div className="text-2xl font-black text-orange-400">{comments.length}</div>
                <div className="text-orange-300 text-xs font-bold mt-1">TOTAL COMMENTS</div>
              </div>
            </div>

            {/* Post AI Analysis Details Summary */}
            <div className="bg-slate-900/60 rounded-xl border border-green-500/20 p-4">
              <p className="text-green-400 text-xs font-bold mb-2">🔍 WHAT AI FOUND IN THIS POST:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400 font-medium">Language:</span>
                  <span className="text-blue-400 font-bold">
                    {post.ai_analysis?.detected_languages?.length > 0
                      ? post.ai_analysis.detected_languages.map(l => l.charAt(0).toUpperCase() + l.slice(1)).join(', ')
                      : post.content
                        ? (/[\u0900-\u097F]/.test(post.content) ? 'Hindi' :
                           /[\u0C80-\u0CFF]/.test(post.content) ? 'Kannada' :
                           /[\u0B80-\u0BFF]/.test(post.content) ? 'Tamil' :
                           /[\u0C00-\u0C7F]/.test(post.content) ? 'Telugu' :
                           /[\u0980-\u09FF]/.test(post.content) ? 'Bengali' :
                           /[\u0A80-\u0AFF]/.test(post.content) ? 'Gujarati' :
                           /[\u0A00-\u0A7F]/.test(post.content) ? 'Punjabi' :
                           /[\u0D00-\u0D7F]/.test(post.content) ? 'Malayalam' : 'English')
                        : 'English'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400 font-medium">Sentiment:</span>
                  <span className={`font-bold ${postSentiment === 'positive' ? 'text-green-400' : postSentiment === 'negative' ? 'text-red-400' : 'text-blue-400'}`}>
                    {postSentiment.charAt(0).toUpperCase() + postSentiment.slice(1)}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400 font-medium">Risk Score:</span>
                  <span className="text-green-400 font-bold">
                    {Math.round(100 - (post.ai_analysis?.overall_safety_score || 95))}/100
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400 font-medium">Safety Score:</span>
                  <span className="text-green-400 font-bold">
                    {Math.round(post.ai_analysis?.overall_safety_score || 95)}/100
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400 font-medium">Risk Level:</span>
                  <span className={`font-bold ${
                    post.ai_analysis?.overall_risk_level === 'blocked' ? 'text-red-400' :
                    post.ai_analysis?.overall_risk_level === 'warning' ? 'text-yellow-400' : 'text-green-400'
                  }`}>
                    {(post.ai_analysis?.overall_risk_level || 'safe').toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400 font-medium">Media Type:</span>
                  <span className="text-slate-300 font-bold capitalize">
                    {post.media_type || 'Text Only'}
                  </span>
                </div>
              </div>
              {post.ai_analysis?.explanation && (
                <div className="mt-3 pt-3 border-t border-slate-700/50">
                  <p className="text-slate-400 text-xs font-medium mb-1">AI Summary:</p>
                  <p className="text-slate-200 text-sm leading-relaxed">{post.ai_analysis.explanation}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── COMMENTS SUMMARY DASHBOARD ── */}
        {comments.length > 0 && (
          <div className="bg-slate-800/50 rounded-2xl border border-purple-500/40 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-6 py-4 border-b border-slate-700">
              <div className="flex items-center space-x-3">
                <span className="text-xl">📊</span>
                <h2 className="text-purple-400 font-bold text-base">COMMENTS AI ANALYSIS SUMMARY</h2>
              </div>
            </div>
            <div className="px-6 py-5">
              {/* Count cards - medium size */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="text-center p-3 bg-slate-900/60 rounded-xl border border-green-500/30">
                  <div className="text-xl font-black text-green-400">{comments.filter(c => c.action === 'allow').length}</div>
                  <div className="text-green-300 text-xs font-bold mt-1">✅ AI APPROVED</div>
                </div>
                <div className="text-center p-3 bg-slate-900/60 rounded-xl border border-yellow-500/30">
                  <div className="text-xl font-black text-yellow-400">{comments.filter(c => c.action === 'warn').length}</div>
                  <div className="text-yellow-300 text-xs font-bold mt-1">⚠️ AI FLAGGED</div>
                </div>
                <div className="text-center p-3 bg-slate-900/60 rounded-xl border border-red-500/30">
                  <div className="text-xl font-black text-red-400">{comments.filter(c => c.action === 'block').length}</div>
                  <div className="text-red-300 text-xs font-bold mt-1">🚫 AI BLOCKED</div>
                </div>
                <div className="text-center p-3 bg-slate-900/60 rounded-xl border border-blue-500/30">
                  <div className="text-xl font-black text-blue-400">{matchRate}%</div>
                  <div className="text-blue-300 text-xs font-bold mt-1">🔗 SENTIMENT MATCH</div>
                </div>
              </div>

              {/* Average stats row - compact */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-600 flex justify-between items-center">
                  <span className="text-slate-400 text-sm font-medium">Avg Risk</span>
                  <span className={`text-base font-black ${avgRisk >= 70 ? 'text-red-400' : avgRisk >= 40 ? 'text-yellow-400' : 'text-green-400'}`}>{avgRisk}/100</span>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-600 flex justify-between items-center">
                  <span className="text-slate-400 text-sm font-medium">Avg Confidence</span>
                  <span className="text-base font-black text-blue-400">{avgConf}%</span>
                </div>
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-600 flex justify-between items-center">
                  <span className="text-slate-400 text-sm font-medium">Sentiment Match</span>
                  <span className={`text-base font-black ${matchRate >= 70 ? 'text-green-400' : 'text-orange-400'}`}>{matchRate}%</span>
                </div>
              </div>

              {/* Sentiment distribution - compact text */}
              <div className="bg-slate-900/60 rounded-xl border border-slate-600 p-3">
                <p className="text-slate-400 text-xs font-bold mb-2">💭 COMMENT SENTIMENT DISTRIBUTION</p>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2">
                    <span className="text-green-400 text-sm">😊</span>
                    <span className="text-slate-300 text-sm font-semibold">Positive: <span className="text-green-400 font-black">{comments.filter(c => c.sentiment === 'positive').length}</span></span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-blue-400 text-sm">😐</span>
                    <span className="text-slate-300 text-sm font-semibold">Neutral: <span className="text-blue-400 font-black">{comments.filter(c => c.sentiment === 'neutral').length}</span></span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-red-400 text-sm">😞</span>
                    <span className="text-slate-300 text-sm font-semibold">Negative: <span className="text-red-400 font-black">{comments.filter(c => c.sentiment === 'negative').length}</span></span>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-700/50 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Post sentiment: <span className="text-white font-bold">{postSentiment}</span></span>
                  <span className={`font-bold ${matchRate >= 70 ? 'text-green-400' : 'text-orange-400'}`}>
                    {matchRate}% of comments match post sentiment
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ADD COMMENT FORM ── */}
        <div className="bg-slate-800/50 rounded-2xl border border-blue-500/30 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 px-8 py-5 border-b border-slate-700">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">✍️</span>
              <h2 className="text-blue-400 font-black text-xl">ADD YOUR COMMENT</h2>
              <span className="text-slate-400 text-base">— AI will analyze it instantly</span>
            </div>
          </div>
          <div className="px-8 py-6">
            <form onSubmit={handleSubmitComment} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-slate-300 text-base font-semibold mb-2">👤 Username</label>
                  <input
                    type="text" value={username} onChange={e => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    className="w-full px-5 py-4 bg-slate-900/60 border border-slate-600 rounded-xl text-white text-lg placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={submitting}
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-base font-semibold mb-2">🌍 Language</label>
                  <select
                    value={selectedLanguage} onChange={e => { setSelectedLanguage(e.target.value); setNewComment(''); setDetectedLanguages([]); }}
                    className="w-full px-5 py-4 bg-slate-900/60 border border-slate-600 rounded-xl text-white text-lg focus:ring-2 focus:ring-blue-500"
                    disabled={submitting}
                  >
                    {supportedLanguages.map(l => (
                      <option key={l.code} value={l.code}>{l.flag} {l.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Language instruction banner — shown when non-English selected */}
              {selectedLanguage !== 'auto' && selectedLanguage !== 'english' && (
                <div className="flex items-center space-x-3 p-4 bg-purple-500/10 border border-purple-500/40 rounded-xl">
                  <span className="text-2xl">{supportedLanguages.find(l => l.code === selectedLanguage)?.flag}</span>
                  <div>
                    <p className="text-purple-300 font-bold text-base">
                      {supportedLanguages.find(l => l.code === selectedLanguage)?.name} selected
                    </p>
                    <p className="text-purple-400 text-sm">
                      Please write your comment in <strong>{supportedLanguages.find(l => l.code === selectedLanguage)?.name.split(' ')[0]}</strong>.
                      AI will analyze it in that language.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-300 text-base font-semibold mb-2">
                  💬 Your Comment
                  {selectedLanguage !== 'auto' && selectedLanguage !== 'english' && (
                    <span className="ml-2 text-purple-400 text-sm font-normal">
                      (write in {supportedLanguages.find(l => l.code === selectedLanguage)?.name.split(' ')[0]})
                    </span>
                  )}
                </label>
                <textarea
                  value={newComment} onChange={handleCommentChange}
                  placeholder={
                    selectedLanguage === 'hindi'     ? 'यहाँ अपनी टिप्पणी हिंदी में लिखें...' :
                    selectedLanguage === 'kannada'   ? 'ಇಲ್ಲಿ ನಿಮ್ಮ ಕಾಮೆಂಟ್ ಕನ್ನಡದಲ್ಲಿ ಬರೆಯಿರಿ...' :
                    selectedLanguage === 'tamil'     ? 'இங்கே உங்கள் கருத்தை தமிழில் எழுதுங்கள்...' :
                    selectedLanguage === 'telugu'    ? 'ఇక్కడ మీ వ్యాఖ్యను తెలుగులో రాయండి...' :
                    selectedLanguage === 'bengali'   ? 'এখানে আপনার মন্তব্য বাংলায় লিখুন...' :
                    selectedLanguage === 'gujarati'  ? 'અહીં તમારી ટિપ્પણી ગુજરાતીમાં લખો...' :
                    selectedLanguage === 'marathi'   ? 'येथे आपली टिप्पणी मराठीत लिहा...' :
                    selectedLanguage === 'punjabi'   ? 'ਇੱਥੇ ਆਪਣੀ ਟਿੱਪਣੀ ਪੰਜਾਬੀ ਵਿੱਚ ਲਿਖੋ...' :
                    selectedLanguage === 'malayalam' ? 'ഇവിടെ നിങ്ങളുടെ അഭിപ്രായം മലയാളത്തിൽ എഴുതുക...' :
                    'Write your comment in any language... AI will analyze it for safety, sentiment, and relevance.'
                  }
                  className={`w-full px-5 py-4 bg-slate-900/60 border rounded-xl text-white text-lg placeholder-slate-500 focus:ring-2 focus:ring-blue-500 resize-none ${
                    selectedLanguage !== 'auto' && selectedLanguage !== 'english'
                      ? 'border-purple-500/50 focus:ring-purple-500'
                      : 'border-slate-600'
                  }`}
                  rows="4" disabled={submitting}
                  lang={selectedLanguage !== 'auto' ? selectedLanguage : undefined}
                  dir="auto"
                />

                {/* Language detection feedback */}
                <div className="flex items-center justify-between mt-3">
                  {detectedLanguages.length > 0 ? (
                    <div className="flex items-center space-x-2">
                      <span className="text-green-400 text-sm font-bold">✅ AI Detected:</span>
                      {detectedLanguages.map(lang => {
                        const langInfo = supportedLanguages.find(l => l.code === lang);
                        const isExpected = selectedLanguage === 'auto' || selectedLanguage === lang;
                        return (
                          <span key={lang} className={`px-3 py-1 rounded-lg text-sm font-bold border ${
                            isExpected
                              ? 'bg-green-500/20 border-green-500/40 text-green-300'
                              : 'bg-orange-500/20 border-orange-500/40 text-orange-300'
                          }`}>
                            {langInfo?.flag} {langInfo?.name?.split(' ')[0] || lang}
                            {!isExpected && ' ⚠️'}
                          </span>
                        );
                      })}
                      {/* Warn if detected language doesn't match selected */}
                      {selectedLanguage !== 'auto' && detectedLanguages.length > 0 && !detectedLanguages.includes(selectedLanguage) && (
                        <span className="text-orange-400 text-sm font-semibold">
                          — You selected {supportedLanguages.find(l => l.code === selectedLanguage)?.name.split(' ')[0]} but typed in {detectedLanguages[0]}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-500 text-sm">Start typing to detect language...</span>
                  )}
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/40 rounded-xl">
                  <p className="text-red-400 text-base font-semibold">{error}</p>
                </div>
              )}
              {successMessage && (
                <div className="p-4 bg-green-500/10 border border-green-500/40 rounded-xl">
                  <p className="text-green-400 text-base font-semibold">{successMessage}</p>
                </div>
              )}

              <div className="flex justify-between items-center">
                <p className="text-slate-400 text-base">🤖 AI analyzes every comment for safety & relevance</p>
                <button
                  type="submit"
                  disabled={submitting || !newComment.trim() || !username.trim()}
                  className="px-10 py-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl font-black text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3 transition-all"
                >
                  {submitting ? (
                    <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>AI Analyzing...</span></>
                  ) : (
                    <span>🚀 Post Comment</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* ── COMMENTS LIST ── */}
        <div>
          <h2 className="text-white font-black text-2xl mb-5">
            💬 ALL COMMENTS {comments.length > 0 && <span className="text-slate-400 font-normal text-lg">({comments.length})</span>}
          </h2>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="ml-4 text-slate-400 text-xl">Loading comments...</span>
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-20 bg-slate-800/30 rounded-2xl border border-slate-700">
              <div className="text-6xl mb-4">💬</div>
              <h3 className="text-white font-bold text-2xl mb-2">No comments yet</h3>
              <p className="text-slate-400 text-lg">Be the first to comment!</p>
            </div>
          ) : (
            <div className="space-y-5">
              {comments.map(comment => {
                const sc2 = {
                  positive: { text: 'text-green-400', emoji: '😊' },
                  negative: { text: 'text-red-400',   emoji: '😞' },
                  neutral:  { text: 'text-blue-400',  emoji: '😐' },
                }[comment.sentiment] || { text: 'text-blue-400', emoji: '😐' };

                return (
                  <div key={comment.id} className={`rounded-2xl border-2 ${getStatusStyle(comment.action)} overflow-hidden`}>
                    {/* Comment Header */}
                    <div className="px-7 py-5 border-b border-slate-700/50 flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-black text-xl">
                          {comment.user.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-bold text-lg">{comment.user}</p>
                          <p className="text-slate-400 text-sm">{comment.created_at}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {/* AI Status Badge */}
                        {comment.action === 'block' && <span className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/40 rounded-lg font-bold text-base">🚫 AI BLOCKED</span>}
                        {comment.action === 'warn'  && <span className="px-4 py-2 bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 rounded-lg font-bold text-base">⚠️ AI FLAGGED</span>}
                        {comment.action === 'allow' && <span className="px-4 py-2 bg-green-500/20 text-green-400 border border-green-500/40 rounded-lg font-bold text-base">✅ AI APPROVED</span>}

                        {/* Delete */}
                        {username === comment.user && (
                          <button onClick={() => handleDeleteComment(comment.id, comment.user)}
                            className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all" title="Delete">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Comment Body */}
                    <div className="px-7 py-5">
                      {/* Comment Text */}
                      <div className="mb-5">
                        {comment.action === 'block' ? (
                          <div className="relative">
                            <p className="blur-sm select-none text-slate-600 text-lg">{comment.text}</p>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="bg-red-500/20 border border-red-500 rounded-lg px-4 py-2 text-red-400 font-bold text-base">🚫 CONTENT BLOCKED</span>
                            </div>
                          </div>
                        ) : (
                          <p className={`text-lg leading-relaxed ${comment.action === 'warn' ? 'text-yellow-100' : 'text-white'}`}>
                            {comment.text}
                          </p>
                        )}
                      </div>

                      {/* Quick AI Score Row */}
                      <div className="flex flex-wrap items-center gap-3 mb-5">
                        <span className={`px-4 py-2 rounded-lg font-bold text-base ${sc2.text} bg-slate-900/60 border border-slate-600`}>
                          {sc2.emoji} {comment.sentiment.toUpperCase()}
                        </span>
                        <span className={`px-4 py-2 rounded-lg font-bold text-base bg-slate-900/60 border border-slate-600 ${
                          comment.risk_score >= 70 ? 'text-red-400' : comment.risk_score >= 40 ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                          ⚡ Risk: {comment.risk_score}/100
                        </span>
                        <span className="px-4 py-2 rounded-lg font-bold text-base text-blue-400 bg-slate-900/60 border border-slate-600">
                          🤖 AI: {comment.confidence_score || 85}%
                        </span>
                        <span className={`px-4 py-2 rounded-lg font-bold text-base bg-slate-900/60 border border-slate-600 ${
                          comment.toxicity === 'safe' ? 'text-green-400' : comment.toxicity === 'low' ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          🛡️ {comment.toxicity.toUpperCase()}
                        </span>
                        {/* Sentiment match */}
                        <span className={`px-4 py-2 rounded-lg font-bold text-base bg-slate-900/60 border border-slate-600 ${
                          (comment.sentiment === postSentiment || comment.sentiment === 'neutral') ? 'text-green-400' : 'text-orange-400'
                        }`}>
                          {(comment.sentiment === postSentiment || comment.sentiment === 'neutral') ? '🔗 MATCHES POST' : '⚠️ DIFFERS FROM POST'}
                        </span>
                      </div>

                      {/* VIEW FULL ANALYSIS BUTTON */}
                      <button
                        onClick={() => setSelectedComment(comment)}
                        className="w-full py-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 hover:from-blue-500/40 hover:to-purple-500/40 border-2 border-blue-500/50 hover:border-blue-400 text-blue-400 hover:text-blue-300 rounded-xl font-black text-lg transition-all flex items-center justify-center space-x-3"
                      >
                        <span>🔍 VIEW FULL AI ANALYSIS IN FULL SCREEN</span>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom padding */}
        <div className="h-8"></div>
      </div>
    </div>
  );
};

export default CommentModal;
