import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import AnalyzePage from './pages/AnalyzePage';
import AnalyticsPage from './pages/AnalyticsPage';
import HistoryPage from './pages/HistoryPage';
import BulkAnalysisPage from './pages/BulkAnalysisPage';
import SettingsPage from './pages/SettingsPage';
import SocialFeedPage from './pages/SocialFeedPage';
import AuthPage from './pages/AuthPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Protected route — redirects to /auth if not logged in
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-400">Loading...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/auth" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return children;
};

const AppLayout = () => {
  const { user } = useAuth();
  if (!user) return <Routes><Route path="*" element={<Navigate to="/auth" replace />} /></Routes>;

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        {/* Main content — ml-64 on desktop, ml-0 on mobile */}
        <div className="flex-1 flex flex-col md:ml-64">
          <Header />
          <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div className="container mx-auto px-4 md:px-6 py-6 md:py-8 max-w-7xl">
              <Routes>
                <Route path="/"              element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/social-feed"   element={<ProtectedRoute><SocialFeedPage /></ProtectedRoute>} />
                <Route path="/analyze"       element={<ProtectedRoute><AnalyzePage /></ProtectedRoute>} />
                <Route path="/analytics"     element={<ProtectedRoute adminOnly><AnalyticsPage /></ProtectedRoute>} />
                <Route path="/history"       element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
                <Route path="/bulk-analysis" element={<ProtectedRoute><BulkAnalysisPage /></ProtectedRoute>} />
                <Route path="/settings"      element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
                <Route path="*"              element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/*"   element={<AppLayout />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;