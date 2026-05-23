import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3, CheckCircle, XCircle, AlertCircle, Zap,
  FileText, ChevronDown, ChevronUp, RefreshCw, ArrowLeft
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';
import api from '../lib/api';
import toast from 'react-hot-toast';
import ScoreRing from '../components/ScoreRing';

const SCORE_DIMENSIONS = [
  { key: 'formatting', label: 'Formatting', weight: '20%' },
  { key: 'keywords', label: 'Keywords', weight: '25%' },
  { key: 'readability', label: 'Readability', weight: '15%' },
  { key: 'sections', label: 'Sections', weight: '15%' },
  { key: 'experience', label: 'Experience', weight: '15%' },
  { key: 'education', label: 'Education', weight: '5%' },
  { key: 'skills', label: 'Skills', weight: '5%' },
];

export default function AnalyzePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [selectedId, setSelectedId] = useState(id || '');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [expandedSection, setExpandedSection] = useState(null);

  useEffect(() => {
    api.get('/resumes').then(({ data }) => {
      setResumes(data.resumes);
      if (!selectedId && data.resumes[0]) setSelectedId(data.resumes[0]._id);
    });
  }, []);

  useEffect(() => {
    if (id) setSelectedId(id);
  }, [id]);

  const handleAnalyze = async () => {
    if (!selectedId) return toast.error('Select a resume first');
    setAnalyzing(true);
    try {
      const { data } = await api.post(`/analyze/ats/${selectedId}`);
      setResult(data);
      toast.success('Analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const radarData = result ? SCORE_DIMENSIONS.slice(0, 5).map(d => ({
    subject: d.label,
    score: result.atsScore?.[d.key] || 0
  })) : [];

  const getScoreLabel = (score) => {
    if (score >= 80) return { label: 'Excellent', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' };
    if (score >= 60) return { label: 'Good', color: 'text-primary-400', bg: 'bg-primary-500/10 border-primary-500/20' };
    if (score >= 40) return { label: 'Fair', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' };
    return { label: 'Needs Work', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="section-title">ATS Resume Analyzer</h1>
          <p className="section-subtitle">Get a detailed ATS compatibility score for your resume</p>
        </div>
      </div>

      {/* Resume selector + analyze button */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="label">Select Resume</label>
            <select
              className="input"
              value={selectedId}
              onChange={e => { setSelectedId(e.target.value); setResult(null); }}
            >
              <option value="">Choose a resume...</option>
              {resumes.map(r => (
                <option key={r._id} value={r._id}>{r.title}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleAnalyze}
              disabled={!selectedId || analyzing}
              className="btn-primary py-3 px-8"
            >
              {analyzing ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</>
              ) : (
                <><BarChart3 size={16} /> Analyze Resume</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Overall score */}
          <div className="card">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="text-center">
                <ScoreRing score={result.atsScore.overall} size={160} />
                <div className={`mt-3 badge border ${getScoreLabel(result.atsScore.overall).bg} ${getScoreLabel(result.atsScore.overall).color}`}>
                  {getScoreLabel(result.atsScore.overall).label}
                </div>
              </div>

              <div className="flex-1 w-full">
                <h2 className="text-xl font-bold text-white mb-4">ATS Compatibility Score</h2>
                <div className="space-y-3">
                  {SCORE_DIMENSIONS.map(({ key, label, weight }) => {
                    const score = result.atsScore?.[key] || 0;
                    return (
                      <div key={key}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-dark-300">{label} <span className="text-dark-600 text-xs">({weight})</span></span>
                          <span className={`text-sm font-bold ${getScoreColor(score)}`}>{score}%</span>
                        </div>
                        <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${score}%` }}
                            transition={{ duration: 0.8, delay: 0.1 }}
                            className="h-full rounded-full"
                            style={{ background: score >= 80 ? '#10b981' : score >= 60 ? '#6366f1' : score >= 40 ? '#f59e0b' : '#ef4444' }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Radar chart */}
              <div className="w-48 hidden lg:block">
                <ResponsiveContainer width="100%" height={180}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.05)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                    <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Detailed feedback */}
          <div className="grid md:grid-cols-2 gap-4">
            {SCORE_DIMENSIONS.map(({ key, label }) => {
              const detail = result.details?.[key];
              if (!detail) return null;
              const isExpanded = expandedSection === key;

              return (
                <div key={key} className="card">
                  <button
                    onClick={() => setExpandedSection(isExpanded ? null : key)}
                    className="w-full flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getScoreBg(detail.score)}`}>
                        <span className={`text-xs font-bold ${getScoreColor(detail.score)}`}>{detail.score}</span>
                      </div>
                      <span className="font-medium text-white">{label}</span>
                    </div>
                    {isExpanded ? <ChevronUp size={16} className="text-dark-400" /> : <ChevronDown size={16} className="text-dark-400" />}
                  </button>

                  {isExpanded && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 space-y-2">
                      {detail.feedback?.map((f, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-green-400">
                          <CheckCircle size={14} className="mt-0.5 flex-shrink-0" />
                          <span>{f}</span>
                        </div>
                      ))}
                      {detail.issues?.map((issue, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-red-400">
                          <XCircle size={14} className="mt-0.5 flex-shrink-0" />
                          <span>{issue}</span>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          {/* AI Suggestions CTA */}
          <div className="card bg-gradient-to-r from-primary-600/10 to-purple-600/10 border-primary-500/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-600/20 flex items-center justify-center flex-shrink-0">
                <Zap size={22} className="text-primary-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-white">Improve with AI</h3>
                <p className="text-dark-400 text-sm">Get AI-powered suggestions to boost your score above 80%</p>
              </div>
              <button
                onClick={() => navigate('/dashboard/ai-tools')}
                className="btn-primary text-sm py-2.5"
              >
                <Zap size={14} />
                AI Optimize
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function getScoreColor(score) {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-primary-400';
  if (score >= 40) return 'text-yellow-400';
  return 'text-red-400';
}

function getScoreBg(score) {
  if (score >= 80) return 'bg-green-500/10';
  if (score >= 60) return 'bg-primary-500/10';
  if (score >= 40) return 'bg-yellow-500/10';
  return 'bg-red-500/10';
}
