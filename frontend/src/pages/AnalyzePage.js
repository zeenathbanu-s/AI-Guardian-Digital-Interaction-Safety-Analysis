import React, { useState } from 'react';
import axios from 'axios';
import AnalysisResult from '../components/AnalysisResult';

const AnalyzePage = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError('Please enter some text to analyze');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:8000/api/analyze-comment/', {
        text: text.trim()
      });
      
      setResult(response.data);
    } catch (err) {
      setError('Failed to analyze comment. Please try again.');
      console.error('Analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleAnalyze();
    }
  };

  const exampleComments = [
    {
      text: "You are stupid and worthless!",
      type: "High Risk",
      color: "from-red-500 to-red-600"
    },
    {
      text: "Great job on this project!",
      type: "Safe",
      color: "from-green-500 to-green-600"
    },
    {
      text: "I hate this product, it's terrible",
      type: "Medium Risk",
      color: "from-orange-500 to-orange-600"
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-2">AI Comment Analyzer</h1>
        <p className="text-slate-400">Advanced sentiment and toxicity detection powered by AI</p>
      </div>

      {/* Main Input Section */}
      <div className="glass-card p-8 rounded-2xl">
        <div className="space-y-6">
          <div className="relative">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter a comment to analyze for sentiment, toxicity, and safety risks..."
              className="w-full h-40 px-6 py-4 bg-slate-800/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200"
              disabled={loading}
            />
            <div className="absolute bottom-4 right-4 flex items-center space-x-4">
              <span className="text-sm text-slate-400">
                {text.length} characters
              </span>
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <kbd className="px-2 py-1 bg-slate-700 rounded">Ctrl</kbd>
                <span>+</span>
                <kbd className="px-2 py-1 bg-slate-700 rounded">Enter</kbd>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 animate-fadeIn">
              <div className="flex items-center space-x-2">
                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={loading || !text.trim()}
            className="w-full btn-primary py-4 px-6 rounded-xl font-semibold text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed animate-pulse-hover"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-3">
                <div className="spinner"></div>
                <span>Analyzing with AI...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span>Analyze Comment</span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="animate-fadeIn">
          <AnalysisResult result={result} />
        </div>
      )}

      {/* Example Comments */}
      <div className="glass-card p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Try These Examples
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {exampleComments.map((example, index) => (
            <button
              key={index}
              onClick={() => setText(example.text)}
              className="text-left p-4 bg-slate-800/30 hover:bg-slate-700/50 border border-slate-600/30 rounded-lg transition-all duration-200 group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`px-2 py-1 text-xs rounded-full bg-gradient-to-r ${example.color} text-white`}>
                  {example.type}
                </span>
                <svg className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <p className="text-sm text-slate-300 group-hover:text-white transition-colors">"{example.text}"</p>
            </button>
          ))}
        </div>
      </div>

      {/* AI Features Info */}
      <div className="glass-card p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">AI Analysis Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: '🎯',
              title: 'Sentiment Detection',
              desc: 'Positive, negative, or neutral tone analysis'
            },
            {
              icon: '⚠️',
              title: 'Toxicity Scoring',
              desc: 'Safe, low, medium, or high risk assessment'
            },
            {
              icon: '🤖',
              title: 'AI Explanations',
              desc: 'Detailed reasoning for analysis results'
            },
            {
              icon: '💬',
              title: 'Smart Replies',
              desc: 'AI-generated appropriate response suggestions'
            }
          ].map((feature, index) => (
            <div key={index} className="text-center p-4 bg-slate-800/30 rounded-lg">
              <div className="text-2xl mb-2">{feature.icon}</div>
              <h4 className="text-white font-medium mb-1">{feature.title}</h4>
              <p className="text-slate-400 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyzePage;