import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PostCard from '../components/PostCard';
import CreatePost from '../components/CreatePost';
import CommentModal from '../components/CommentModal';

const SocialFeedPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [stories, setStories] = useState([]);
  const [showCreatePost, setShowCreatePost] = useState(false);

  // Sample stories data (in real app, this would come from API)
  const sampleStories = [
    { id: 1, user: 'john_doe', avatar: '👨‍💻', hasNew: true },
    { id: 2, user: 'sarah_smith', avatar: '👩‍🎨', hasNew: true },
    { id: 3, user: 'mike_wilson', avatar: '👨‍🚀', hasNew: false },
    { id: 4, user: 'emma_jones', avatar: '👩‍🔬', hasNew: true },
    { id: 5, user: 'alex_brown', avatar: '👨‍🎵', hasNew: false },
  ];

  useEffect(() => {
    fetchPosts();
    setStories(sampleStories);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('🔄 Fetching posts...');
      
      const response = await axios.get('http://localhost:8000/api/posts/');
      console.log('✅ Posts fetched:', response.data);
      
      if (response.data && response.data.posts) {
        setPosts(response.data.posts);
      } else {
        setPosts([]);
      }
    } catch (err) {
      console.error('❌ Feed error:', err);
      setError('Failed to load posts. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginForm.username.trim()) {
      setCurrentUser(loginForm.username.trim());
      setIsLoggedIn(true);
      setShowLogin(false);
      setLoginForm({ username: '', password: '' });
    }
  };

  const handleLogout = () => {
    setCurrentUser('');
    setIsLoggedIn(false);
    setShowCreatePost(false);
  };

  const handlePostCreated = (newPost) => {
    console.log('✅ New post created:', newPost);
    setPosts([newPost, ...posts]);
    setCurrentUser(newPost.user);
    setIsLoggedIn(true);
    setShowCreatePost(false);
  };

  const handlePostDeleted = (postId) => {
    setPosts(posts.filter(post => post.id !== postId));
  };

  const handleCommentClick = (post) => {
    console.log('💬 Opening comments for post:', post.id);
    setSelectedPost(post);
    setShowCommentModal(true);
  };

  const handleCommentAdded = (comment) => {
    console.log('✅ New comment added:', comment);
    if (comment.deleted) {
      setPosts(posts.map(post => 
        post.id === comment.post_id 
          ? { ...post, comment_count: Math.max(0, (post.comment_count || 0) - 1) }
          : post
      ));
    } else {
      setPosts(posts.map(post => 
        post.id === comment.post_id 
          ? { ...post, comment_count: (post.comment_count || 0) + 1 }
          : post
      ));
      if (!isLoggedIn) {
        setCurrentUser(comment.user);
        setIsLoggedIn(true);
      }
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center items-center h-64">
          <div className="spinner"></div>
          <span className="ml-3 text-slate-400">Loading social feed...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Instagram-like Header */}
      <div className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-xl border-b border-slate-700/50 p-4 rounded-xl">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              📱 SocialGuard
            </h1>
            <div className="hidden md:flex items-center space-x-2 text-slate-400 text-sm">
              <span>🤖 AI-Powered</span>
              <span>•</span>
              <span>🌍 Multilingual</span>
              <span>•</span>
              <span>🛡️ Safe Space</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {isLoggedIn ? (
              <>
                {/* User Profile */}
                <div className="flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full border border-blue-500/30">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {currentUser.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">{currentUser}</p>
                    <p className="text-slate-300 text-xs">Online</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <button
                  onClick={() => setShowCreatePost(!showCreatePost)}
                  className="btn-primary px-4 py-2 rounded-full font-medium flex items-center space-x-2 bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Create</span>
                </button>

                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-slate-400 hover:text-white border border-slate-600/50 hover:border-slate-500 rounded-full transition-all font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowLogin(true)}
                className="btn-primary px-6 py-2 rounded-full font-medium flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                <span>Login</span>
              </button>
            )}

            <button
              onClick={fetchPosts}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-full transition-all"
              title="Refresh Feed"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Stories Section */}
      <div className="bg-slate-800/30 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50">
        <div className="flex items-center space-x-2 mb-4">
          <h2 className="text-white font-semibold">📖 Stories</h2>
          <span className="text-slate-400 text-sm">• Tap to view</span>
        </div>
        
        <div className="flex space-x-4 overflow-x-auto pb-2">
          {/* Add Your Story */}
          {isLoggedIn && (
            <div className="flex-shrink-0 text-center cursor-pointer group">
              <div className="w-16 h-16 bg-gradient-to-br from-gray-600 to-gray-700 rounded-full flex items-center justify-center border-2 border-dashed border-gray-500 group-hover:border-blue-400 transition-all">
                <svg className="w-6 h-6 text-gray-400 group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <p className="text-xs text-slate-400 mt-2 group-hover:text-white">Add Story</p>
            </div>
          )}

          {/* Stories */}
          {stories.map((story) => (
            <div key={story.id} className="flex-shrink-0 text-center cursor-pointer group">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl border-2 transition-all ${
                story.hasNew 
                  ? 'border-gradient-to-r from-purple-500 to-pink-500 bg-gradient-to-br from-purple-500/20 to-pink-500/20' 
                  : 'border-gray-600 bg-gray-700/50'
              } group-hover:scale-105`}>
                <span>{story.avatar}</span>
              </div>
              <p className="text-xs text-slate-400 mt-2 group-hover:text-white truncate w-16">
                {story.user}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Login to SocialGuard</h2>
              <button
                onClick={() => setShowLogin(false)}
                className="text-slate-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  👤 Username
                </label>
                <input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                  placeholder="Enter your username"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 text-sm font-medium mb-2">
                  🔒 Password
                </label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                <p className="text-blue-400 text-sm">
                  💡 <strong>Demo Mode:</strong> Just enter any username to continue. Password is optional for demo.
                </p>
              </div>

              <button
                type="submit"
                className="w-full btn-primary py-3 rounded-lg font-semibold"
              >
                🚀 Login & Start Posting
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create Post Modal */}
      {showCreatePost && isLoggedIn && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
              <h2 className="text-xl font-bold text-white">Create New Post</h2>
              <button
                onClick={() => setShowCreatePost(false)}
                className="text-slate-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <CreatePost onPostCreated={handlePostCreated} />
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-400">{error}</p>
          </div>
        </div>
      )}

      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-slate-800/30 backdrop-blur-sm p-8 rounded-xl border border-slate-700/50">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-1l-4 4z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Welcome to SocialGuard! 🎉</h3>
              <p className="text-slate-400 mb-4">No posts yet. Be the first to share something amazing with our AI-powered community!</p>
              {!isLoggedIn ? (
                <button
                  onClick={() => setShowLogin(true)}
                  className="btn-primary px-6 py-3 rounded-lg font-medium"
                >
                  🚀 Login to Get Started
                </button>
              ) : (
                <button
                  onClick={() => setShowCreatePost(true)}
                  className="btn-primary px-6 py-3 rounded-lg font-medium"
                >
                  ✨ Create Your First Post
                </button>
              )}
            </div>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={currentUser}
              onCommentClick={() => handleCommentClick(post)}
              onPostDeleted={handlePostDeleted}
            />
          ))
        )}
      </div>

      {/* Comment Modal with Better Scrolling */}
      {showCommentModal && selectedPost && (
        <CommentModal
          post={selectedPost}
          currentUser={currentUser}
          onClose={() => setShowCommentModal(false)}
          onCommentAdded={handleCommentAdded}
        />
      )}

      {/* Floating Action Button for Mobile */}
      {isLoggedIn && (
        <button
          onClick={() => setShowCreatePost(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-full flex items-center justify-center shadow-lg transition-all z-40 md:hidden"
        >
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default SocialFeedPage;