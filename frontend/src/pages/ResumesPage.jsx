import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import {
  Upload, FileText, Trash2, BarChart3, Eye, Plus, X,
  CheckCircle, AlertCircle, Clock, PenTool
} from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function ResumesPage() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const navigate = useNavigate();

  const fetchResumes = async () => {
    try {
      const { data } = await api.get('/resumes');
      setResumes(data.resumes);
    } catch (err) {
      toast.error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResumes(); }, []);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles[0]) {
      setSelectedFile(acceptedFiles[0]);
      setUploadTitle(acceptedFiles[0].name.replace(/\.[^/.]+$/, ''));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024
  });

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('resume', selectedFile);
    formData.append('title', uploadTitle || selectedFile.name);

    try {
      const { data } = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Resume uploaded and parsed successfully!');
      setResumes(prev => [data.resume, ...prev]);
      setShowUpload(false);
      setSelectedFile(null);
      setUploadTitle('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this resume?')) return;
    try {
      await api.delete(`/resumes/${id}`);
      setResumes(prev => prev.filter(r => r._id !== id));
      toast.success('Resume deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">My Resumes</h1>
          <p className="section-subtitle">{resumes.length} resume{resumes.length !== 1 ? 's' : ''} in your library</p>
        </div>
        <div className="flex gap-3">
          <Link to="/dashboard/builder" className="btn-secondary text-sm py-2.5">
            <PenTool size={15} />
            Build New
          </Link>
          <button onClick={() => setShowUpload(true)} className="btn-primary text-sm py-2.5">
            <Upload size={15} />
            Upload Resume
          </button>
        </div>
      </div>

      {/* Upload modal */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowUpload(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass rounded-2xl p-8 w-full max-w-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Upload Resume</h2>
                <button onClick={() => setShowUpload(false)} className="p-2 hover:bg-white/10 rounded-lg">
                  <X size={18} />
                </button>
              </div>

              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                  isDragActive ? 'border-primary-500 bg-primary-500/10' : 'border-white/10 hover:border-white/20'
                }`}
              >
                <input {...getInputProps()} />
                {selectedFile ? (
                  <div className="flex items-center justify-center gap-3">
                    <CheckCircle size={24} className="text-green-400" />
                    <div className="text-left">
                      <p className="text-white font-medium">{selectedFile.name}</p>
                      <p className="text-dark-400 text-sm">{(selectedFile.size / 1024).toFixed(0)} KB</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload size={32} className="text-dark-400 mx-auto mb-3" />
                    <p className="text-white font-medium mb-1">Drop your resume here</p>
                    <p className="text-dark-400 text-sm">PDF or DOCX, max 10MB</p>
                  </>
                )}
              </div>

              {selectedFile && (
                <div className="mt-4">
                  <label className="label">Resume Title</label>
                  <input
                    type="text"
                    className="input"
                    value={uploadTitle}
                    onChange={e => setUploadTitle(e.target.value)}
                    placeholder="e.g. Software Engineer Resume"
                  />
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowUpload(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button
                  onClick={handleUpload}
                  disabled={!selectedFile || uploading}
                  className="btn-primary flex-1 justify-center"
                >
                  {uploading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Upload & Parse'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Resume grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-48 bg-dark-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : resumes.length === 0 ? (
        <div className="card text-center py-16">
          <FileText size={48} className="text-dark-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No resumes yet</h3>
          <p className="text-dark-400 mb-6">Upload your first resume to get started with ATS analysis</p>
          <button onClick={() => setShowUpload(true)} className="btn-primary mx-auto">
            <Upload size={16} />
            Upload Resume
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resumes.map((resume, i) => (
            <motion.div
              key={resume._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card group hover:border-white/20 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary-600/20 flex items-center justify-center">
                  <FileText size={18} className="text-primary-400" />
                </div>
                <div className="flex items-center gap-1">
                  <span className={`badge ${resume.fileType === 'pdf' ? 'bg-red-500/20 text-red-400' : resume.fileType === 'built' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                    {resume.fileType?.toUpperCase()}
                  </span>
                </div>
              </div>

              <h3 className="font-semibold text-white mb-1 truncate">{resume.title}</h3>
              <p className="text-dark-500 text-xs mb-4">
                {new Date(resume.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>

              {resume.atsScore?.overall > 0 ? (
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex-1 bg-dark-800 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${resume.atsScore.overall}%`,
                        background: resume.atsScore.overall >= 80 ? '#10b981' : resume.atsScore.overall >= 60 ? '#6366f1' : '#f59e0b'
                      }}
                    />
                  </div>
                  <span className={`text-sm font-bold ${getScoreColor(resume.atsScore.overall)}`}>
                    {resume.atsScore.overall}%
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 mb-4 text-dark-500 text-xs">
                  <AlertCircle size={12} />
                  <span>Not analyzed yet</span>
                </div>
              )}

              <div className="flex gap-2">
                <Link
                  to={`/dashboard/analyze/${resume._id}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary-600/20 text-primary-400 hover:bg-primary-600/30 transition-colors text-xs font-medium"
                >
                  <BarChart3 size={13} />
                  Analyze
                </Link>
                <Link
                  to={`/dashboard/job-match/${resume._id}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/5 text-dark-300 hover:bg-white/10 transition-colors text-xs font-medium"
                >
                  <Eye size={13} />
                  Job Match
                </Link>
                <button
                  onClick={() => handleDelete(resume._id)}
                  className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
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
