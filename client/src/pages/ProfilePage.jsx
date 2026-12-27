import React, { useState, useEffect, useRef } from 'react';
import { Mail, Award, FileText, Plus, Edit2, Check, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePageGsap } from '../utils/gsapAnimations';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const pageRef = useRef(null);
  usePageGsap(pageRef, []);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    degree: user?.education?.degree || 'B.Tech',
    branch: user?.education?.branch || 'Computer Science',
    year: user?.education?.year || '3rd Year',
    college: user?.education?.college || 'National Institute of Technology',
    preferredCareer: user?.careerGoals?.preferredCareer || 'Full Stack Software Developer',
    resumeLink: user?.resumeLink || ''
  });

  const [newSkill, setNewSkill] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        degree: user.education?.degree || 'B.Tech',
        branch: user.education?.branch || 'Computer Science',
        year: user.education?.year || '3rd Year',
        college: user.education?.college || 'National Institute of Technology',
        preferredCareer: user.careerGoals?.preferredCareer || 'Full Stack Software Developer',
        resumeLink: user.resumeLink || ''
      });
    }
  }, [user]);

  const showSaved = (msg) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await updateProfile({
      name: formData.name,
      education: {
        ...(user?.education || {}),
        degree: formData.degree,
        branch: formData.branch,
        year: formData.year,
        college: formData.college
      },
      careerGoals: {
        ...(user?.careerGoals || {}),
        preferredCareer: formData.preferredCareer
      },
      resumeLink: formData.resumeLink
    });

    showSaved('Profile updated and synced to server!');
    setIsEditing(false);
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    const score = newSkillLevel === 'Advanced' ? 95 : newSkillLevel === 'Intermediate' ? 70 : 40;
    const updatedSkills = [...(user?.skills || []), { name: newSkill.trim(), level: newSkillLevel, score }];
    await updateProfile({ skills: updatedSkills });
    setNewSkill('');
    showSaved(`Added skill "${newSkill.trim()}"!`);
  };

  const handleRemoveSkill = async (skillName) => {
    const updatedSkills = (user?.skills || []).filter(s => s.name !== skillName);
    await updateProfile({ skills: updatedSkills });
    showSaved(`Removed skill "${skillName}".`);
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    if (!newProjTitle.trim()) return;
    const updatedProjects = [
      ...(user?.projects || []),
      { title: newProjTitle.trim(), description: newProjDesc.trim() || 'Full-stack capstone project', techStack: [] }
    ];
    await updateProfile({ projects: updatedProjects });
    setNewProjTitle('');
    setNewProjDesc('');
    showSaved(`Added project "${newProjTitle.trim()}"!`);
  };

  return (
    <div ref={pageRef} className="space-y-6 max-w-5xl mx-auto">
      {/* Header Profile Card */}
      <div className="gsap-header glass-panel rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-primary text-white font-extrabold text-2xl flex items-center justify-center border border-indigo-400/50 shadow-xl shadow-indigo-500/30 shrink-0">
              {user?.name ? user.name[0].toUpperCase() : 'S'}
            </div>
            <div>
              <h1 className="font-heading font-extrabold text-2xl text-white flex items-center gap-2 flex-wrap">
                {user?.name || 'Alex Johnson'}
                <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {user?.role || 'student'} Account
                </span>
              </h1>
              <p className="text-xs text-slate-300 mt-1 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                {user?.email || 'student@example.com'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {user?.education?.degree || 'B.Tech'} in {user?.education?.branch || 'Computer Science'} • {user?.education?.college || 'National Institute of Technology'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white flex items-center gap-2 transition-all cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
            {isEditing ? 'Cancel Editing' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30 text-center">
          {savedMsg}
        </div>
      )}

      {isEditing ? (
        <form onSubmit={handleSave} className="gsap-card glass-card rounded-2xl p-6 space-y-4">
          <h3 className="font-heading font-bold text-lg text-white mb-2">Edit Profile & Academic Background</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Degree Program</label>
              <input
                type="text"
                value={formData.degree}
                onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Branch / Stream</label>
              <input
                type="text"
                value={formData.branch}
                onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">College / University</label>
              <input
                type="text"
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Career Goal</label>
              <input
                type="text"
                value={formData.preferredCareer}
                onChange={(e) => setFormData({ ...formData, preferredCareer: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">ATS Resume Link</label>
              <input
                type="text"
                value={formData.resumeLink}
                onChange={(e) => setFormData({ ...formData, resumeLink: e.target.value })}
                placeholder="https://drive.google.com/..."
                className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="py-2.5 px-6 rounded-xl bg-gradient-primary hover:bg-gradient-hover text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4" /> Save Profile Changes
          </button>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Verified Skills */}
          <div className="gsap-card glass-card rounded-2xl p-6 space-y-4">
            <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              Verified Technical Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {(user?.skills || []).map((s, idx) => (
                <span key={idx} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-2">
                  <span>
                    {s.name} <strong className="text-indigo-400">({s.level})</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(s.name)}
                    className="text-slate-500 hover:text-red-400 cursor-pointer"
                    title="Remove skill"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <form onSubmit={handleAddSkill} className="pt-3 border-t border-white/10 flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add skill (e.g. Docker)"
                className="flex-1 glass-input rounded-xl px-3 py-2 text-xs"
              />
              <select
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(e.target.value)}
                className="glass-input rounded-xl px-2.5 py-2 text-xs bg-slate-900"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>
          </div>

          {/* Projects & Certifications */}
          <div className="gsap-card glass-card rounded-2xl p-6 space-y-4">
            <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-400" />
              Portfolio Projects & Resume
            </h3>
            <div className="space-y-3 text-xs">
              {(user?.projects || []).map((p, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-900/85 border border-white/10">
                  <h4 className="font-bold text-white">{p.title}</h4>
                  <p className="text-slate-400 mt-0.5">{p.description}</p>
                </div>
              ))}

              <form onSubmit={handleAddProject} className="pt-3 border-t border-white/10 space-y-2">
                <input
                  type="text"
                  value={newProjTitle}
                  onChange={(e) => setNewProjTitle(e.target.value)}
                  placeholder="New project title..."
                  className="w-full glass-input rounded-xl px-3 py-2 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newProjDesc}
                    onChange={(e) => setNewProjDesc(e.target.value)}
                    placeholder="Short project summary..."
                    className="flex-1 glass-input rounded-xl px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/35 border border-emerald-500/30 text-emerald-300 text-xs font-bold cursor-pointer"
                  >
                    + Project
                  </button>
                </div>
              </form>

              {user?.resumeLink && (
                <div className="pt-2">
                  <a
                    href={user.resumeLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1.5"
                  >
                    <FileText className="w-4 h-4" /> View Deployed ATS Resume Document →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
