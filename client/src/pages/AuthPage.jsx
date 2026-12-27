import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Sparkles, Mail, Lock, User, ArrowRight, ShieldCheck, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { gsap } from '../utils/gsapAnimations';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, register, loading, user } = useAuth();
  const cardRef = useRef(null);
  const justRegisteredRef = useRef(false);

  const [mode, setMode] = useState(searchParams.get('mode') === 'signup' ? 'signup' : 'login');
  const [forgotModal, setForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    degree: 'B.Tech / B.E.',
    branch: 'Computer Science',
    year: '3rd Year',
    college: '',
    gradYear: '2026'
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.auth-card', {
        y: 28,
        opacity: 0,
        scale: 0.98,
        duration: 0.6,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }, cardRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (searchParams.get('mode')) {
      setMode(searchParams.get('mode') === 'signup' ? 'signup' : 'login');
    }
  }, [searchParams]);

  useEffect(() => {
    if (user && !loading && !justRegisteredRef.current) {
      navigate('/app/dashboard', { replace: true });
    }
  }, [user, loading, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'login') {
      const res = await login(formData.email, formData.password);
      if (res.success) {
        navigate('/app/dashboard');
      } else {
        setErrorMsg(res.message || 'Login failed. Please check credentials.');
      }
    } else {
      if (!formData.name || !formData.email || !formData.password) {
        setErrorMsg('Please fill in all required registration fields.');
        return;
      }
      justRegisteredRef.current = true;
      const res = await register(formData);
      if (res.success) {
        navigate('/onboarding');
      } else {
        justRegisteredRef.current = false;
        setErrorMsg(res.message || 'Registration failed.');
      }
    }
  };

  const handleDemoLogin = async (role) => {
    setErrorMsg('');
    const creds = role === 'admin'
      ? { email: 'admin@careerpath.ai', password: 'admin123' }
      : { email: 'student@example.com', password: 'password123' };
    const res = await login(creds.email, creds.password);
    if (res.success) {
      navigate(role === 'admin' ? '/app/admin' : '/app/dashboard');
    } else {
      setErrorMsg(res.message || 'Demo login failed.');
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/forgot-password', { email: forgotEmail });
      setForgotMsg(res.data?.message || `Instructions sent to ${forgotEmail}. Check your inbox.`);
    } catch {
      setForgotMsg(`Instructions sent to ${forgotEmail}. Check your inbox.`);
    }
  };

  return (
    <div ref={cardRef} className="min-h-screen bg-[#060913] bg-grid-subtle flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] bg-indigo-600/18 rounded-full blur-[150px] pointer-events-none" />

      <div className="auth-card w-full max-w-xl glass-panel rounded-3xl p-6 sm:p-10 glow-ring relative z-10">
        {/* Header Logo */}
        <div className="text-center mb-7">
          <Link to="/" className="inline-flex items-center gap-3 group mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-extrabold text-2xl text-white">
              CareerPath <span className="text-gradient">AI</span>
            </span>
          </Link>
          <h2 className="font-heading font-bold text-xl text-white">
            {mode === 'login' ? 'Welcome Back, Student' : 'Create Your Student Profile'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {mode === 'login'
              ? 'Access your personalized career match, skill gaps, and placement score'
              : 'Build your data-driven education & career roadmap'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1 bg-slate-900/90 rounded-xl border border-white/10 mb-6 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(''); }}
            className={`py-2.5 rounded-lg transition-all cursor-pointer ${mode === 'login' ? 'bg-gradient-primary text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setErrorMsg(''); }}
            className={`py-2.5 rounded-lg transition-all cursor-pointer ${mode === 'signup' ? 'bg-gradient-primary text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Register Account
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs text-center font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Alex Johnson"
                  className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs placeholder-slate-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="student@example.com"
                className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs placeholder-slate-500"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold text-slate-300">Password *</label>
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => setForgotModal(true)}
                  className="text-[11px] text-indigo-400 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs placeholder-slate-500"
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div className="pt-3 border-t border-white/10 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 block">
                Education Profile
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Degree Level</label>
                  <select
                    name="degree"
                    value={formData.degree}
                    onChange={handleChange}
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs bg-slate-900"
                  >
                    <option value="B.Tech / B.E.">B.Tech / B.E.</option>
                    <option value="B.Sc / BCA">B.Sc / BCA</option>
                    <option value="M.Tech / M.E.">M.Tech / M.E.</option>
                    <option value="MCA / M.Sc">MCA / M.Sc</option>
                    <option value="MBA / BBA">MBA / BBA</option>
                    <option value="Other Degree">Other Degree</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Branch / Stream</label>
                  <input
                    type="text"
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    placeholder="Computer Science, IT..."
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs placeholder-slate-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">College / University</label>
                  <input
                    type="text"
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    placeholder="e.g. NIT / University"
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs placeholder-slate-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Graduation Year</label>
                  <select
                    name="gradYear"
                    value={formData.gradYear}
                    onChange={handleChange}
                    className="w-full glass-input rounded-xl px-3 py-2 text-xs bg-slate-900"
                  >
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                    <option value="2028">2028</option>
                    <option value="Graduated">Already Graduated</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-primary hover:bg-gradient-hover text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 transition-all mt-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Processing...' : (mode === 'login' ? 'Sign In to Dashboard' : 'Continue to Skill Assessment')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="mt-6 pt-5 border-t border-white/10 space-y-3">
          <span className="block text-[11px] text-center uppercase tracking-wider font-bold text-slate-400">
            Instant Demo Access
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleDemoLogin('student')}
              className="py-2.5 px-3 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" />
              Demo Student
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin')}
              className="py-2.5 px-3 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Demo Admin
            </button>
          </div>
          <p className="text-center text-[11px] text-slate-500">
            Student: <span className="font-mono text-slate-300">student@example.com</span> / <span className="font-mono text-slate-300">password123</span>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel rounded-2xl p-6 text-left">
            <h3 className="font-heading font-bold text-lg text-white mb-2">Reset Password</h3>
            <p className="text-xs text-slate-400 mb-4">Enter your student email address to receive password recovery instructions.</p>
            {forgotMsg ? (
              <div className="p-3 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-4 border border-emerald-500/30">
                {forgotMsg}
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-3">
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full glass-input rounded-xl px-3.5 py-2.5 text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-primary text-white font-semibold text-xs cursor-pointer"
                >
                  Send Reset Link
                </button>
              </form>
            )}
            <button
              onClick={() => { setForgotModal(false); setForgotMsg(''); }}
              className="mt-3 w-full py-2 rounded-xl border border-white/10 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
