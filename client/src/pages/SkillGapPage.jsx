import React, { useState, useEffect, useRef } from 'react';
import { Target, ArrowRight, BookOpen, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { usePageGsap } from '../utils/gsapAnimations';

export default function SkillGapPage() {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [selectedRole, setSelectedRole] = useState(user?.careerGoals?.preferredCareer || 'Full Stack Software Developer');
  const [loading, setLoading] = useState(true);
  const pageRef = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchGaps = async () => {
      setLoading(true);
      try {
        const res = await api.get('/careers/recommendations');
        if (active && res.data?.recommendations) {
          setRecommendations(res.data.recommendations);
        }
      } catch (err) {
        console.log('Error fetching skill gaps:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchGaps();
    return () => { active = false; };
  }, [user?.skills?.length]);

  usePageGsap(pageRef, [loading, selectedRole]);

  const activeCareer =
    recommendations.find(c => c.title === selectedRole) ||
    recommendations[0];

  const gapData = activeCareer?.skillGaps?.length
    ? activeCareer.skillGaps
    : [
        {
          skill: 'React',
          current: 70,
          required: 90,
          gap: 20,
          priority: 'Medium',
          actionSteps: [
            'Complete React 18 Advanced Hooks & Redux Toolkit',
            'Build 2 real-world React projects (Dashboard & E-Commerce)'
          ]
        },
        {
          skill: 'SQL',
          current: 45,
          required: 80,
          gap: 35,
          priority: 'High',
          actionSteps: [
            'Master SQL Joins, Window Functions, and Indexing',
            'Practice 30 complex analytical queries on LeetCode SQL'
          ]
        }
      ];

  const chartData = gapData.map(g => ({
    skill: g.skill.length > 16 ? g.skill.slice(0, 15) + '…' : g.skill,
    current: g.current,
    required: g.required
  }));

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Header */}
      <div className="gsap-header glass-panel rounded-3xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-white flex items-center gap-3">
              <Target className="w-7 h-7 text-purple-400" />
              Skill Gap Analysis Matrix
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-2xl">
              Comparing your verified skill proficiencies against target industry standards for <strong className="text-indigo-300">{activeCareer?.title || selectedRole}</strong>.
            </p>
          </div>

          <div className="w-full md:w-auto">
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1.5">Select Target Career</label>
            <select
              value={activeCareer?.title || selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="glass-input rounded-xl px-4 py-2.5 text-xs bg-slate-900 w-full md:w-72 font-semibold"
            >
              {recommendations.length > 0 ? (
                recommendations.map(c => (
                  <option key={c.id || c._id} value={c.title}>
                    {c.title} ({c.matchScore}% Match)
                  </option>
                ))
              ) : (
                <>
                  <option value="Full Stack Software Developer">Full Stack Software Developer</option>
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                  <option value="Cloud & DevOps Engineer">Cloud & DevOps Engineer</option>
                </>
              )}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl p-12 flex items-center justify-center gap-3 text-xs text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
          Analyzing skill vectors for {selectedRole}...
        </div>
      ) : (
        <>
          {/* Bar Chart Overview */}
          <div className="gsap-card glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-lg text-white">Skill Benchmark Comparison (Student vs Industry)</h3>
              <Link to="/app/assessment" className="text-xs text-indigo-400 hover:underline font-semibold">
                Update My Skills →
              </Link>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="skill" stroke="#94a3b8" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 10, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="current" name="Current Proficiency" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="required" name="Industry Requirement" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Actionable Gap Cards */}
          <div className="space-y-4">
            <h3 className="font-heading font-bold text-xl text-white">Personalized Action Plans</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gapData.map((item, idx) => {
                const steps = item.actionSteps || [item.recommendation];
                return (
                  <div key={idx} className="gsap-card glass-card rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-heading font-bold text-base text-white">{item.skill}</h4>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          item.priority === 'High'
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : item.priority === 'Medium'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          Priority: {item.priority}
                        </span>
                      </div>

                      {/* Progress Bar comparison */}
                      <div className="space-y-2 mb-4 text-xs">
                        <div className="flex justify-between font-semibold">
                          <span className="text-slate-400">Current: <strong className="text-indigo-400 font-mono-num">{item.current}%</strong></span>
                          <span className="text-slate-400">Target: <strong className="text-cyan-400 font-mono-num">{item.required}%</strong></span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden flex">
                          <div className="gsap-bar bg-gradient-primary h-full" style={{ width: `${Math.min(100, item.current)}%` }} />
                          {item.gap > 0 && (
                            <div className="bg-amber-500/35 h-full" style={{ width: `${Math.min(100 - item.current, item.gap)}%` }} />
                          )}
                        </div>
                        <span className={`text-[11px] font-bold block text-right font-mono-num ${item.gap > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {item.gap > 0 ? `Gap to Close: -${item.gap}%` : 'Benchmark Met ✓'}
                        </span>
                      </div>

                      {/* Action steps */}
                      <div className="pt-3 border-t border-white/10">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Recommended Action Steps</span>
                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {steps.map((step, sIdx) => (
                            <li key={sIdx} className="flex items-start gap-2">
                              <ArrowRight className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-end">
                      <Link
                        to="/app/courses"
                        className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Find Related Courses →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
