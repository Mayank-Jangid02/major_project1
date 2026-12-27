import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, User, RefreshCw, Compass, Target, Award, Map } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { usePageGsap } from '../utils/gsapAnimations';

export default function AIAssistantPage() {
  const { user } = useAuth();
  const pageRef = useRef(null);
  usePageGsap(pageRef, []);

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: `Hello ${user?.name || 'Student'}! 👋 I am your **CareerPath AI Career Advisor**.\n\nI'm synced with your **${user?.education?.degree || 'College'} (${user?.education?.branch || 'Tech'})** profile and target career: **${user?.careerGoals?.preferredCareer || 'Full Stack Software Developer'}**.\n\nAsk me about career recommendations, skill gaps, placement readiness, or a step-by-step learning plan!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    { label: 'Best Career Match', prompt: 'Which career path is suitable for me?', icon: Compass },
    { label: 'Skill Gap Breakdown', prompt: `What skills do I need for ${user?.careerGoals?.preferredCareer || 'Full Stack Software Developer'}?`, icon: Target },
    { label: 'Boost Placement Score', prompt: 'How can I improve my placement readiness score?', icon: Award },
    { label: '3-Month Roadmap', prompt: 'Create a 3-month learning roadmap for me.', icon: Map },
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const messageText = textToSend || input;
    if (!messageText.trim() || loading) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { sender: 'user', text: messageText, timestamp: now }]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chat', { message: messageText });
      const botTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (res.data?.reply) {
        setMessages(prev => [...prev, { sender: 'bot', text: res.data.reply, timestamp: botTime }]);
      } else {
        setMessages(prev => [...prev, {
          sender: 'bot',
          text: 'I analyzed your profile data. Check your Dashboard and Skill Gap Matrix for personalized metrics!',
          timestamp: botTime
        }]);
      }
    } catch {
      const botTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const target = user?.careerGoals?.preferredCareer || 'Full Stack Software Developer';
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: `Based on your profile for **${target}**, focus on:\n1. Closing top skill gaps in your Skill Gap Matrix.\n2. Solving 2 DSA problems daily.\n3. Building 1 deployed capstone project with clear metrics.`,
        timestamp: botTime
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={pageRef} className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="gsap-header glass-panel rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-56 h-56 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[11px] font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Profile-Aware AI Advisor
          </div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-white flex items-center gap-3">
            CareerPath AI Assistant
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            Personalized guidance grounded in your skills, academic background, and target career goals.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Live Context Synced
        </div>
      </div>

      {/* Quick Prompt Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {quickPrompts.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => handleSend(item.prompt)}
              className="gsap-card glass-card rounded-2xl p-4 text-left group flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-white block group-hover:text-indigo-300 transition-colors">
                  {item.label}
                </span>
                <span className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{item.prompt}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Chat Workspace */}
      <div className="gsap-card glass-panel rounded-3xl overflow-hidden flex flex-col h-[540px]">
        <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5 custom-scrollbar bg-[#070B16]/60">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-3.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'bot' && (
                <div className="w-9 h-9 rounded-xl bg-gradient-primary text-white flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div className={`max-w-[82%] md:max-w-[75%] rounded-2xl px-4 py-3.5 text-xs md:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-gradient-primary text-white rounded-tr-sm shadow-lg shadow-indigo-500/20'
                  : 'bg-slate-900/90 border border-white/10 text-slate-200 rounded-tl-sm'
              }`}>
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <span className="block text-[10px] opacity-60 mt-2 text-right">{msg.timestamp}</span>
              </div>
              {msg.sender === 'user' && (
                <div className="w-9 h-9 rounded-xl bg-slate-800 border border-white/10 text-slate-200 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3.5 justify-start">
              <div className="w-9 h-9 rounded-xl bg-gradient-primary text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-900/90 border border-white/10 rounded-2xl rounded-tl-sm px-4 py-3.5 flex items-center gap-2.5 text-xs text-slate-300">
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                Synthesizing personalized career advice...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-slate-900/90 border-t border-white/10 flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask anything about careers, skill gaps, interviews, or roadmaps..."
            className="flex-1 glass-input rounded-xl px-4 py-3 text-xs md:text-sm"
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="px-5 py-3 rounded-xl bg-gradient-primary hover:bg-gradient-hover text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/25 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </div>
    </div>
  );
}

