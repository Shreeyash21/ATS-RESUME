import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText, BarChart3, Target, TrendingUp, Plus, ArrowRight,
  Sparkles, Award, Clock, Zap, ChevronRight
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import api from '../lib/api';
import { useAuthStore } from '../store/authStore';
import ScoreRing from '../components/ScoreRing';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, historyRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/score-history')
        ]);
        setStats(statsRes.data.stats);
        setHistory(historyRes.data.history);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const radarData = history[0] ? [
    { subject: 'Format', A: history[0].formatting || 0 },
    { subject: 'Keywords', A: history[0].keywords || 0 },
    { subject: 'Readability', A: history[0].readability || 0 },
    { subject: 'Sections', A: history[0].sections || 0 },
    { subject: 'Experience', A: history[0].experience || 0 },
  ] : [];

  const scoreColors = { excellent: '#10b981', good: '#6366f1', fair: '#f59e0b', poor: '#ef4444' };

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-dark-400 text-sm mt-1">Here's your resume performance overview</p>
        </div>
        <Link to="/dashboard/resumes" className="btn-primary text-sm py-2.5">
          <Plus size={16} />
          Upload Resume
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Resumes', value: stats?.totalResumes || 0, icon: FileText, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Avg ATS Score', value: `${stats?.avgScore || 0}%`, icon: BarChart3, color: 'text-primary-400', bg: 'bg-primary-500/10' },
          { label: 'Best Score', value: `${stats?.bestScore || 0}%`, icon: Award, color: 'text-green-400', bg: 'bg-green-500/10' },
          { label: 'Job Matches', value: stats?.totalJobMatches || 0, icon: Target, color: 'text-orange-400', bg: 'bg-orange-500/10' },
        ].map(({ label, value, icon: Icon, color, bg }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card"
          >
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon size={18} className={color} />
            </div>
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-dark-400 text-sm mt-1">{label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Score history chart */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold text-white">ATS Score History</h2>
              <p className="text-dark-400 text-xs mt-0.5">Score progression across resumes</p>
            </div>
            <TrendingUp size={18} className="text-primary-400" />
          </div>
          {history.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={history.slice(0, 8)}>
                <XAxis dataKey="title" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false}
                  tickFormatter={v => v.length > 10 ? v.slice(0, 10) + '…' : v} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }}
                  formatter={(v) => [`${v}%`, 'ATS Score']}
                />
                <Bar dataKey="overall" radius={[6, 6, 0, 0]}>
                  {history.map((entry, i) => (
                    <Cell key={i} fill={entry.overall >= 80 ? '#10b981' : entry.overall >= 60 ? '#6366f1' : entry.overall >= 40 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChart />
          )}
        </div>

        {/* Score breakdown radar */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Score Breakdown</h2>
            <Zap size={16} className="text-primary-400" />
          </div>
          {radarData.length > 0 ? (
            <>
              <div className="flex justify-center mb-2">
                <ScoreRing score={history[0]?.overall || 0} size={80} />
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.05)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Radar dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-dark-500">
              <BarChart3 size={32} className="mb-2 opacity-30" />
              <p className="text-sm">Analyze a resume to see breakdown</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent resumes + Quick actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent resumes */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Recent Resumes</h2>
            <Link to="/dashboard/resumes" className="text-primary-400 text-xs hover:text-primary-300 flex items-center gap-1">
              View all <ChevronRight size={12} />
            </Link>
          </div>
          {stats?.recentResumes?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentResumes.map(resume => (
                <Link
                  key={resume._id}
                  to={`/dashboard/analyze/${resume._id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary-600/20 flex items-center justify-center flex-shrink-0">
                    <FileText size={16} className="text-primary-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{resume.title}</p>
                    <p className="text-xs text-dark-500">{resume.fileType?.toUpperCase()} • {formatDate(resume.createdAt)}</p>
                  </div>
                  {resume.atsScore?.overall > 0 && (
                    <div className={`text-sm font-bold ${getScoreColor(resume.atsScore.overall)}`}>
                      {resume.atsScore.overall}%
                    </div>
                  )}
                  <ChevronRight size={14} className="text-dark-600 group-hover:text-dark-400" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-dark-500">
              <FileText size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">No resumes yet</p>
              <Link to="/dashboard/resumes" className="text-primary-400 text-xs mt-1 inline-block">Upload your first resume →</Link>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="card">
          <h2 className="font-semibold text-white mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {[
              { to: '/dashboard/resumes', icon: FileText, label: 'Upload New Resume', desc: 'PDF or DOCX format', color: 'text-blue-400', bg: 'bg-blue-500/10' },
              { to: '/dashboard/builder', icon: Sparkles, label: 'Build Resume', desc: 'Use ATS templates', color: 'text-purple-400', bg: 'bg-purple-500/10' },
              { to: '/dashboard/job-match', icon: Target, label: 'Match Job Description', desc: 'Check compatibility', color: 'text-orange-400', bg: 'bg-orange-500/10' },
              { to: '/dashboard/ai-tools', icon: Zap, label: 'AI Tools', desc: 'Cover letter, chat & more', color: 'text-green-400', bg: 'bg-green-500/10' },
            ].map(({ to, icon: Icon, label, desc, color, bg }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group"
              >
                <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={16} className={color} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{label}</p>
                  <p className="text-xs text-dark-500">{desc}</p>
                </div>
                <ArrowRight size={14} className="text-dark-600 group-hover:text-dark-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function getScoreColor(score) {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-primary-400';
  if (score >= 40) return 'text-yellow-400';
  return 'text-red-400';
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function EmptyChart() {
  return (
    <div className="flex flex-col items-center justify-center h-48 text-dark-500">
      <BarChart3 size={32} className="mb-2 opacity-30" />
      <p className="text-sm">Upload and analyze resumes to see history</p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-dark-800 rounded-xl w-64" />
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-dark-800 rounded-2xl" />)}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-64 bg-dark-800 rounded-2xl" />
        <div className="h-64 bg-dark-800 rounded-2xl" />
      </div>
    </div>
  );
}
