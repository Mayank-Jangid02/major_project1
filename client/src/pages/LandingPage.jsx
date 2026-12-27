import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Compass,
  Target,
  BarChart3,
  Award,
  Bot,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Star,
  GraduationCap
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { gsap } from '../utils/gsapAnimations';

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState(0);
  const rootRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance timeline
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero-badge', { y: 20, opacity: 0, duration: 0.55, clearProps: 'transform,opacity' })
        .from('.hero-title', { y: 28, opacity: 0, duration: 0.65, clearProps: 'transform,opacity' }, '-=0.3')
        .from('.hero-sub', { y: 20, opacity: 0, duration: 0.55, clearProps: 'transform,opacity' }, '-=0.35')
        .from('.hero-cta', { y: 18, opacity: 0, duration: 0.5, stagger: 0.1, clearProps: 'transform,opacity' }, '-=0.3')
        .from('.hero-stats > div', { y: 16, opacity: 0, duration: 0.45, stagger: 0.08, clearProps: 'transform,opacity' }, '-=0.25')
        .from('.hero-preview', { y: 40, opacity: 0, scale: 0.97, duration: 0.75, clearProps: 'transform,opacity' }, '-=0.35');

      // Ambient floating glow orbs
      gsap.to('.orb-float-1', {
        y: -24,
        x: 14,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
      gsap.to('.orb-float-2', {
        y: 20,
        x: -18,
        duration: 6.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      // Preview bars animation
      gsap.from('.preview-bar', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1,
        stagger: 0.15,
        delay: 0.65,
        ease: 'power2.out',
        clearProps: 'transform'
      });

      // Scroll-triggered sections
      gsap.utils.toArray('.gsap-section').forEach((section) => {
        const cards = section.querySelectorAll('.gsap-stagger-item');
        if (cards.length) {
          gsap.from(cards, {
            y: 30,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: section,
              start: 'top 82%',
              once: true
            }
          });
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const testimonials = [
    {
      name: "Rohan Verma",
      role: "Final Year B.Tech CSE",
      college: "IIT Bombay",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      quote: "CareerPath AI identified my exact skill gap in SQL & System Design. Following the recommended roadmap got me placed as a Full Stack Engineer with 18 LPA!"
    },
    {
      name: "Ananya Sharma",
      role: "Recent Graduate",
      college: "Delhi University",
      image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      quote: "The Job Market Analytics dashboard opened my eyes to the high demand for Data Analysts. The course recommendations were 100% aligned with my level."
    },
    {
      name: "Vikramaditya Nair",
      role: "3rd Year Student",
      college: "BITS Pilani",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      quote: "The AI Career Assistant answers all my doubts instantly. I improved my Placement Readiness score from 55% to 88% in 2 months."
    }
  ];

  const faqs = [
    {
      question: "How does CareerPath AI calculate career match scores?",
      answer: "CareerPath AI uses a multi-vector scoring engine that cross-analyzes your academic background, verified skill levels, diagnostic assessment scores, and career goals against industry role vectors."
    },
    {
      question: "What is the Placement Readiness Score?",
      answer: "The Placement Readiness score is a weighted composite index evaluating your Technical Skills (30%), DSA & Aptitude (20%), Projects (15%), Resume (10%), Communication (10%), and Mock Interview preparation (15%)."
    },
    {
      question: "Can I use CareerPath AI if I am changing my stream or branch?",
      answer: "Yes! The platform is designed for career switchers and students exploring non-traditional domains. It highlights foundational bridge courses and visual roadmaps to close skill gaps systematically."
    },
    {
      question: "Are the course recommendations free or paid?",
      answer: "We aggregate both free high-quality open courses (Coursera Audit, YouTube Masterclasses, edX) and premium certifications (Udemy, AWS, Google Certs) with clear filter toggles."
    }
  ];

  return (
    <div ref={rootRef} className="min-h-screen bg-[#060913] bg-grid-subtle text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-4 lg:px-8 overflow-hidden">
        {/* Glowing Radial Background Orbs */}
        <div className="orb-float-1 absolute top-24 left-1/2 -translate-x-1/2 w-[640px] h-[640px] bg-indigo-600/20 rounded-full blur-[150px] pointer-events-none" />
        <div className="orb-float-2 absolute top-40 right-8 w-[420px] h-[420px] bg-purple-600/15 rounded-full blur-[130px] pointer-events-none" />

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <span className="hero-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Powered by Data Analytics & Machine Learning
          </span>

          <h1 className="hero-title font-heading font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white max-w-5xl mx-auto leading-[1.12]">
            Build Your Career With{' '}
            <span className="text-gradient">Data-Driven Guidance</span>
          </h1>

          <p className="hero-sub mt-6 text-base sm:text-xl text-slate-400 max-w-3xl mx-auto font-normal leading-relaxed">
            Discover the right career path, pinpoint exact skill gaps, follow step-by-step roadmaps, and benchmark your placement readiness — all in one intelligent workspace.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/app/dashboard"
              className="hero-cta w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-primary hover:bg-gradient-hover text-white font-bold text-sm sm:text-base flex items-center justify-center gap-3 shadow-xl shadow-indigo-500/30 transition-transform hover:scale-[1.03]"
            >
              Launch Workspace
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/app/careers"
              className="hero-cta w-full sm:w-auto px-8 py-4 rounded-xl border border-white/15 hover:border-indigo-400/50 bg-white/[0.04] hover:bg-white/[0.08] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition-all"
            >
              <Compass className="w-5 h-5 text-indigo-400" />
              Explore Career Paths
            </Link>
          </div>

          {/* Quick Credibility Stats */}
          <div className="hero-stats mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { value: '7+', label: 'Curated Tech Careers' },
              { value: '50K+', label: 'Market Roles Tracked' },
              { value: '6-Factor', label: 'Placement Index' },
              { value: '24/7', label: 'Profile-Synced AI' },
            ].map((stat, i) => (
              <div key={i} className="glass-card rounded-2xl px-4 py-3.5 text-center">
                <div className="font-heading font-extrabold text-xl sm:text-2xl text-gradient font-mono-num">{stat.value}</div>
                <div className="text-[11px] text-slate-400 font-medium mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Student Career Dashboard Preview Showcase */}
          <div className="hero-preview mt-14 max-w-5xl mx-auto glass-panel rounded-3xl p-4 md:p-6 glow-ring relative overflow-hidden">
            {/* Top Bar Decoration */}
            <div className="flex items-center justify-between px-3 pb-4 border-b border-white/10 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-400/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                <span className="ml-2 font-mono text-[11px] text-slate-400">careerpath.ai/app/dashboard</span>
              </div>
              <span className="bg-emerald-500/15 text-emerald-300 text-[10px] font-bold px-3 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live ML Advisor Active
              </span>
            </div>

            {/* Dashboard Mock Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
              {/* Card 1: Top Recommendation */}
              <div className="glass-card rounded-2xl p-5 text-left">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Top Match</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono-num">
                    91% Match
                  </span>
                </div>
                <h3 className="font-heading font-bold text-lg text-white">Full Stack Software Developer</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">High demand across 45,000+ open enterprise & product roles.</p>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Avg Package</span>
                  <span className="font-bold text-slate-100 font-mono-num">₹14.0 LPA</span>
                </div>
              </div>

              {/* Card 2: Skill Gap Radar */}
              <div className="glass-card rounded-2xl p-5 text-left">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Skill Gap Matrix</span>
                  <span className="text-[11px] font-semibold text-amber-400">Priority Gaps</span>
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-200 font-medium">React.js</span>
                      <span className="text-indigo-400 font-semibold font-mono-num">70% / 90%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800/90 rounded-full overflow-hidden">
                      <div className="preview-bar h-full bg-gradient-primary w-[70%] rounded-full" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-slate-200 font-medium">SQL Queries</span>
                      <span className="text-amber-400 font-semibold font-mono-num">45% / 80%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800/90 rounded-full overflow-hidden">
                      <div className="preview-bar h-full bg-amber-500 w-[45%] rounded-full" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Placement Readiness */}
              <div className="glass-card rounded-2xl p-5 text-left flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Placement Readiness</span>
                    <span className="text-[11px] font-bold text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10">Strong</span>
                  </div>
                  <div className="font-heading font-extrabold text-4xl text-gradient-emerald font-mono-num">78%</div>
                  <p className="text-xs text-slate-400 mt-1.5">Ready for Tier-1 & Product Company Drives</p>
                </div>
                <Link
                  to="/app/readiness"
                  className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-indigo-300 hover:text-indigo-200 font-semibold"
                >
                  <span>View Action Plan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="gsap-section py-20 px-4 lg:px-8 border-t border-white/5 bg-slate-950/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-400 block mb-2">Workflow</span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-white">
              How CareerPath <span className="text-gradient">AI Works</span>
            </h2>
            <p className="mt-3 text-slate-400 text-sm sm:text-base">
              A 4-step intelligent pipeline transforming student profiles into high-paying career outcomes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Student Profiling",
                desc: "Input education background, technical skills, interests, and academic performance.",
                icon: GraduationCap
              },
              {
                step: "02",
                title: "AI Skill Assessment",
                desc: "Take diagnostic quizzes to measure logical aptitude and domain proficiency.",
                icon: Target
              },
              {
                step: "03",
                title: "ML Match & Gap Matrix",
                desc: "Our ML engine compares your profile against industry job requirement vectors.",
                icon: BarChart3
              },
              {
                step: "04",
                title: "Action Roadmap & Prep",
                desc: "Follow curated course recommendations and track your Placement Readiness Score.",
                icon: Award
              }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="gsap-stagger-item glass-card rounded-2xl p-6 relative group">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-3xl font-heading font-extrabold text-indigo-500/25 group-hover:text-indigo-400/60 transition-colors font-mono-num">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-lg text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comprehensive Platform Features Overview */}
      <section className="gsap-section py-20 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-[11px] font-bold uppercase tracking-widest text-purple-400 block mb-2">Capabilities</span>
          <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-white">
            Everything You Need For <span className="text-gradient">Career Excellence</span>
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base">
            All tools integrated into one seamless personalized advisor environment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Career Recommendation System",
              desc: "Analyzes skills, degree, interests, and diagnostic test results to predict top matching careers with match percentages.",
              icon: Compass,
              path: "/app/careers"
            },
            {
              title: "Interactive Skill Gap Matrix",
              desc: "Compare your current skills against industry standard vectors with bar charts and high-priority action items.",
              icon: Target,
              path: "/app/skill-gap"
            },
            {
              title: "Job Market Analytics",
              desc: "Trends, salary brackets, location demand tables, and top fast-growing technical skills.",
              icon: BarChart3,
              path: "/app/job-market"
            },
            {
              title: "Placement Readiness Index",
              desc: "Calculates an aggregated score out of 100 based on Technical, Aptitude, Projects, Resume, and Interview prep.",
              icon: Award,
              path: "/app/readiness"
            },
            {
              title: "Step-Connected Career Roadmap",
              desc: "Stage-by-stage node roadmap guiding you from beginner fundamentals to production projects and interviews.",
              icon: TrendingUp,
              path: "/app/roadmap"
            },
            {
              title: "CareerPath AI Assistant",
              desc: "24/7 AI Advisor that answers questions tailored specifically to your profile and target goals.",
              icon: Bot,
              path: "/app/ai-assistant"
            }
          ].map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div key={idx} className="gsap-stagger-item glass-card rounded-2xl p-7 flex flex-col justify-between group">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mb-5 shadow-lg shadow-indigo-500/25 group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-heading font-bold text-xl text-white mb-2.5">{feature.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>
                <Link
                  to={feature.path}
                  className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-indigo-400 group-hover:text-cyan-300 transition-colors"
                >
                  Explore Feature
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="gsap-section py-20 px-4 lg:px-8 bg-slate-950/60 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 block mb-2">Outcomes</span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-white">
              Loved By <span className="text-gradient">Students Everywhere</span>
            </h2>
            <p className="mt-3 text-slate-400 text-sm sm:text-base">
              Hear how students landed top product roles using CareerPath AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <div key={idx} className="gsap-stagger-item glass-card rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">"{t.quote}"</p>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t border-white/10">
                  <img src={t.image} alt={t.name} className="w-10 h-10 rounded-full object-cover border border-indigo-500/40" />
                  <div>
                    <h4 className="font-heading font-bold text-sm text-white">{t.name}</h4>
                    <p className="text-[11px] text-slate-400">{t.role} • {t.college}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faq" className="gsap-section py-20 px-4 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-white">
            Frequently Asked <span className="text-gradient">Questions</span>
          </h2>
          <p className="mt-3 text-slate-400 text-sm">Everything you need to know about the CareerPath AI platform.</p>
        </div>

        <div className="space-y-3.5">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="gsap-stagger-item glass-card rounded-2xl overflow-hidden transition-all"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between font-heading font-bold text-sm md:text-base text-white hover:text-indigo-300 transition-colors cursor-pointer"
              >
                <span>{faq.question}</span>
                {activeFaq === idx ? <ChevronUp className="w-5 h-5 text-indigo-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
              </button>
              {activeFaq === idx && (
                <div className="px-6 pb-5 text-xs md:text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="gsap-section py-20 px-4 lg:px-8 max-w-6xl mx-auto">
        <div className="gsap-stagger-item glass-panel border border-indigo-500/35 rounded-3xl p-8 md:p-14 text-center relative overflow-hidden bg-gradient-to-r from-indigo-950/60 via-slate-900/90 to-purple-950/60 glow-ring">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <h2 className="font-heading font-extrabold text-3xl sm:text-5xl text-white max-w-3xl mx-auto leading-tight relative z-10">
            Ready to Accelerate Your <span className="text-gradient">Career Path?</span>
          </h2>
          <p className="mt-4 text-slate-300 text-sm sm:text-lg max-w-2xl mx-auto relative z-10">
            Join students making data-driven education decisions and achieving placement success today.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4 relative z-10">
            <Link
              to="/auth?mode=signup"
              className="px-8 py-4 rounded-xl bg-gradient-primary hover:bg-gradient-hover text-white font-bold text-base flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/30 transition-transform hover:scale-105"
            >
              Get Started Free Now
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
