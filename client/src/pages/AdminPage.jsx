import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Plus, Users, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePageGsap } from '../utils/gsapAnimations';

export default function AdminPage() {
  const { user, login } = useAuth();
  const pageRef = useRef(null);
  const [analytics, setAnalytics] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [careersList, setCareersList] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Add Career Form State
  const [newCareerTitle, setNewCareerTitle] = useState('');
  const [newCareerCat, setNewCareerCat] = useState('Software Development');
  const [newCareerDesc, setNewCareerDesc] = useState('');
  const [careerMsg, setCareerMsg] = useState('');

  // Add Course Form State
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCoursePlatform, setNewCoursePlatform] = useState('Coursera');
  const [newCourseLevel, setNewCourseLevel] = useState('Intermediate');
  const [newCoursePrice, setNewCoursePrice] = useState('Free');
  const [courseMsg, setCourseMsg] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    setAuthError('');
    try {
      const [anRes, usrRes, carRes, crsRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
        api.get('/careers'),
        api.get('/courses')
      ]);
      if (anRes.data?.analytics) setAnalytics(anRes.data.analytics);
      if (usrRes.data?.users) setUsersList(usrRes.data.users);
      if (carRes.data?.careers) setCareersList(carRes.data.careers);
      if (crsRes.data?.courses) setCoursesList(crsRes.data.courses);
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Admin privileges required to load management data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData();
    } else {
      setLoading(false);
      setAuthError('Admin privileges required. Sign in as Demo Admin to access this portal.');
    }
  }, [user?.role]);

  usePageGsap(pageRef, [activeTab, loading]);

  const handleSwitchAdmin = async () => {
    const res = await login('admin@careerpath.ai', 'admin123');
    if (res.success) {
      loadAdminData();
    }
  };

  const handleAddCareer = async (e) => {
    e.preventDefault();
    if (!newCareerTitle.trim()) return;
    try {
      const res = await api.post('/admin/careers', {
        title: newCareerTitle.trim(),
        category: newCareerCat,
        description: newCareerDesc.trim() || `Industry track for ${newCareerTitle.trim()}`,
        demand: 'High',
        growthRate: '+25% YoY',
        salaryRange: { min: 700000, max: 2000000, avg: 1300000, currency: 'INR' },
        requiredSkills: [
          { name: 'Problem Solving', requiredLevel: 80, importance: 'High' }
        ],
        industries: ['SaaS', 'Technology']
      });
      if (res.data?.success) {
        setCareersList(prev => [...prev, res.data.career]);
        setCareerMsg(`Successfully added "${newCareerTitle}" to database!`);
        setNewCareerTitle('');
        setNewCareerDesc('');
        loadAdminData();
        setTimeout(() => setCareerMsg(''), 3500);
      }
    } catch (err) {
      setCareerMsg(err.response?.data?.message || 'Failed to add career.');
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;
    try {
      const res = await api.post('/admin/courses', {
        title: newCourseTitle.trim(),
        platform: newCoursePlatform,
        level: newCourseLevel,
        priceType: newCoursePrice,
        duration: '24 hours',
        rating: 4.8,
        skills: ['Career Growth'],
        url: 'https://coursera.org',
        careerCategory: 'Software Development',
        thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop&q=60'
      });
      if (res.data?.success) {
        setCoursesList(prev => [...prev, res.data.course]);
        setCourseMsg(`Successfully added course "${newCourseTitle}"!`);
        setNewCourseTitle('');
        loadAdminData();
        setTimeout(() => setCourseMsg(''), 3500);
      }
    } catch (err) {
      setCourseMsg(err.response?.data?.message || 'Failed to add course.');
    }
  };

  if (user?.role !== 'admin' || authError) {
    return (
      <div ref={pageRef} className="max-w-xl mx-auto py-12">
        <div className="gsap-card glass-panel rounded-3xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="font-heading font-extrabold text-2xl text-white">Admin Access Required</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            {authError || 'You are currently signed in as a student. Switch to the Admin demo account to manage careers, courses, and user analytics.'}
          </p>
          <button
            onClick={handleSwitchAdmin}
            className="px-6 py-3 rounded-xl bg-gradient-primary hover:bg-gradient-hover text-white font-bold text-xs cursor-pointer shadow-lg shadow-indigo-500/25"
          >
            Sign In as Demo Admin (admin@careerpath.ai)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Header */}
      <div className="gsap-header glass-panel border border-purple-500/30 rounded-3xl p-6 md:p-8 bg-gradient-to-r from-slate-950 via-slate-900 to-purple-950/35">
        <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-white flex items-center gap-3">
          <ShieldCheck className="w-7 h-7 text-purple-400" />
          CareerPath AI Admin Management Portal
        </h1>
        <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-2xl">
          Live platform analytics, registered student directory, and dataset curation for careers & courses.
        </p>
      </div>

      {/* Admin Tabs */}
      <div className="flex border-b border-white/10 gap-6 text-xs font-bold overflow-x-auto">
        {[
          { id: 'analytics', label: 'Analytics & Metrics' },
          { id: 'users', label: `Users (${usersList.length})` },
          { id: 'careers', label: `Manage Careers (${careersList.length})` },
          { id: 'courses', label: `Manage Courses (${coursesList.length})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === tab.id ? 'border-indigo-400 text-indigo-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl p-12 flex items-center justify-center gap-3 text-xs text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin text-purple-400" />
          Loading admin analytics...
        </div>
      ) : (
        <>
          {activeTab === 'analytics' && analytics && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="gsap-card glass-card rounded-2xl p-5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Total Registered Users</span>
                  <span className="font-heading font-extrabold text-3xl text-white font-mono-num">{analytics.totalUsers}</span>
                </div>
                <div className="gsap-card glass-card rounded-2xl p-5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Active Students</span>
                  <span className="font-heading font-extrabold text-3xl text-indigo-400 font-mono-num">{analytics.activeStudents}</span>
                </div>
                <div className="gsap-card glass-card rounded-2xl p-5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Career Path Profiles</span>
                  <span className="font-heading font-extrabold text-3xl text-purple-400 font-mono-num">{analytics.totalCareers}</span>
                </div>
                <div className="gsap-card glass-card rounded-2xl p-5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Total Courses</span>
                  <span className="font-heading font-extrabold text-3xl text-emerald-400 font-mono-num">{analytics.totalCourses}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="gsap-card glass-card rounded-2xl p-6">
                  <h3 className="font-heading font-bold text-base text-white mb-4">Most Popular Career Choices</h3>
                  <div className="space-y-3">
                    {(analytics.popularCareers || []).map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs p-3 rounded-xl bg-slate-900/85 border border-white/10">
                        <span className="font-semibold text-slate-200">{item.title}</span>
                        <span className="font-bold text-indigo-400 font-mono-num">{item.count} Students</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="gsap-card glass-card rounded-2xl p-6">
                  <h3 className="font-heading font-bold text-base text-white mb-4">Most Requested Skills</h3>
                  <div className="space-y-3">
                    {(analytics.requestedSkills || []).map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs p-3 rounded-xl bg-slate-900/85 border border-white/10">
                        <span className="font-semibold text-slate-200">{item.skill}</span>
                        <span className="font-bold text-emerald-400 font-mono-num">{item.count} Requests</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="gsap-card glass-card rounded-2xl p-6 overflow-x-auto">
              <h3 className="font-heading font-bold text-lg text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                Registered Platform Users
              </h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Degree / Branch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {usersList.map((u, idx) => (
                    <tr key={u._id || idx} className="hover:bg-white/[0.04]">
                      <td className="py-3 px-3 font-semibold text-white">{u.name}</td>
                      <td className="py-3 px-3 text-slate-300 font-mono">{u.email}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.role === 'admin' ? 'bg-purple-500/20 text-purple-300' : 'bg-indigo-500/20 text-indigo-300'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400">{u.education?.degree || '—'} {u.education?.branch ? `(${u.education.branch})` : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'careers' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="gsap-card glass-card rounded-2xl p-6 space-y-4">
                <h3 className="font-heading font-bold text-lg text-white">Add New Career Path</h3>
                {careerMsg && (
                  <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
                    {careerMsg}
                  </div>
                )}
                <form onSubmit={handleAddCareer} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Career Title</label>
                    <input
                      type="text"
                      required
                      value={newCareerTitle}
                      onChange={(e) => setNewCareerTitle(e.target.value)}
                      placeholder="e.g. AI Research Engineer"
                      className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                    <select
                      value={newCareerCat}
                      onChange={(e) => setNewCareerCat(e.target.value)}
                      className="w-full glass-input rounded-xl px-4 py-2.5 text-xs bg-slate-900"
                    >
                      <option value="Software Development">Software Development</option>
                      <option value="Data Science & Analytics">Data Science & Analytics</option>
                      <option value="Artificial Intelligence">Artificial Intelligence</option>
                      <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                    <input
                      type="text"
                      value={newCareerDesc}
                      onChange={(e) => setNewCareerDesc(e.target.value)}
                      placeholder="Short role summary..."
                      className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 px-6 rounded-xl bg-gradient-primary text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Save Career Path
                  </button>
                </form>
              </div>

              <div className="gsap-card glass-card rounded-2xl p-6 space-y-3">
                <h3 className="font-heading font-bold text-lg text-white">Existing Careers ({careersList.length})</h3>
                <div className="space-y-2.5 max-h-80 overflow-y-auto custom-scrollbar pr-1">
                  {careersList.map((c, idx) => (
                    <div key={c._id || c.id || idx} className="p-3 rounded-xl bg-slate-900/85 border border-white/10 flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{c.title}</span>
                      <span className="text-[10px] text-indigo-300 bg-indigo-500/15 px-2.5 py-0.5 rounded-full">{c.category}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="gsap-card glass-card rounded-2xl p-6 space-y-4">
                <h3 className="font-heading font-bold text-lg text-white">Add New Course</h3>
                {courseMsg && (
                  <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
                    {courseMsg}
                  </div>
                )}
                <form onSubmit={handleAddCourse} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Course Title</label>
                    <input
                      type="text"
                      required
                      value={newCourseTitle}
                      onChange={(e) => setNewCourseTitle(e.target.value)}
                      placeholder="e.g. System Design Mastery"
                      className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={newCoursePlatform}
                      onChange={(e) => setNewCoursePlatform(e.target.value)}
                      placeholder="Platform"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <select
                      value={newCourseLevel}
                      onChange={(e) => setNewCourseLevel(e.target.value)}
                      className="glass-input rounded-xl px-3 py-2 text-xs bg-slate-900"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                    <select
                      value={newCoursePrice}
                      onChange={(e) => setNewCoursePrice(e.target.value)}
                      className="glass-input rounded-xl px-3 py-2 text-xs bg-slate-900"
                    >
                      <option value="Free">Free</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 px-6 rounded-xl bg-gradient-primary text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Save Course
                  </button>
                </form>
              </div>

              <div className="gsap-card glass-card rounded-2xl p-6 space-y-3">
                <h3 className="font-heading font-bold text-lg text-white">Course Catalog ({coursesList.length})</h3>
                <div className="space-y-2.5 max-h-80 overflow-y-auto custom-scrollbar pr-1">
                  {coursesList.map((c, idx) => (
                    <div key={c._id || c.id || idx} className="p-3 rounded-xl bg-slate-900/85 border border-white/10 flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-white truncate">{c.title}</span>
                      <span className="text-[10px] text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full shrink-0">{c.platform} • {c.priceType}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
