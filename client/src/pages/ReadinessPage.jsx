import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, AlertTriangle, ArrowRight, FileText, Check, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { usePageGsap } from '../utils/gsapAnimations';

export default function ReadinessPage() {
  const { user, updateProfile } = useAuth();
  const [readiness, setReadiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resumeUrl, setResumeUrl] = useState(user?.resumeLink || '');
  const [savingResume, setSavingResume] = useState(false);
  const [resumeMsg, setResumeMsg] = useState('');
  const pageRef = useRef(null);

  const fetchReadiness = async () => {
    setLoading(true);
    try {
      const res = await api.get('/user/readiness');
      if (res.data?.success) {
        setReadiness(res.data);
      }
    } catch (err) {
      console.log('Error fetching readiness:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReadiness();
  }, [user?.resumeLink, user?.skills?.length, user?.projects?.length]);

  usePageGsap(pageRef, [loading]);

  const handleSaveResume = async (e) => {
    e.preventDefault();
    setSavingResume(true);
    await updateProfile({ resumeLink: resumeUrl.trim() });
    await fetchReadiness();
    setSavingResume(false);
    setResumeMsg('ATS Resume link updated & readiness score recalculated!');
    setTimeout(() => setResumeMsg(''), 3500);
  };

  const readinessScore = readiness?.overallReadiness ?? 74;
  const statusLabel =
    readinessScore >= 80 ? 'EXCELLENT' :
    readinessScore >= 65 ? 'HIGH READINESS' :
    'BUILDING MOMENTUM';

  const breakdown = readiness?.breakdown
    ? [
        { name: 'Technical Skills (30%)', score: readiness.breakdown.technicalSkills, color: 'bg-indigo-500' },
        { name: 'DSA & Aptitude (20%)', score: readiness.breakdown.aptitudeDSA, color: 'bg-purple-500' },
        { name: 'Projects & Portfolio (15%)', score: readiness.breakdown.projects, color: 'bg-amber-500' },
        { name: 'ATS Resume (10%)', score: readiness.breakdown.resume, color: 'bg-emerald-500' },
        { name: 'Communication (10%)', score: readiness.breakdown.communication, color: 'bg-sky-500' },
        { name: 'Interview Prep (15%)', score: readiness.breakdown.interviewPrep, color: 'bg-pink-500' }
      ]
    : [];

  const strengths = readiness?.strengths || ['Solid technical foundation across your core domain.'];
  const areasToImprove = readiness?.areasToImprove || ['Keep building deployed projects and solving DSA problems.'];
  const actionPlan = readiness?.recommendedActions || ['Participate in 2 mock technical interview sessions.'];

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Header */}
      <div className="gsap-header glass-panel border border-emerald-500/30 rounded-3xl p-6 md:p-8 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/35 glow-ring">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold uppercase tracking-wider mb-2.5 inline-block">
              Placement Readiness Module
            </span>
            <h1 className="font-heading font-extrabold text-2xl md:text-4xl text-white">
              Placement Readiness Score:{' '}
              <span className="gsap-count text-gradient-emerald font-mono-num" data-target={readinessScore} data-suffix="%">
                {readinessScore}%
              </span>
            </h1>
            <p className="text-xs md:text-sm text-slate-300 mt-1.5 max-w-xl">
              Calculated dynamically from your verified skills, diagnostic aptitude, portfolio projects, and ATS resume status.
            </p>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-emerald-500/40 text-center min-w-[170px]">
            <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Status Rating</span>
            <span className="font-heading font-extrabold text-lg text-emerald-400 tracking-wide">{statusLabel}</span>
          </div>
        </div>
      </div>

      {loading && !readiness ? (
        <div className="glass-card rounded-2xl p-12 flex items-center justify-center gap-3 text-xs text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
          Evaluating placement readiness index...
        </div>
      ) : (
        <>
          {/* Weighted Category Sliders */}
          <div className="gsap-card glass-card rounded-2xl p-6">
            <h3 className="font-heading font-bold text-lg text-white mb-4">Readiness Evaluation Breakdown</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {breakdown.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900/85 border border-white/10 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-200">{item.name}</span>
                    <span className="font-bold text-white font-mono-num">{item.score}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`gsap-bar h-full ${item.color} rounded-full`} style={{ width: `${item.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resume Quick Sync */}
          <form onSubmit={handleSaveResume} className="gsap-card glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-heading font-bold text-sm text-white">ATS Resume Verification (+10% Weight)</h4>
                <p className="text-xs text-slate-400 mt-0.5">Add your Google Drive, GitHub, or Portfolio PDF resume URL to boost your ATS Resume score.</p>
                {resumeMsg && <span className="text-xs text-emerald-400 font-semibold mt-1 block">{resumeMsg}</span>}
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <input
                type="url"
                value={resumeUrl}
                onChange={(e) => setResumeUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="flex-1 md:w-72 glass-input rounded-xl px-3.5 py-2.5 text-xs"
              />
              <button
                type="submit"
                disabled={savingResume}
                className="px-4 py-2.5 rounded-xl bg-gradient-primary hover:bg-gradient-hover text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                {savingResume ? 'Saving...' : 'Verify Link'}
              </button>
            </div>
          </form>

          {/* Strengths & Areas to Improve */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="gsap-card glass-card rounded-2xl p-6 border-emerald-500/25 bg-emerald-950/15">
              <h3 className="font-heading font-bold text-lg text-white mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Key Verified Strengths
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-300">
                {strengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="gsap-card glass-card rounded-2xl p-6 border-amber-500/25 bg-amber-950/15">
              <h3 className="font-heading font-bold text-lg text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                Areas Requiring Improvement
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-300">
                {areasToImprove.map((area, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommended Action Items Plan */}
          <div className="gsap-card glass-card rounded-2xl p-6">
            <h3 className="font-heading font-bold text-lg text-white mb-4">Recommended Placement Action Plan</h3>
            <div className="space-y-3">
              {actionPlan.map((action, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900/85 border border-white/10 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-600/30 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0 font-mono-num">
                    {idx + 1}
                  </span>
                  <p className="text-xs text-slate-200 font-medium pt-0.5">{action}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
