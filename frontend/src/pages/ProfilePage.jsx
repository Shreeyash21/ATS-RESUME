import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, MapPin, Linkedin, Github, Save, Lock, Plus, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({
    name: user?.name || '',
    title: user?.title || '',
    location: user?.location || '',
    linkedinUrl: user?.linkedinUrl || '',
    githubUrl: user?.githubUrl || '',
    skills: user?.skills || [],
    targetRoles: user?.targetRoles || []
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [roleInput, setRoleInput] = useState('');

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match');
    if (passwords.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    try {
      await api.put('/auth/change-password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed!');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
  };

  const addSkill = () => {
    if (!skillInput.trim()) return;
    setForm(f => ({ ...f, skills: [...f.skills, skillInput.trim()] }));
    setSkillInput('');
  };

  const addRole = () => {
    if (!roleInput.trim()) return;
    setForm(f => ({ ...f, targetRoles: [...f.targetRoles, roleInput.trim()] }));
    setRoleInput('');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="section-title">Profile Settings</h1>
        <p className="section-subtitle">Manage your account and preferences</p>
      </div>

      {/* Avatar + basic info */}
      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{user?.name}</h2>
            <p className="text-dark-400 text-sm">{user?.email}</p>
            <p className="text-dark-500 text-xs mt-1">Member since {new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Full Name</label>
            <div className="relative">
              <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
              <input className="input pl-9" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">Professional Title</label>
            <input className="input" placeholder="e.g. Software Engineer" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label className="label">Location</label>
            <div className="relative">
              <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
              <input className="input pl-9" placeholder="New York, NY" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">LinkedIn URL</label>
            <div className="relative">
              <Linkedin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
              <input className="input pl-9" placeholder="linkedin.com/in/..." value={form.linkedinUrl} onChange={e => setForm(f => ({ ...f, linkedinUrl: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="label">GitHub URL</label>
            <div className="relative">
              <Github size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
              <input className="input pl-9" placeholder="github.com/..." value={form.githubUrl} onChange={e => setForm(f => ({ ...f, githubUrl: e.target.value }))} />
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="mt-4">
          <label className="label">Your Skills</label>
          <div className="flex gap-2 mb-2">
            <input className="input flex-1" placeholder="Add a skill..." value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSkill()} />
            <button onClick={addSkill} className="btn-secondary px-3 py-2"><Plus size={14} /></button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((s, i) => (
              <span key={i} className="badge bg-primary-600/20 text-primary-400 border border-primary-500/20 cursor-pointer" onClick={() => setForm(f => ({ ...f, skills: f.skills.filter((_, idx) => idx !== i) }))}>
                {s} <X size={10} className="ml-1" />
              </span>
            ))}
          </div>
        </div>

        {/* Target roles */}
        <div className="mt-4">
          <label className="label">Target Roles</label>
          <div className="flex gap-2 mb-2">
            <input className="input flex-1" placeholder="e.g. Software Engineer" value={roleInput} onChange={e => setRoleInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addRole()} />
            <button onClick={addRole} className="btn-secondary px-3 py-2"><Plus size={14} /></button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.targetRoles.map((r, i) => (
              <span key={i} className="badge bg-purple-600/20 text-purple-400 border border-purple-500/20 cursor-pointer" onClick={() => setForm(f => ({ ...f, targetRoles: f.targetRoles.filter((_, idx) => idx !== i) }))}>
                {r} <X size={10} className="ml-1" />
              </span>
            ))}
          </div>
        </div>

        <button onClick={handleSaveProfile} disabled={saving} className="btn-primary mt-6">
          <Save size={15} />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      {/* Change password */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Lock size={16} className="text-primary-400" />
          <h2 className="font-semibold text-white">Change Password</h2>
        </div>
        <div className="space-y-3 max-w-sm">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" value={passwords.currentPassword} onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" value={passwords.newPassword} onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" className="input" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} />
          </div>
          <button onClick={handleChangePassword} className="btn-primary">
            <Lock size={14} />
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
}
