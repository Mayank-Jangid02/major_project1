import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Search, BookOpen, Map, CheckCircle2, ChevronDown, ChevronUp, Target, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePageGsap } from '../utils/gsapAnimations';

export default function CareerRecPage() {
  const { user, updateProfile } = useAuth();
  const [careers, setCareers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedCareer, setExpandedCareer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [targetStatus, setTargetStatus] = useState('');
  const pageRef = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        const res = await api.get('/careers/recommendations');
        if (active && res.data?.recommendations) {
          setCareers(res.data.recommendations);
        }
      } catch (err) {
        console.log('Error fetching careers:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchRecommendations();
    return () => { active = false; };
  }, [user?.skills?.length, user?.careerGoals?.preferredCareer]);

  usePageGsap(pageRef, [loading, selectedCategory]);

  const categories = ['All', ...Array.from(new Set(careers.map(c => c.category).filter(Boolean)))];

  const filteredCareers = careers.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = (c.title || '').toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q);
    const matchCat = selectedCategory === 'All' || c.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const handleSetTarget = async (careerTitle) => {
    await updateProfile({
      careerGoals: {
        ...(user?.careerGoals || {}),
        preferredCareer: careerTitle
      }
    });
    setTargetStatus(`Target career updated to "${careerTitle}"!`);
    setTimeout(() => setTargetStatus(''), 3000);
  };

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Page Header */}
      <div className="gsap-header glass-panel rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-white flex items-center gap-3">
            <Compass className="w-7 h-7 text-indigo-400" />
            Career Path Recommendations
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-3xl">
            Analyzed against your degree, verified skills, interests, and diagnostic score using multi-vector ML similarity.
          </p>
        </div>
        <div className="px-4 py-2 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-xs text-indigo-300 font-semibold shrink-0">
          Current Target: <strong className="text-white">{user?.careerGoals?.preferredCareer || 'Full Stack Software Developer'}</strong>
        </div>
      </div>

      {targetStatus && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold text-center">
          {targetStatus}
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search career role or keyword..."
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs placeholder-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-gradient-primary text-white shadow-md shadow-indigo-500/25'
                  : 'bg-slate-900/80 border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Career Cards List */}
      {loading ? (
        <div className="glass-card rounded-2xl p-12 flex items-center justify-center gap-3 text-xs text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
          Loading career match rankings...
        </div>
      ) : filteredCareers.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-xs text-slate-400">
          No matching careers found for your current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCareers.map((c, idx) => {
            const keyId = c.id || c._id || idx;
            const isExpanded = expandedCareer === keyId;
            const isTarget = user?.careerGoals?.preferredCareer === c.title;
            return (
              <div key={keyId} className="gsap-card glass-card rounded-2xl p-6 transition-all">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center font-heading font-extrabold text-lg shrink-0 font-mono-num">
                      #{idx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-white/5">
                          {c.category}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          Demand: {c.demand || 'High'}
                        </span>
                        {c.growthRate && (
                          <span className="text-[10px] font-bold text-cyan-400 font-mono-num">
                            Growth: {c.growthRate}
                          </span>
                        )}
                        {isTarget && (
                          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/25 text-indigo-300 border border-indigo-400/40">
                            ★ Active Target
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading font-bold text-xl text-white">{c.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">{c.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 self-end md:self-center">
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Match Score</span>
                      <span className="font-heading font-extrabold text-2xl text-gradient font-mono-num">{c.matchScore}%</span>
                    </div>

                    <button
                      onClick={() => setExpandedCareer(isExpanded ? null : keyId)}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      {isExpanded ? 'Collapse' : 'Deep Dive'}
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Deep-Dive Details */}
                {isExpanded && (
                  <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-bold mb-2 uppercase text-[11px] tracking-wider text-indigo-400">
                          Why This Career Matches Your Profile
                        </h4>
                        <ul className="space-y-2 text-slate-300">
                          {(c.whyMatches || []).map((w, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{w}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {c.salaryRange && (
                        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
                          <div>
                            <span className="text-slate-400 text-[11px] block">Industry Salary Range</span>
                            <span className="font-bold text-white text-sm font-mono-num">
                              ₹{(c.salaryRange.min / 100000).toFixed(1)} LPA — ₹{(c.salaryRange.max / 100000).toFixed(1)} LPA
                            </span>
                          </div>
                          <span className="text-xs font-bold text-emerald-400 font-mono-num">
                            Avg ₹{(c.salaryRange.avg / 100000).toFixed(1)} LPA
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="font-bold mb-2 uppercase text-[11px] tracking-wider text-purple-400">
                          Required Core Skills & Benchmark Levels
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {(c.requiredSkills || []).map((req, i) => (
                            <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-slate-300 text-[11px]">
                              {req.name} <strong className="text-indigo-400 font-mono-num">({req.requiredLevel}%)</strong>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
                        {!isTarget && (
                          <button
                            onClick={() => handleSetTarget(c.title)}
                            className="px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
                          >
                            <Target className="w-4 h-4" />
                            Set as Target Goal
                          </button>
                        )}
                        <Link
                          to="/app/roadmap"
                          className="px-4 py-2.5 rounded-xl bg-gradient-primary text-white font-bold text-xs flex items-center gap-2"
                        >
                          <Map className="w-4 h-4" />
                          Visual Roadmap
                        </Link>
                        <Link
                          to="/app/courses"
                          className="px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-200 font-semibold text-xs flex items-center gap-2"
                        >
                          <BookOpen className="w-4 h-4" />
                          Courses
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
