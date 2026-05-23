import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Target, CheckCircle, XCircle, Lightbulb, ArrowLeft, Briefcase, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import api from '../lib/api';
import toast from 'react-hot-toast';
import ScoreRing from '../components/ScoreRing';

export default function JobMatchPage() {
  const { id } = useParams();
  const [resumes, setResumes] = useState([]);
  const [selectedId, setSelectedId] = useState(id || '');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [matching, setMatching] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get('/resumes').then(({ data }) => {
      setResumes(data.resumes);
      if (!selectedId && data.resumes[0]) setSelectedId(data.resumes[0]._id);
    });
  }, []);

  useEffect(() => {
    if (selectedId) {
      api.get(`/analyze/history/${selectedId}`).then(({ data }) => {
        setHistory(data.jobMatches || []);
      }).catch(() => {});
    }
  }, [selectedId]);

  const handleMatch = async () => {
    if (!selectedId || !jobDescription.trim()) {
      return toast.error('Select a resume and paste a job description');
    }
    setMatching(true);
    try {
      const { data } = await api.post(`/analyze/job-match/${selectedId}`, {
        jobDescription, jobTitle, company
      });
      setResult(data.result);
      toast.success('Job match analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Match failed');
    } finally {
      setMatching(false);
    }
  };

  const pieData = result ? [
    { name: 'Matched', value: result.matchScore },
    { name: 'Gap', value: 100 - result.matchScore }
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">Job Description Matcher</h1>
        <p className="section-subtitle">Compare your resume against any job description using AI-powered analysis</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input panel */}
        <div className="space-y-4">
          <div className="card">
            <h2 className="font-semibold text-white mb-4">Match Configuration</h2>

            <div className="space-y-4">
              <div>
                <label className="label">Select Resume</label>
                <select className="input" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
                  <option value="">Choose a resume...</option>
                  {resumes.map(r => <option key={r._id} value={r._id}>{r.title}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Job Title</label>
                  <input className="input" placeholder="e.g. Software Engineer" value={jobTitle} onChange={e => setJobTitle(e.target.value)} />
                </div>
                <div>
                  <label className="label">Company</label>
                  <input className="input" placeholder="e.g. Google" value={company} onChange={e => setCompany(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="label">Job Description</label>
                <textarea
                  className="input min-h-[200px] resize-none"
                  placeholder="Paste the full job description here..."
                  value={jobDescription}
                  onChange={e => setJobDescription(e.target.value)}
                />
                <p className="text-dark-500 text-xs mt-1">{jobDescription.length} characters</p>
              </div>

              <button
                onClick={handleMatch}
                disabled={!selectedId || !jobDescription.trim() || matching}
                className="btn-primary w-full justify-center"
              >
                {matching ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</>
                ) : (
                  <><Target size={16} /> Analyze Match</>
                )}
              </button>
            </div>
          </div>

          {/* Match history */}
          {history.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-white mb-3">Recent Matches</h3>
              <div className="space-y-2">
                {history.slice(0, 4).map((match, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5">
                    <Briefcase size={14} className="text-dark-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{match.jobTitle} at {match.company}</p>
                      <p className="text-xs text-dark-500">{new Date(match.analyzedAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-sm font-bold ${getScoreColor(match.matchScore)}`}>{match.matchScore}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results panel */}
        <div>
          {result ? (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              {/* Match score */}
              <div className="card text-center">
                <h2 className="font-semibold text-white mb-4">Match Score</h2>
                <div className="flex items-center justify-center gap-8">
                  <ScoreRing score={result.matchScore} size={140} />
                  <div className="text-left space-y-2">
                    <div>
                      <p className="text-dark-400 text-xs">Keyword Density</p>
                      <p className={`text-2xl font-bold ${getScoreColor(result.keywordDensity)}`}>{result.keywordDensity}%</p>
                    </div>
                    <div>
                      <p className="text-dark-400 text-xs">Matched Keywords</p>
                      <p className="text-2xl font-bold text-white">{result.matchedKeywords?.length || 0}</p>
                    </div>
                    <div>
                      <p className="text-dark-400 text-xs">Missing Keywords</p>
                      <p className="text-2xl font-bold text-red-400">{result.missingKeywords?.length || 0}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Matched keywords */}
              {result.matchedKeywords?.length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle size={16} className="text-green-400" />
                    <h3 className="font-semibold text-white">Matched Keywords ({result.matchedKeywords.length})</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.matchedKeywords.map(kw => (
                      <span key={kw} className="badge bg-green-500/10 text-green-400 border border-green-500/20">{kw}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing keywords */}
              {result.missingKeywords?.length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <XCircle size={16} className="text-red-400" />
                    <h3 className="font-semibold text-white">Missing Keywords ({result.missingKeywords.length})</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.missingKeywords.map(kw => (
                      <span key={kw} className="badge bg-red-500/10 text-red-400 border border-red-500/20">{kw}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {result.suggestions?.length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb size={16} className="text-yellow-400" />
                    <h3 className="font-semibold text-white">Improvement Suggestions</h3>
                  </div>
                  <div className="space-y-2">
                    {result.suggestions.map((s, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-dark-300">
                        <span className="text-yellow-400 font-bold flex-shrink-0">{i + 1}.</span>
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <div className="card h-full flex flex-col items-center justify-center py-20 text-center">
              <Target size={48} className="text-dark-600 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Ready to Match</h3>
              <p className="text-dark-400 text-sm max-w-xs">
                Select a resume and paste a job description to see how well they match
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getScoreColor(score) {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-primary-400';
  if (score >= 40) return 'text-yellow-400';
  return 'text-red-400';
}
