import React, { useState, useEffect, useRef } from 'react';
import { BarChart3, TrendingUp, MapPin, DollarSign, Info, RefreshCw, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import api from '../services/api';
import { usePageGsap } from '../utils/gsapAnimations';

export default function JobMarketPage() {
  const [data, setData] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('Live Sync');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const pageRef = useRef(null);

  const fetchMarketData = async (showBanner = false) => {
    setSyncing(true);
    try {
      const res = await api.get('/jobmarket');
      if (res.data?.data) {
        setData(res.data.data);
        setLastUpdated(res.data.lastUpdated || 'Live Sync');
        if (showBanner) {
          setSyncMsg('Job market analytics synced with backend API.');
          setTimeout(() => setSyncMsg(''), 3000);
        }
      }
    } catch (err) {
      console.log('Using fallback job market data:', err);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchMarketData(false);
  }, []);

  usePageGsap(pageRef, [Boolean(data)]);

  const skillDemandGrowth = data?.skillDemandGrowth || [
    { skill: 'Python', demandCount: 54000, growth: 32 },
    { skill: 'SQL', demandCount: 48000, growth: 28 },
    { skill: 'React.js', demandCount: 42000, growth: 25 },
    { skill: 'AWS Cloud', demandCount: 39000, growth: 35 },
    { skill: 'Machine Learning', demandCount: 31000, growth: 42 },
    { skill: 'Docker / K8s', demandCount: 29000, growth: 29 }
  ];

  const salaryByExperience = (data?.salaryByExperience || [
    { experience: '0-1 Yr', salary: 650000 },
    { experience: '1-3 Yrs', salary: 1050000 },
    { experience: '3-5 Yrs', salary: 1750000 },
    { experience: '5-8 Yrs', salary: 2600000 },
    { experience: '8+ Yrs', salary: 3800000 }
  ]).map(item => ({
    ...item,
    shortLabel: item.experience.replace(/\s*\(.*?\)/g, '')
  }));

  const industryBreakdown = (data?.industryBreakdown || [
    { industry: 'Software & SaaS', percentage: 38 },
    { industry: 'FinTech & Banking', percentage: 24 },
    { industry: 'E-Commerce', percentage: 16 },
    { industry: 'Healthcare Tech', percentage: 12 },
    { industry: 'EdTech & Gaming', percentage: 10 }
  ]).map(item => ({
    name: item.industry || item.name,
    value: item.percentage || item.value
  }));

  const rawLocations = data?.locationDemand || [
    { location: 'Bengaluru', openPositions: 42000, avgSalary: 1450000 },
    { location: 'Hyderabad', openPositions: 28000, avgSalary: 1320000 },
    { location: 'Pune / Mumbai', openPositions: 24000, avgSalary: 1280000 },
    { location: 'NCR (Delhi/Gurugram)', openPositions: 22000, avgSalary: 1350000 },
    { location: 'Remote Global', openPositions: 35000, avgSalary: 1900000 }
  ];

  const filteredLocations = selectedLocation === 'All'
    ? rawLocations
    : rawLocations.filter(l => l.location === selectedLocation);

  const COLORS = ['#6366f1', '#a855f7', '#22d3ee', '#34d399', '#f59e0b'];

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Banner */}
      <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Info className="w-4 h-4 shrink-0 text-cyan-400" />
          <span>
            Showing <strong>Job Market Analytics Dataset</strong> ({lastUpdated}). {syncMsg && <span className="text-emerald-300 font-semibold ml-1 inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> {syncMsg}</span>}
          </span>
        </div>
        <button
          onClick={() => fetchMarketData(true)}
          disabled={syncing}
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[11px] shrink-0 flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Sync Live Data'}
        </button>
      </div>

      {/* Header */}
      <div className="gsap-header glass-panel rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-white flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-indigo-400" />
            Job Market & Salary Analytics
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-3xl">
            Insights into hiring demand, fastest-growing technical skills, salary progression curves, and hub opportunity density.
          </p>
        </div>

        <select
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
          className="glass-input rounded-xl px-4 py-2.5 text-xs bg-slate-900 font-semibold"
        >
          <option value="All">All Hiring Hubs</option>
          {rawLocations.map((loc, idx) => (
            <option key={idx} value={loc.location}>{loc.location}</option>
          ))}
        </select>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Demanded Skills Bar Chart */}
        <div className="gsap-card glass-card rounded-2xl p-6">
          <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Top In-Demand Skills & Open Jobs
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillDemandGrowth}>
                <XAxis dataKey="skill" stroke="#94a3b8" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="demandCount" name="Active Open Positions" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Salary Progression Line Chart */}
        <div className="gsap-card glass-card rounded-2xl p-6">
          <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-amber-400" />
            Salary Range by Experience Level (INR/yr)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salaryByExperience}>
                <XAxis dataKey="shortLabel" stroke="#94a3b8" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <YAxis stroke="#94a3b8" tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip
                  formatter={(value) => [`₹${(value / 100000).toFixed(2)} LPA`, 'Average Package']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 10, fontSize: 12 }}
                />
                <Line type="monotone" dataKey="salary" stroke="#22d3ee" strokeWidth={3} dot={{ r: 5, fill: '#22d3ee' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Industry Breakdown & Location Demand */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="gsap-card glass-card rounded-2xl p-6">
          <h3 className="font-heading font-bold text-base text-white mb-4">Hiring Share by Industry Sector</h3>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={industryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {industryBreakdown.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => [`${val}%`, 'Share']} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 10, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Location Table */}
        <div className="gsap-card glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-pink-400" />
              Geographic & Remote Job Opportunities
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 uppercase font-semibold">
                    <th className="py-2.5 px-3">Location Hub</th>
                    <th className="py-2.5 px-3 text-right">Openings</th>
                    <th className="py-2.5 px-3 text-right">Avg Package</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {filteredLocations.map((loc, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.04]">
                      <td className="py-3 px-3 font-semibold text-white">{loc.location}</td>
                      <td className="py-3 px-3 text-right text-indigo-400 font-bold font-mono-num">
                        {typeof loc.openPositions === 'number' ? `${loc.openPositions.toLocaleString()}+` : loc.openPositions}
                      </td>
                      <td className="py-3 px-3 text-right text-emerald-400 font-bold font-mono-num">
                        {typeof loc.avgSalary === 'number' ? `₹${(loc.avgSalary / 100000).toFixed(1)} LPA` : loc.avgSalary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
