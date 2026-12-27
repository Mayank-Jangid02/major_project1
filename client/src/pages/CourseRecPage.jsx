import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Search, Star, ExternalLink, Clock, CheckCircle2, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePageGsap } from '../utils/gsapAnimations';

export default function CourseRecPage() {
  const { user, updateProfile } = useAuth();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const pageRef = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const res = await api.get('/courses');
        if (active && res.data?.courses) {
          setCourses(res.data.courses);
        }
      } catch (err) {
        console.log('Error loading courses:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchCourses();
    return () => { active = false; };
  }, []);

  usePageGsap(pageRef, [loading, levelFilter, priceFilter, categoryFilter]);

  const categories = ['All', ...Array.from(new Set(courses.map(c => c.careerCategory).filter(Boolean)))];
  const completedCourses = user?.progress?.completedCourses || [];

  const toggleCourseCompleted = async (courseTitle) => {
    const exists = completedCourses.includes(courseTitle);
    const updated = exists
      ? completedCourses.filter(t => t !== courseTitle)
      : [...completedCourses, courseTitle];
    await updateProfile({
      progress: {
        ...(user?.progress || {}),
        completedCourses: updated
      }
    });
  };

  const filteredCourses = courses.filter(c => {
    const q = search.toLowerCase();
    const matchSearch =
      (c.title || '').toLowerCase().includes(q) ||
      (c.platform || '').toLowerCase().includes(q) ||
      (c.skills || []).some(s => s.toLowerCase().includes(q));
    const matchLvl = levelFilter === 'All' || c.level === levelFilter;
    const matchPrice = priceFilter === 'All' || c.priceType === priceFilter;
    const matchCat = categoryFilter === 'All' || c.careerCategory === categoryFilter;
    return matchSearch && matchLvl && matchPrice && matchCat;
  });

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Header */}
      <div className="gsap-header glass-panel rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-white flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-indigo-400" />
            Recommended Course Catalog
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-2xl">
            Curated learning resources aligned with your skill gaps for <strong className="text-indigo-300">{user?.careerGoals?.preferredCareer || 'Full Stack Developer'}</strong>.
          </p>
        </div>
        <div className="px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 font-semibold shrink-0 font-mono-num">
          {completedCourses.length} Completed
        </div>
      </div>

      {/* Filter Controls */}
      <div className="glass-card rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topic, platform, or skill (e.g. React, SQL)..."
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="glass-input rounded-xl px-3 py-2.5 bg-slate-900"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat === 'All' ? 'All Domains' : cat}</option>
            ))}
          </select>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="glass-input rounded-xl px-3 py-2.5 bg-slate-900"
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            className="glass-input rounded-xl px-3 py-2.5 bg-slate-900"
          >
            <option value="All">All Pricing</option>
            <option value="Free">Free Courses</option>
            <option value="Paid">Paid Certifications</option>
          </select>
        </div>
      </div>

      {/* Courses Cards Grid */}
      {loading ? (
        <div className="glass-card rounded-2xl p-12 flex items-center justify-center gap-3 text-xs text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
          Loading curated courses...
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-xs text-slate-400">
          No courses match your filters. Try clearing your search or changing category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((c) => {
            const isCompleted = completedCourses.includes(c.title);
            return (
              <div key={c.id || c._id} className="gsap-card glass-card rounded-2xl overflow-hidden flex flex-col justify-between group">
                <div>
                  <div className="h-44 w-full relative overflow-hidden bg-slate-900">
                    <img
                      src={c.thumbnail}
                      alt={c.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-transparent to-transparent opacity-70" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-white text-[10px] font-bold border border-white/10">
                        {c.platform}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        c.priceType === 'Free' ? 'bg-emerald-500/85 text-white' : 'bg-indigo-600/85 text-white'
                      }`}>
                        {c.priceType}
                      </span>
                    </div>
                    <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-md bg-black/70 text-[10px] font-semibold text-slate-200 border border-white/10">
                      {c.level}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        {c.duration}
                      </span>
                      <span className="flex items-center gap-1 font-bold text-amber-400 font-mono-num">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        {c.rating}
                      </span>
                    </div>

                    <h3 className="font-heading font-bold text-base text-white group-hover:text-indigo-300 transition-colors line-clamp-2">
                      {c.title}
                    </h3>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(c.skills || []).map((s, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-slate-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center gap-2">
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 rounded-xl bg-gradient-primary hover:bg-gradient-hover text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all"
                  >
                    <span>Start Learning</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleCourseCompleted(c.title)}
                    title={isCompleted ? 'Completed' : 'Mark Completed'}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="hidden sm:inline">{isCompleted ? 'Done' : 'Complete'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
