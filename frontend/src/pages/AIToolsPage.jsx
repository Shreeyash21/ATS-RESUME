import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, MessageSquare, FileText, Zap, Send, Copy,
  CheckCircle, RefreshCw, ChevronDown, Bot, User
} from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'chat', label: 'AI Career Chat', icon: MessageSquare },
  { id: 'improve', label: 'Improve Section', icon: Sparkles },
  { id: 'summary', label: 'Generate Summary', icon: FileText },
  { id: 'cover', label: 'Cover Letter', icon: FileText },
  { id: 'interview', label: 'Interview Prep', icon: Zap },
];

export default function AIToolsPage() {
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title">AI Tools</h1>
        <p className="section-subtitle">Powered by GPT-4 for intelligent resume optimization and career guidance</p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === id
                ? 'bg-primary-600 text-white'
                : 'bg-white/5 text-dark-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'chat' && <ChatAssistant />}
          {activeTab === 'improve' && <ImproveSection />}
          {activeTab === 'summary' && <GenerateSummary />}
          {activeTab === 'cover' && <CoverLetterGenerator />}
          {activeTab === 'interview' && <InterviewPrep />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ChatAssistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm your AI career assistant. I can help you with resume tips, interview prep, career advice, and more. What would you like to know?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: input,
        history: messages.slice(-6)
      });
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'How do I improve my ATS score?',
    'What are the best action verbs for resumes?',
    'How should I format my experience section?',
    'Tips for a software engineer resume'
  ];

  return (
    <div className="card flex flex-col" style={{ height: '600px' }}>
      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/5">
        <div className="w-9 h-9 rounded-xl bg-primary-600/20 flex items-center justify-center">
          <Bot size={18} className="text-primary-400" />
        </div>
        <div>
          <h2 className="font-semibold text-white">AI Career Assistant</h2>
          <p className="text-xs text-green-400 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />Online</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'assistant' ? 'bg-primary-600/20' : 'bg-dark-700'
            }`}>
              {msg.role === 'assistant' ? <Bot size={14} className="text-primary-400" /> : <User size={14} className="text-dark-300" />}
            </div>
            <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-primary-600 text-white rounded-tr-sm'
                : 'bg-dark-800 text-dark-200 rounded-tl-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-primary-600/20 flex items-center justify-center">
              <Bot size={14} className="text-primary-400" />
            </div>
            <div className="bg-dark-800 px-4 py-3 rounded-2xl rounded-tl-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 bg-dark-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {quickPrompts.map(p => (
            <button key={p} onClick={() => setInput(p)} className="text-xs px-3 py-1.5 rounded-full bg-dark-800 text-dark-300 hover:bg-dark-700 hover:text-white transition-colors">
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2">
        <input
          className="input flex-1"
          placeholder="Ask anything about resumes, careers, interviews..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
        />
        <button onClick={sendMessage} disabled={!input.trim() || loading} className="btn-primary px-4 py-3">
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

function ImproveSection() {
  const [section, setSection] = useState('experience');
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleImprove = async () => {
    if (!text.trim()) return toast.error('Enter some text to improve');
    setLoading(true);
    try {
      const { data } = await api.post('/ai/improve-section', { text, section });
      setResult(data.improved);
    } catch {
      toast.error('Failed to improve text');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card space-y-4">
        <h2 className="font-semibold text-white">Improve Resume Section</h2>
        <div>
          <label className="label">Section Type</label>
          <select className="input" value={section} onChange={e => setSection(e.target.value)}>
            <option value="experience">Work Experience</option>
            <option value="summary">Professional Summary</option>
            <option value="skills">Skills</option>
            <option value="education">Education</option>
            <option value="projects">Projects</option>
          </select>
        </div>
        <div>
          <label className="label">Original Text</label>
          <textarea
            className="input min-h-[200px] resize-none"
            placeholder="Paste your resume section here..."
            value={text}
            onChange={e => setText(e.target.value)}
          />
        </div>
        <button onClick={handleImprove} disabled={!text.trim() || loading} className="btn-primary w-full justify-center">
          {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Improving...</> : <><Sparkles size={16} /> Improve with AI</>}
        </button>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">AI-Improved Version</h2>
          {result && (
            <button onClick={handleCopy} className="flex items-center gap-1.5 text-xs text-dark-400 hover:text-white transition-colors">
              {copied ? <CheckCircle size={14} className="text-green-400" /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          )}
        </div>
        {result ? (
          <div className="bg-dark-800/50 rounded-xl p-4 text-sm text-dark-200 leading-relaxed whitespace-pre-wrap">
            {result}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-dark-500">
            <Sparkles size={32} className="mb-2 opacity-30" />
            <p className="text-sm">AI-improved text will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}

function GenerateSummary() {
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [years, setYears] = useState('3');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/resumes').then(({ data }) => setResumes(data.resumes));
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/ai/generate-summary', { resumeId, targetRole, yearsOfExperience: years });
      setResult(data.summary);
    } catch {
      toast.error('Failed to generate summary');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card space-y-4">
        <h2 className="font-semibold text-white">Generate Professional Summary</h2>
        <div>
          <label className="label">Resume (optional)</label>
          <select className="input" value={resumeId} onChange={e => setResumeId(e.target.value)}>
            <option value="">No resume selected</option>
            {resumes.map(r => <option key={r._id} value={r._id}>{r.title}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Target Role</label>
          <input className="input" placeholder="e.g. Senior Software Engineer" value={targetRole} onChange={e => setTargetRole(e.target.value)} />
        </div>
        <div>
          <label className="label">Years of Experience</label>
          <select className="input" value={years} onChange={e => setYears(e.target.value)}>
            {['0-1', '1-2', '3-5', '5-8', '8-10', '10+'].map(y => <option key={y} value={y}>{y} years</option>)}
          </select>
        </div>
        <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full justify-center">
          {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</> : <><Zap size={16} /> Generate Summary</>}
        </button>
      </div>
      <div className="card">
        <h2 className="font-semibold text-white mb-4">Generated Summary</h2>
        {result ? (
          <div className="space-y-3">
            <div className="bg-dark-800/50 rounded-xl p-4 text-sm text-dark-200 leading-relaxed">{result}</div>
            <button onClick={() => { navigator.clipboard.writeText(result); toast.success('Copied!'); }} className="btn-secondary text-sm py-2">
              <Copy size={14} /> Copy Summary
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-dark-500">
            <FileText size={32} className="mb-2 opacity-30" />
            <p className="text-sm">Your summary will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}

function CoverLetterGenerator() {
  const [resumes, setResumes] = useState([]);
  const [form, setForm] = useState({ resumeId: '', jobTitle: '', company: '', jobDescription: '', tone: 'professional' });
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get('/resumes').then(({ data }) => setResumes(data.resumes)); }, []);

  const handleGenerate = async () => {
    if (!form.jobTitle || !form.company) return toast.error('Job title and company are required');
    setLoading(true);
    try {
      const { data } = await api.post('/ai/cover-letter', form);
      setResult(data.coverLetter.content);
    } catch {
      toast.error('Failed to generate cover letter');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card space-y-4">
        <h2 className="font-semibold text-white">Cover Letter Generator</h2>
        <div>
          <label className="label">Resume (optional)</label>
          <select className="input" value={form.resumeId} onChange={e => setForm({ ...form, resumeId: e.target.value })}>
            <option value="">No resume selected</option>
            {resumes.map(r => <option key={r._id} value={r._id}>{r.title}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Job Title *</label>
            <input className="input" placeholder="Software Engineer" value={form.jobTitle} onChange={e => setForm({ ...form, jobTitle: e.target.value })} />
          </div>
          <div>
            <label className="label">Company *</label>
            <input className="input" placeholder="Google" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="label">Tone</label>
          <select className="input" value={form.tone} onChange={e => setForm({ ...form, tone: e.target.value })}>
            <option value="professional">Professional</option>
            <option value="enthusiastic">Enthusiastic</option>
            <option value="formal">Formal</option>
            <option value="creative">Creative</option>
          </select>
        </div>
        <div>
          <label className="label">Job Description (optional)</label>
          <textarea className="input min-h-[100px] resize-none" placeholder="Paste job description..." value={form.jobDescription} onChange={e => setForm({ ...form, jobDescription: e.target.value })} />
        </div>
        <button onClick={handleGenerate} disabled={loading} className="btn-primary w-full justify-center">
          {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</> : <><FileText size={16} /> Generate Cover Letter</>}
        </button>
      </div>
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">Generated Cover Letter</h2>
          {result && <button onClick={() => { navigator.clipboard.writeText(result); toast.success('Copied!'); }} className="text-xs text-dark-400 hover:text-white flex items-center gap-1"><Copy size={12} /> Copy</button>}
        </div>
        {result ? (
          <div className="bg-dark-800/50 rounded-xl p-4 text-sm text-dark-200 leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">{result}</div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-dark-500">
            <FileText size={32} className="mb-2 opacity-30" />
            <p className="text-sm">Your cover letter will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}

function InterviewPrep() {
  const [resumes, setResumes] = useState([]);
  const [form, setForm] = useState({ resumeId: '', jobTitle: '', difficulty: 'medium' });
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => { api.get('/resumes').then(({ data }) => setResumes(data.resumes)); }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/ai/interview-questions', form);
      setQuestions(data.questions);
    } catch {
      toast.error('Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  const typeColors = { technical: 'bg-blue-500/10 text-blue-400', behavioral: 'bg-purple-500/10 text-purple-400', situational: 'bg-orange-500/10 text-orange-400', culture: 'bg-green-500/10 text-green-400', general: 'bg-dark-700 text-dark-300' };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="font-semibold text-white mb-4">Interview Question Generator</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="label">Resume (optional)</label>
            <select className="input" value={form.resumeId} onChange={e => setForm({ ...form, resumeId: e.target.value })}>
              <option value="">No resume</option>
              {resumes.map(r => <option key={r._id} value={r._id}>{r.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Target Role</label>
            <input className="input" placeholder="Software Engineer" value={form.jobTitle} onChange={e => setForm({ ...form, jobTitle: e.target.value })} />
          </div>
          <div>
            <label className="label">Difficulty</label>
            <select className="input" value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
        <button onClick={handleGenerate} disabled={loading} className="btn-primary mt-4">
          {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</> : <><Zap size={16} /> Generate Questions</>}
        </button>
      </div>

      {questions.length > 0 && (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card">
              <button onClick={() => setExpanded(expanded === i ? null : i)} className="w-full flex items-start gap-3 text-left">
                <span className={`badge flex-shrink-0 mt-0.5 ${typeColors[q.type] || typeColors.general}`}>{q.type}</span>
                <span className="text-white font-medium flex-1">{q.question}</span>
                <ChevronDown size={16} className={`text-dark-400 flex-shrink-0 transition-transform ${expanded === i ? 'rotate-180' : ''}`} />
              </button>
              {expanded === i && q.tip && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 pt-3 border-t border-white/5">
                  <p className="text-sm text-dark-400"><span className="text-yellow-400 font-medium">💡 Tip: </span>{q.tip}</p>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
