import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Compass,
  Target,
  Award,
  ArrowRight,
  BookOpen,
  BarChart3,
  Bot,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip, Legend } from 'recharts';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AIChatModal from '../components/AIChatModal';
import { usePageGsap } from '../utils/gsapAnimations';

export default function DashboardPage() {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [readiness, setReadiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const pageRef = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [recRes, readyRes] = await Promise.allSettled([
          api.get('/careers/recommendations'),
          api.get('/user/readiness')
        ]);

        if (!active) return;

        if (recRes.status === 'fulfilled' && recRes.value.data?.recommendations) {
          setRecommendations(recRes.value.data.recommendations);
        }
        if (readyRes.status === 'fulfilled' && readyRes.value.data?.success) {
          setReadiness(readyRes.value.data);
        }
      } catch (err) {
        console.log('Dashboard fallback mode:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchDashboardData();
    return () => { active = false; };
  }, [user?._id, user?.careerGoals?.preferredCareer, user?.skills?.length]);

  usePageGsap(pageRef, [loading, recommendations.length]);

  // Fallback list if API is unreachable
  const displayRecs = recommendations.length > 0 ? recommendations : [
    {
      id: 'car_fullstack',
      title: 'Full Stack Software Developer',
      matchScore: 86,
      salaryRange: { min: 800000, max: 2400000, avg: 1400000 },
      demand: 'Very High',
      growthRate: '+24% YoY',
      whyMatches: ['Strong proficiency in modern JavaScript/React.', 'High quantitative assessment score.'],
      skillGaps: [
        { skill: 'React', current: 70, required: 90, gap: 20, priority: 'Medium' },
        { skill: 'Node.js', current: 20, required: 85, gap: 65, priority: 'High' },
        { skill: 'SQL', current: 45, required: 80, gap: 35, priority: 'High' },
        { skill: 'DSA', current: 65, required: 85, gap: 20, priority: 'Medium' }
      ]
    }
  ];

  // Find preferred career or top recommendation for skill radar & gaps
  const preferredTitle = user?.careerGoals?.preferredCareer;
  const focusCareer =
    displayRecs.find(c => preferredTitle && c.title.toLowerCase() === preferredTitle.toLowerCase()) ||
    displayRecs[0];

  const topMatchScore = displayRecs[0]?.matchScore || 82;
  const overallReadiness = readiness?.overallReadiness || 74;

  const skillGaps = (focusCareer?.skillGaps || []).slice(0, 5);
  const chartData = skillGaps.length > 0
    ? skillGaps.map(g => ({
        skill: g.skill.length > 14 ? g.skill.slice(0, 13) + '…' : g.skill,
        Current: g.current,
        Required: g.required
      }))
    : (user?.skills || []).slice(0, 6).map(s => ({
        skill: s.name,
        Current: s.score || 60,
        Required: 85
      }));

  const breakdownItems = readiness?.breakdown
    ? [
        { label: 'Technical Skills (30%)', score: readiness.breakdown.technicalSkills, color: 'bg-indigo-500' },
        { label: 'DSA & Aptitude (20%)', score: readiness.breakdown.aptitudeDSA, color: 'bg-purple-500' },
        { label: 'Projects (15%)', score: readiness.breakdown.projects, color: 'bg-amber-500' },
        { label: 'Resume (10%)', score: readiness.breakdown.resume, color: 'bg-emerald-500' },
        { label: 'Communication (10%)', score: readiness.breakdown.communication, color: 'bg-sky-500' },
        { label: 'Interview Prep (15%)', score: readiness.breakdown.interviewPrep, color: 'bg-pink-500' }
      ]
    : [
        { label: 'Technical Skills (30%)', score: 65, color: 'bg-indigo-500' },
        { label: 'DSA & Aptitude (20%)', score: 72, color: 'bg-purple-500' },
        { label: 'Projects (15%)', score: 65, color: 'bg-amber-500' },
        { label: 'Resume (10%)', score: 40, color: 'bg-emerald-500' },
        { label: 'Communication (10%)', score: 85, color: 'bg-sky-500' },
        { label: 'Interview Prep (15%)', score: 72, color: 'bg-pink-500' }
      ];

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Student Profile Header Banner */}
      <div className="gsap-header glass-panel border border-indigo-500/30 rounded-3xl p-6 md:p-8 relative overflow-hidden bg-gradient-to-r from-indigo-950/50 via-slate-900/90 to-slate-950/90 glow-ring">
        <div className="absolute -right-24 -top-24 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Personalized Advisor Dashboard
              </span>
              <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {loading ? 'Syncing live analytics...' : 'Live API Synced'}
              </span>
            </div>
            <h1 className="font-heading font-extrabold text-2xl md:text-4xl text-white">
              Welcome Back, <span className="text-gradient">{user?.name || 'Alex'}</span>!
            </h1>
            <p className="text-xs md:text-sm text-slate-300 mt-1.5 max-w-2xl">
              {user?.education?.degree || 'B.Tech'} in {user?.education?.branch || 'Computer Science'} • Target Goal:{' '}
              <strong className="text-indigo-300">{user?.careerGoals?.preferredCareer || 'Full Stack Software Developer'}</strong>
            </p>
          </div>

          {/* Aggregate Match & Readiness Badges */}
          <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto">
            <div className="glass-card p-4 rounded-2xl border border-indigo-500/25 text-center flex-1 sm:min-w-[130px]">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Top Career Match</span>
              <span
                className="gsap-count font-heading font-extrabold text-3xl text-gradient font-mono-num"
                data-target={topMatchScore}
                data-suffix="%"
              >
                {topMatchScore}%
              </span>
            </div>
            <div className="glass-card p-4 rounded-2xl border border-emerald-500/30 text-center flex-1 sm:min-w-[130px]">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Placement Ready</span>
              <span
                className="gsap-count font-heading font-extrabold text-3xl text-gradient-emerald font-mono-num"
                data-target={overallReadiness}
                data-suffix="%"
              >
                {overallReadiness}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Career Match Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-heading font-bold text-xl text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-400" />
              Recommended Career Paths
            </h2>
            <p className="text-xs text-slate-400">Ranked by multi-vector ML similarity against your profile</p>
          </div>
          <Link to="/app/careers" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
            View All Paths <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && recommendations.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 flex items-center justify-center gap-3 text-xs text-slate-400">
            <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
            Computing personalized career recommendations...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayRecs.slice(0, 4).map((career, idx) => (
              <div key={career.id || idx} className="gsap-card glass-card rounded-2xl p-5 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Rank #{idx + 1}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold font-mono-num">
                      {career.matchScore}% Match
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-white group-hover:text-indigo-300 transition-colors">
                    {career.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {career.whyMatches ? career.whyMatches[0] : 'High alignment with your skills and goals.'}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium font-mono-num">
                    Avg: ₹{((career.salaryRange?.avg || 1200000) / 100000).toFixed(1)} LPA
                  </span>
                  <Link
                    to="/app/careers"
                    className="p-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600 hover:text-white transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Analytics Grid: Radar Chart + Skill Gap Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skill Radar Overview */}
        <div className="gsap-card glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                Skill Level vs Required Benchmark
              </h3>
              <p className="text-[11px] text-slate-400">Role: {focusCareer?.title}</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={chartData}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis dataKey="skill" stroke="#94a3b8" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar name="Current Skill" dataKey="Current" stroke="#6366f1" fill="#6366f1" fillOpacity={0.5} />
                <Radar name="Required Level" dataKey="Required" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.2} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 10, fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Gap Table */}
        <div className="gsap-card glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-400" />
                Skill Gap Matrix
              </h3>
              <Link to="/app/skill-gap" className="text-xs text-indigo-400 hover:underline font-semibold">
                Full Analysis →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3">Skill</th>
                    <th className="py-2.5 px-3 text-right">Current</th>
                    <th className="py-2.5 px-3 text-right">Required</th>
                    <th className="py-2.5 px-3 text-right">Gap</th>
                    <th className="py-2.5 px-3 text-center">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {skillGaps.map((g, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3 px-3 font-semibold text-white">{g.skill}</td>
                      <td className="py-3 px-3 text-right text-indigo-400 font-mono-num">{g.current}%</td>
                      <td className="py-3 px-3 text-right text-slate-300 font-mono-num">{g.required}%</td>
                      <td className="py-3 px-3 text-right font-bold text-amber-400 font-mono-num">
                        {g.gap > 0 ? `-${g.gap}%` : '0%'}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          g.priority === 'High'
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : g.priority === 'Medium'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {g.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10">
            <Link
              to="/app/courses"
              className="w-full py-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Get Recommended Courses For Skill Gaps
            </Link>
          </div>
        </div>
      </div>

      {/* Placement Readiness Breakdown */}
      <div className="gsap-card glass-card rounded-2xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-400" />
              Placement Readiness Evaluation (Overall: {overallReadiness}%)
            </h3>
            <p className="text-xs text-slate-400">Weighted scoring across 6 key campus placement factors</p>
          </div>
          <Link
            to="/app/readiness"
            className="px-4 py-2 rounded-xl bg-gradient-primary hover:bg-gradient-hover text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-indigo-500/25"
          >
            Placement Action Plan →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {breakdownItems.map((item, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-slate-900/85 border border-white/10">
              <span className="text-[10px] font-semibold text-slate-400 block mb-1 truncate">{item.label}</span>
              <div className="font-heading font-extrabold text-xl text-white mb-2 font-mono-num">{item.score}%</div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className={`gsap-bar h-full ${item.color} rounded-full`} style={{ width: `${item.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating AI Chat Assistant Quick Button */}
      <button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 px-4 py-3.5 rounded-full bg-gradient-primary hover:bg-gradient-hover text-white shadow-2xl shadow-indigo-500/45 hover:scale-105 transition-transform flex items-center gap-2.5 border border-indigo-400/40 cursor-pointer"
      >
        <Bot className="w-5 h-5 animate-pulse" />
        <span className="font-heading font-bold text-xs hidden md:inline">Ask AI Advisor</span>
      </button>

      <AIChatModal isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}
