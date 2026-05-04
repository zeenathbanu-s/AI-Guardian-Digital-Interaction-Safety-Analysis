import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import AnalyzePage from './pages/AnalyzePage';
import AnalyticsPage from './pages/AnalyticsPage';
import HistoryPage from './pages/HistoryPage';
import BulkAnalysisPage from './pages/BulkAnalysisPage';
import SettingsPage from './pages/SettingsPage';
import SocialFeedPage from './pages/SocialFeedPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-950">
        {/* Fixed Layout Container */}
        <div className="flex h-screen overflow-hidden">
          {/* Fixed Sidebar */}
          <Sidebar />
          
          {/* Main Content Area */}
          <div className="flex-1 flex flex-col ml-64">
            {/* Fixed Header */}
            <Header />
            
            {/* Scrollable Main Content */}
            <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
              <div className="container mx-auto px-6 py-8 max-w-7xl">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/analyze" element={<AnalyzePage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/bulk-analysis" element={<BulkAnalysisPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/social-feed" element={<SocialFeedPage />} />
                </Routes>
              </div>
            </main>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;