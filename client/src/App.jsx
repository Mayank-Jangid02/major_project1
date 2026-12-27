import React, { useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import AIChatModal from './components/AIChatModal';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import CareerRecPage from './pages/CareerRecPage';
import SkillGapPage from './pages/SkillGapPage';
import CourseRecPage from './pages/CourseRecPage';
import JobMarketPage from './pages/JobMarketPage';
import ReadinessPage from './pages/ReadinessPage';
import RoadmapPage from './pages/RoadmapPage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import AIAssistantPage from './pages/AIAssistantPage';
import { Menu, X, Bot, Sparkles } from 'lucide-react';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { user, authReady } = useAuth();
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#060913] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center animate-pulse shadow-lg shadow-indigo-500/30">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xs font-semibold text-slate-400 tracking-wide">Syncing CareerPath AI Workspace...</span>
        </div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/auth?mode=login" replace />;
  }
  return children;
};

const PAGE_TITLES = {
  '/app/dashboard': 'Personalized Dashboard',
  '/app/profile': 'Student Profile & Portfolio',
  '/app/careers': 'Career Recommendations',
  '/app/skill-gap': 'Skill Gap Matrix',
  '/app/courses': 'Course Catalog',
  '/app/job-market': 'Job Market Analytics',
  '/app/readiness': 'Placement Readiness',
  '/app/roadmap': 'Visual Career Roadmap',
  '/app/assessment': 'Diagnostic Assessment',
  '/app/progress': 'Progress & Milestones',
  '/app/ai-assistant': 'AI Career Advisor',
  '/app/admin': 'Admin Management Portal'
};

// Application Workspace Shell (with Sidebar)
const AppLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Student Workspace';

  return (
    <div className="min-h-screen bg-[#060913] bg-grid-subtle text-slate-100 flex font-sans">
      {/* Sidebar */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen min-w-0">
        {/* Workspace Top Header Bar */}
        <header className="sticky top-0 z-20 glass-panel border-b border-white/10 px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="min-w-0">
              <span className="font-heading font-bold text-sm md:text-base text-white truncate block">
                {pageTitle}
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:block truncate">
                {user?.careerGoals?.preferredCareer ? `Target: ${user.careerGoals.preferredCareer}` : 'CareerPath AI Workspace'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {location.pathname !== '/app/ai-assistant' && (
              <button
                onClick={() => setChatOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
              >
                <Bot className="w-4 h-4 text-indigo-400" />
                <span className="hidden sm:inline">Ask AI</span>
              </button>
            )}

            <Link
              to="/app/profile"
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 hover:border-indigo-500/40 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-primary text-white font-bold text-xs flex items-center justify-center shadow-md shadow-indigo-500/25">
                {user?.name ? user.name[0].toUpperCase() : 'S'}
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-semibold text-slate-100 block leading-tight">
                  {user?.name || 'Alex Johnson'}
                </span>
                <span className="text-[10px] text-indigo-400 font-medium capitalize block leading-tight">
                  {user?.role || 'student'}
                </span>
              </div>
            </Link>
          </div>
        </header>

        {/* Dynamic Nested Page Content */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          <Routes>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="careers" element={<CareerRecPage />} />
            <Route path="skill-gap" element={<SkillGapPage />} />
            <Route path="courses" element={<CourseRecPage />} />
            <Route path="job-market" element={<JobMarketPage />} />
            <Route path="readiness" element={<ReadinessPage />} />
            <Route path="roadmap" element={<RoadmapPage />} />
            <Route path="assessment" element={<OnboardingPage embedded />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="ai-assistant" element={<AIAssistantPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Routes>
        </main>
      </div>

      <AIChatModal isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
        <Route path="/app/*" element={<ProtectedRoute><AppLayout /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
