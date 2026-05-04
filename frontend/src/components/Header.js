import React from 'react';
import { useLocation } from 'react-router-dom';

const Header = () => {
  const location = useLocation();

  // Get page title based on current route
  const getPageTitle = () => {
    const routes = {
      '/': 'Dashboard Overview',
      '/analyze': 'AI Comment Analyzer',
      '/analytics': 'Intelligence Dashboard',
      '/history': 'Analysis History',
      '/bulk-analysis': 'Bulk Processing',
      '/settings': 'System Settings',
      '/social-feed': 'Social Media Feed'
    };
    return routes[location.pathname] || 'Digital Interaction Safety Analyzer';
  };

  const getPageDescription = () => {
    const descriptions = {
      '/': 'Monitor your community safety metrics and AI performance',
      '/analyze': 'Analyze individual comments for sentiment and toxicity',
      '/analytics': 'Advanced behavioral analytics with AI-powered insights',
      '/history': 'Review past analyses and track patterns over time',
      '/bulk-analysis': 'Process multiple comments simultaneously via CSV upload',
      '/settings': 'Configure system preferences and AI parameters',
      '/social-feed': 'Real-time social media monitoring with AI moderation'
    };
    return descriptions[location.pathname] || 'AI-powered content moderation and safety analytics';
  };

  return (
    <header className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-40">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Page Title Section */}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white mb-1">
              {getPageTitle()}
            </h1>
            <p className="text-sm text-slate-400">
              {getPageDescription()}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4">
            {/* Notification Bell */}
            <button className="relative p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800/50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* System Status */}
            <div className="flex items-center space-x-2 px-3 py-2 bg-slate-800/50 rounded-lg">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-slate-300">AI Online</span>
            </div>

            {/* User Profile */}
            <div className="flex items-center space-x-3 px-3 py-2 bg-slate-800/50 rounded-lg">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-white">A</span>
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-white">Admin</p>
                <p className="text-xs text-slate-400">Moderator</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;