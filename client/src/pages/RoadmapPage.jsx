import React, { useState, useEffect, useRef } from 'react';
import { Map, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { usePageGsap } from '../utils/gsapAnimations';

export default function RoadmapPage() {
  const { user, updateProfile } = useAuth();
  const [careers, setCareers] = useState([]);
  const [selectedRole, setSelectedRole] = useState(user?.careerGoals?.preferredCareer || 'Full Stack Software Developer');
  const [loading, setLoading] = useState(true);
  const pageRef = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchCareers = async () => {
      setLoading(true);
      try {
        const res = await api.get('/careers');
        if (active && res.data?.careers) {
          setCareers(res.data.careers);
        }
      } catch (err) {
        console.log('Error fetching roadmaps:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchCareers();
    return () => { active = false; };
  }, []);

  usePageGsap(pageRef, [loading, selectedRole]);

  const activeCareer =
    careers.find(c => c.title === selectedRole) ||
    careers[0];

  const completedStages = user?.progress?.completedRoadmapStages || [];

  const toggleStageComplete = async (stageKey) => {
    const exists = completedStages.includes(stageKey);
    const updated = exists
      ? completedStages.filter(k => k !== stageKey)
      : [...completedStages, stageKey];
    await updateProfile({
      progress: {
        ...(user?.progress || {}),
        completedRoadmapStages: updated
      }
    });
  };

  const stages = (activeCareer?.roadmapStages || []).map((st, idx) => {
    const stageKey = `${activeCareer?.id || selectedRole}_stage_${st.stage || idx + 1}`;
    const isCompleted = completedStages.includes(stageKey) || (completedStages.length === 0 && idx === 0);
    const status = isCompleted ? 'Completed' : idx === 1 ? 'In Progress' : 'Upcoming';
    return {
      ...st,
      stageKey,
      status,
      timeframe: st.timeframe || `Weeks ${idx * 4 + 1} - ${(idx + 1) * 4}`
    };
  });

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Header */}
      <div className="gsap-header glass-panel rounded-3xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-white flex items-center gap-3">
              <Map className="w-7 h-7 text-indigo-400" />
              Visual Learning Roadmap
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-2xl">
              Step-by-step milestone progression for <strong className="text-indigo-300">{activeCareer?.title || selectedRole}</strong>. Click any stage to toggle completion.
            </p>
          </div>

          <select
            value={activeCareer?.title || selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="glass-input rounded-xl px-4 py-2.5 text-xs bg-slate-900 font-semibold w-full md:w-72"
          >
            {careers.length > 0 ? (
              careers.map(c => (
                <option key={c.id || c._id} value={c.title}>{c.title}</option>
              ))
            ) : (
              <>
                <option value="Full Stack Software Developer">Full Stack Software Developer</option>
                <option value="Data Analyst">Data Analyst</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Roadmap Step Timeline */}
      {loading ? (
        <div className="glass-card rounded-2xl p-12 flex items-center justify-center gap-3 text-xs text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
          Loading visual roadmap...
        </div>
      ) : stages.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-xs text-slate-400">
          No roadmap stages configured for this career path yet.
        </div>
      ) : (
        <div className="relative max-w-4xl mx-auto space-y-6 py-2">
          {stages.map((node, idx) => {
            const isCompleted = node.status === 'Completed';
            const isInProgress = node.status === 'In Progress';

            return (
              <div key={node.stageKey} className="gsap-card relative flex items-start gap-5 md:gap-6 group">
                {/* Connector Line */}
                {idx < stages.length - 1 && (
                  <div className={`absolute left-6 top-14 -bottom-6 w-0.5 transition-colors ${
                    isCompleted ? 'bg-emerald-500/40' : 'bg-slate-800 group-hover:bg-indigo-500/50'
                  }`} />
                )}

                {/* Node Icon */}
                <button
                  type="button"
                  onClick={() => toggleStageComplete(node.stageKey)}
                  title="Toggle stage completion"
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 border z-10 transition-all cursor-pointer font-mono-num ${
                    isCompleted
                      ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-400 shadow-lg shadow-emerald-500/15'
                      : isInProgress
                        ? 'bg-gradient-primary border-indigo-400 text-white shadow-lg shadow-indigo-500/35'
                        : 'bg-slate-900 border-white/10 text-slate-400 hover:border-indigo-400/50'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : node.stage || idx + 1}
                </button>

                {/* Card */}
                <div className="flex-1 glass-card rounded-2xl p-6">
                  <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                    <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                      isCompleted
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : isInProgress
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                          : 'bg-slate-800 text-slate-400 border border-white/5'
                    }`}>
                      {node.status}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 font-mono-num">
                      <Clock className="w-3.5 h-3.5 text-indigo-400" />
                      {node.timeframe}
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-lg text-white mb-2">
                    Stage {node.stage || idx + 1} — {node.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-4">{node.description}</p>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {(node.skills || []).map((s, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-xs font-semibold text-slate-300">
                          {s}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStageComplete(node.stageKey)}
                      className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                    >
                      {isCompleted ? 'Mark Incomplete' : 'Mark Completed ✓'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
