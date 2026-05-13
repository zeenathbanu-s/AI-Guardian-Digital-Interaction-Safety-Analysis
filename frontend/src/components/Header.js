import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Header = () => {
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme }   = useTheme();

  const getPageTitle = () => {
    const routes = {
      '/':              'Dashboard Overview',
      '/analyze':       'AI Comment Analyzer',
      '/analytics':     'Intelligence Dashboard',
      '/history':       'Analysis History',
      '/bulk-analysis': 'Bulk Processing',
      '/settings':      'System Settings',
      '/social-feed':   'Social Media Feed',
    };
    return routes[location.pathname] || 'Digital Interaction Safety Analyzer';
  };

  const getPageDescription = () => {
    const descriptions = {
      '/':              'Monitor your community safety metrics and AI performance',
      '/analyze':       'Analyze individual comments for sentiment and toxicity',
      '/analytics':     'Advanced behavioral analytics with AI-powered insights',
      '/history':       'Review past analyses and track patterns over time',
      '/bulk-analysis': 'Process multiple comments simultaneously via CSV upload',
      '/settings':      'Configure system preferences and AI parameters',
      '/social-feed':   'Real-time social media monitoring with AI moderation',
    };
    return descriptions[location.pathname] || 'AI-powered content moderation and safety analytics';
  };

  return (
    <header className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-40">
      <div className="px-4 md:px-6 py-3 md:py-4">
        <div className="flex items-center justify-between">
          {/* Page Title */}
          <div className="flex-1 min-w-0">
            <h1 className="text-lg md:text-2xl font-bold text-white truncate">{getPageTitle()}</h1>
            <p className="text-xs md:text-sm text-slate-400 hidden md:block">{getPageDescription()}</p>
          </div>

          {/* Right actions */}
          <div className="flex items-center space-x-2 md:space-x-4">
            {/* Dark mode toggle */}
            <button onClick={toggleTheme}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/50 transition-all"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* AI Status */}
            <div className="hidden md:flex items-center space-x-2 px-3 py-2 bg-slate-800/50 rounded-lg">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-slate-300">AI Online</span>
            </div>

            {/* User info + logout */}
            {user && (
              <div className="flex items-center space-x-2 md:space-x-3">
                <div className="flex items-center space-x-2 px-2 md:px-3 py-2 bg-slate-800/50 rounded-lg">
                  <div className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center font-bold text-white text-sm ${
                    isAdmin ? 'bg-gradient-to-br from-purple-500 to-pink-600' : 'bg-gradient-to-br from-blue-500 to-cyan-600'
                  }`}>
                    {user.username?.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-semibold text-white leading-none">{user.username}</p>
                    <p className={`text-xs font-bold ${isAdmin ? 'text-purple-400' : 'text-blue-400'}`}>
                      {isAdmin ? '🔧 Admin' : '👤 User'}
                    </p>
                  </div>
                </div>
                <button onClick={logout}
                  className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  title="Logout"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
