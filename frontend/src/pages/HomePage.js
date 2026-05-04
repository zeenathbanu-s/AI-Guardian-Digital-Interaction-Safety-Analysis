import React, { useState } from 'react';
import axios from 'axios';
import AnalysisResult from '../components/AnalysisResult';

const HomePage = () => {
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
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAnalyze();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Comment Analysis Tool
        </h2>
        <p className="text-gray-600">
          Analyze social media comments for sentiment, toxicity, and safety risks
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-4">
          <label htmlFor="comment-text" className="block text-sm font-medium text-gray-700">
            Enter Comment Text
          </label>
          
          <textarea
            id="comment-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type or paste a comment here to analyze..."
            className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            disabled={loading}
          />
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">
              Press Ctrl+Enter to analyze quickly
            </span>
            <span className="text-sm text-gray-500">
              {text.length} characters
            </span>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={loading || !text.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Analyzing...</span>
              </div>
            ) : (
              'Analyze Comment'
            )}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <AnalysisResult result={result} />
      )}

      {/* Example Comments */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Try These Examples</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            "You are stupid and worthless!",
            "Great job on this project!",
            "I hate this product, it's terrible"
          ].map((example, index) => (
            <button
              key={index}
              onClick={() => setText(example)}
              className="text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <p className="text-sm text-gray-700">"{example}"</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;