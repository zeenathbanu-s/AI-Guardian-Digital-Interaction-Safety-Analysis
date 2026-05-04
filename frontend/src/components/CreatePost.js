import React, { useState } from 'react';
import axios from 'axios';

const CreatePost = ({ onPostCreated }) => {
  const [content, setContent] = useState('');
  const [username, setUsername] = useState('');
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // Removed unused isExpanded state
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('auto');
  const [detectedLanguages, setDetectedLanguages] = useState([]);

  // Supported languages
  const supportedLanguages = [
    { code: 'auto', name: 'Auto-detect', flag: '🌐' },
    { code: 'english', name: 'English', flag: '🇺🇸' },
    { code: 'hindi', name: 'हिंदी (Hindi)', flag: '🇮🇳' },
    { code: 'kannada', name: 'ಕನ್ನಡ (Kannada)', flag: '🇮🇳' },
    { code: 'tamil', name: 'தமிழ் (Tamil)', flag: '🇮🇳' },
    { code: 'telugu', name: 'తెలుగు (Telugu)', flag: '🇮🇳' },
    { code: 'bengali', name: 'বাংলা (Bengali)', flag: '🇧🇩' },
    { code: 'gujarati', name: 'ગુજરાતી (Gujarati)', flag: '🇮🇳' },
    { code: 'marathi', name: 'मराठी (Marathi)', flag: '🇮🇳' },
    { code: 'punjabi', name: 'ਪੰਜਾਬੀ (Punjabi)', flag: '🇮🇳' },
    { code: 'malayalam', name: 'മലയാളം (Malayalam)', flag: '🇮🇳' }
  ];

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    // File size validation (10MB for images, 50MB for videos)
    const maxSize = type === 'image' ? 10 * 1024 * 1024 : 50 * 1024 * 1024;
    if (file.size > maxSize) {
      setError(`${type === 'image' ? 'Image' : 'Video'} must be smaller than ${type === 'image' ? '10MB' : '50MB'}`);
      return;
    }

    // Clear other media type
    if (type === 'image') {
      setVideo(null);
      setImage(file);
    } else {
      setImage(null);
      setVideo(file);
    }

    // Create preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setError('');
  };

  const clearMedia = () => {
    setImage(null);
    setVideo(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  // Detect languages in real-time as user types
  const detectLanguagesInText = (text) => {
    if (!text.trim()) {
      setDetectedLanguages([]);
      return;
    }

    const patterns = {
      hindi: /[\u0900-\u097F]+/,
      kannada: /[\u0C80-\u0CFF]+/,
      tamil: /[\u0B80-\u0BFF]+/,
      telugu: /[\u0C00-\u0C7F]+/,
      bengali: /[\u0980-\u09FF]+/,
      gujarati: /[\u0A80-\u0AFF]+/,
      punjabi: /[\u0A00-\u0A7F]+/,
      malayalam: /[\u0D00-\u0D7F]+/,
      english: /[a-zA-Z]+/
    };

    const detected = [];
    for (const [lang, pattern] of Object.entries(patterns)) {
      if (pattern.test(text)) {
        detected.push(lang);
      }
    }

    setDetectedLanguages(detected.length > 0 ? detected : ['english']);
  };

  const handleContentChange = (e) => {
    const newContent = e.target.value;
    setContent(newContent);
    detectLanguagesInText(newContent);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content.trim() && !image && !video) {
      setError('Please add some content or media to your post');
      return;
    }

    if (!username.trim()) {
      setError('Username is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('content', content.trim());
      formData.append('username', username.trim());
      formData.append('preferred_language', selectedLanguage);
      
      if (image) {
        formData.append('image', image);
      }
      if (video) {
        formData.append('video', video);
      }

      console.log('🚀 Submitting post...');
      console.log('Content:', content.trim());
      console.log('Username:', username.trim());
      console.log('Image:', image ? image.name : 'none');
      console.log('Video:', video ? video.name : 'none');

      const response = await axios.post('http://localhost:8000/api/posts/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ Post created successfully:', response.data);
      onPostCreated(response.data);
      setContent('');
      setUsername('');
      setSelectedLanguage('auto');
      setDetectedLanguages([]);
      clearMedia();
      // Form reset complete
    } catch (err) {
      console.error('❌ Create post error:', err);
      
      if (err.response) {
        console.error('Error response data:', err.response.data);
        console.error('Error response status:', err.response.status);
        console.error('Error response headers:', err.response.headers);
        
        // More specific error messages
        if (err.response.status === 400) {
          setError(`Validation error: ${JSON.stringify(err.response.data)}`);
        } else if (err.response.status === 500) {
          setError('Server error occurred. Please try again.');
        } else {
          setError(`HTTP ${err.response.status}: ${err.response.data?.error || 'Unknown error'}`);
        }
      } else if (err.request) {
        console.error('No response received:', err.request);
        setError('Network error: Could not connect to server. Check if backend is running.');
      } else {
        console.error('Request setup error:', err.message);
        setError(`Request error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 border-b border-slate-700/50">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">Create New Post</h3>
            <p className="text-slate-300 text-sm">Share your thoughts with multilingual AI moderation</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* User Information Section */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 mb-3">
            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <h4 className="text-white font-semibold">User Information</h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">
                👤 Username *
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                disabled={loading}
                required
              />
            </div>
            
            <div>
              <label className="block text-slate-300 text-sm font-medium mb-2">
                🌍 Language Preference
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600/50 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              >
                {supportedLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 mb-3">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            <h4 className="text-white font-semibold">Post Content</h4>
          </div>

          <div>
            <label className="block text-slate-300 text-sm font-medium mb-2">
              📝 What's on your mind? *
            </label>
            <textarea
              value={content}
              onChange={handleContentChange}
              placeholder="Share your thoughts in any language... AI will analyze and moderate your content automatically."
              className="w-full px-4 py-4 bg-slate-800/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-32 transition-all"
              disabled={loading}
              required
            />
            
            {/* Content Info */}
            <div className="flex justify-between items-center mt-2">
              <div className="flex items-center space-x-4">
                <span className={`text-sm ${content.length > 1800 ? 'text-yellow-400' : 'text-slate-400'}`}>
                  {content.length}/2000 characters
                </span>
                {detectedLanguages.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-500 text-xs">🔍 Detected:</span>
                    <div className="flex items-center space-x-1">
                      {detectedLanguages.map((lang, index) => (
                        <span key={lang} className="text-blue-400 text-xs bg-blue-500/20 px-2 py-1 rounded">
                          {supportedLanguages.find(l => l.code === lang)?.flag || '🌐'}
                          {supportedLanguages.find(l => l.code === lang)?.name.split(' ')[0] || lang}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <span className="text-slate-500 text-xs">
                🤖 AI moderation active
              </span>
            </div>
          </div>
        </div>

        {/* Media Upload Section */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 mb-3">
            <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h4 className="text-white font-semibold">Media Attachments</h4>
            <span className="text-slate-400 text-xs">(Optional)</span>
          </div>

          {/* Media Upload Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex items-center justify-center space-x-3 p-4 bg-slate-800/30 hover:bg-slate-700/30 border-2 border-dashed border-slate-600/50 hover:border-green-500/50 rounded-lg cursor-pointer transition-all group">
              <svg className="w-6 h-6 text-green-400 group-hover:text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <div className="text-center">
                <span className="text-white font-medium">📸 Add Image</span>
                <p className="text-slate-400 text-xs mt-1">JPG, PNG, GIF (Max 10MB)</p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 'image')}
                className="hidden"
                disabled={loading || video}
              />
            </label>

            <label className="flex items-center justify-center space-x-3 p-4 bg-slate-800/30 hover:bg-slate-700/30 border-2 border-dashed border-slate-600/50 hover:border-purple-500/50 rounded-lg cursor-pointer transition-all group">
              <svg className="w-6 h-6 text-purple-400 group-hover:text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <div className="text-center">
                <span className="text-white font-medium">🎥 Add Video</span>
                <p className="text-slate-400 text-xs mt-1">MP4, AVI, MOV (Max 50MB)</p>
              </div>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => handleFileChange(e, 'video')}
                className="hidden"
                disabled={loading || image}
              />
            </label>
          </div>

          {/* Remove Media Button */}
          {(image || video) && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={clearMedia}
                className="flex items-center space-x-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span className="text-red-400 font-medium">Remove Media</span>
              </button>
            </div>
          )}

          {/* Media Preview */}
          {previewUrl && (
            <div className="relative bg-slate-800/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h5 className="text-white font-medium">Media Preview</h5>
                <span className="text-slate-400 text-xs">
                  {image ? '📸 Image' : '🎥 Video'} attached
                </span>
              </div>
              
              {image && (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full max-h-64 object-cover rounded-lg border border-slate-600/50"
                />
              )}
              
              {video && (
                <video
                  src={previewUrl}
                  controls
                  className="w-full max-h-64 rounded-lg border border-slate-600/50"
                />
              )}
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-400 font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
          <button
            type="button"
            onClick={() => {
              setContent('');
              setUsername('');
              setSelectedLanguage('auto');
              setDetectedLanguages([]);
              clearMedia();
              setError('');
            }}
            className="px-6 py-3 text-slate-400 hover:text-white border border-slate-600/50 hover:border-slate-500 rounded-lg transition-all font-medium"
            disabled={loading}
          >
            🗑️ Clear All
          </button>
          
          <button
            type="submit"
            disabled={loading || (!content.trim() && !image && !video) || !username.trim()}
            className="btn-primary px-8 py-3 rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="spinner w-4 h-4"></div>
                <span>Publishing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                <span>🚀 Publish Post</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* AI Moderation Info */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
        <div className="flex items-center space-x-2 mb-2">
          <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-blue-400 font-semibold">🤖 Enhanced AI Moderation</span>
        </div>
        <p className="text-blue-300 text-sm mb-3">
          Your content will be analyzed in real-time for safety, sentiment, and appropriateness across all supported languages.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-green-400">✓</span>
            <span className="text-slate-300">Multilingual Analysis</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-purple-400">✓</span>
            <span className="text-slate-300">Image Safety</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-orange-400">✓</span>
            <span className="text-slate-300">Video Content</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-cyan-400">✓</span>
            <span className="text-slate-300">Toxicity Detection</span>
          </div>
        </div>
        
        {detectedLanguages.length > 0 && (
          <div className="mt-3 p-3 bg-slate-800/30 rounded border border-slate-600/30">
            <div className="flex items-center space-x-2">
              <span className="text-blue-400 text-sm font-medium">🌍 Languages detected:</span>
              <div className="flex items-center space-x-2">
                {detectedLanguages.map((lang) => {
                  const langInfo = supportedLanguages.find(l => l.code === lang);
                  return (
                    <span key={lang} className="text-white text-xs bg-blue-500/20 px-2 py-1 rounded border border-blue-500/30">
                      {langInfo?.flag} {langInfo?.name || lang}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreatePost;