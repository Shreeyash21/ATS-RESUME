import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap, BarChart3, Target, Sparkles, FileText, CheckCircle,
  ArrowRight, Star, Users, TrendingUp, Shield, Brain, Rocket
} from 'lucide-react';

const features = [
  { icon: BarChart3, title: 'ATS Score Analysis', desc: 'Get a detailed compatibility score with weighted metrics across formatting, keywords, readability, and more.', color: 'from-blue-500 to-cyan-500' },
  { icon: Target, title: 'Job Description Matching', desc: 'Compare your resume against any job description using TF-IDF and cosine similarity algorithms.', color: 'from-purple-500 to-pink-500' },
  { icon: Sparkles, title: 'AI-Powered Optimization', desc: 'Let GPT-4 improve your bullet points, generate summaries, and suggest stronger action verbs.', color: 'from-orange-500 to-red-500' },
  { icon: FileText, title: 'Resume Builder', desc: 'Build ATS-compatible resumes from scratch with professional templates and live preview.', color: 'from-green-500 to-emerald-500' },
  { icon: Brain, title: 'AI Career Assistant', desc: 'Chat with an AI career coach for personalized advice, interview prep, and career guidance.', color: 'from-indigo-500 to-purple-500' },
  { icon: Shield, title: 'Cover Letter Generator', desc: 'Generate tailored cover letters for any job with the right tone and keywords automatically.', color: 'from-teal-500 to-cyan-500' },
];

const stats = [
  { value: '94%', label: 'ATS Pass Rate', icon: TrendingUp },
  { value: '50K+', label: 'Resumes Analyzed', icon: FileText },
  { value: '3x', label: 'More Interviews', icon: Users },
  { value: '4.9★', label: 'User Rating', icon: Star },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-dark-950 overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 px-6 py-4 flex items-center justify-between border-b border-white/5 bg-dark-950/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold text-white">ResumeAI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-dark-300 hover:text-white transition-colors text-sm font-medium px-4 py-2">
            Sign In
          </Link>
          <Link to="/register" className="btn-primary text-sm py-2 px-5">
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 text-center relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-600/8 rounded-full blur-3xl" />
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-600/20 border border-primary-500/30 text-primary-400 text-sm font-medium mb-8">
            <Sparkles size={14} />
            <span>AI-Powered Resume Intelligence Platform</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
            Beat the ATS,{' '}
            <span className="text-gradient">Land the Job</span>
          </h1>

          <p className="text-xl text-dark-300 mb-10 max-w-2xl mx-auto leading-relaxed">
            Analyze, optimize, and build ATS-compatible resumes with AI. Get real-time scores, 
            job matching, and intelligent suggestions to maximize your interview chances.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base py-4 px-8 justify-center">
              <Rocket size={18} />
              Start Analyzing Free
              <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-secondary text-base py-4 px-8 justify-center">
              View Demo
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mt-20"
        >
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="glass rounded-2xl p-5 text-center">
              <Icon size={20} className="text-primary-400 mx-auto mb-2" />
              <div className="text-3xl font-black text-white">{value}</div>
              <div className="text-dark-400 text-sm mt-1">{label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Everything You Need to Get Hired</h2>
            <p className="text-dark-400 text-lg max-w-2xl mx-auto">
              A complete AI-powered toolkit for resume optimization, job matching, and career advancement.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="card-hover group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon size={22} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                <p className="text-dark-400 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-dark-900/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">How It Works</h2>
          <p className="text-dark-400 mb-16">Three simple steps to a job-winning resume</p>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Upload Your Resume', desc: 'Upload PDF or DOCX. Our parser extracts all content intelligently.', icon: FileText },
              { step: '02', title: 'Get Your ATS Score', desc: 'Receive a detailed analysis with scores across 7 key dimensions.', icon: BarChart3 },
              { step: '03', title: 'Optimize with AI', desc: 'Apply AI suggestions and watch your score climb to 90+.', icon: Sparkles },
            ].map(({ step, title, desc, icon: Icon }) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="glass rounded-2xl p-8 text-center">
                  <div className="text-6xl font-black text-primary-500/20 mb-4">{step}</div>
                  <div className="w-12 h-12 rounded-xl bg-primary-600/20 border border-primary-500/20 flex items-center justify-center mx-auto mb-4">
                    <Icon size={22} className="text-primary-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                  <p className="text-dark-400 text-sm">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <div className="glass rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-600/10 to-purple-600/10" />
            <div className="relative">
              <h2 className="text-4xl font-bold text-white mb-4">Ready to Get Hired?</h2>
              <p className="text-dark-300 mb-8">Join thousands of job seekers who improved their ATS scores and landed interviews.</p>
              <Link to="/register" className="btn-primary text-base py-4 px-10 justify-center inline-flex">
                <Zap size={18} />
                Start for Free Today
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center text-dark-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Zap size={14} className="text-primary-500" />
          <span className="font-semibold text-dark-400">ResumeAI</span>
        </div>
        <p>© 2024 ResumeAI. AI-Powered ATS Resume Analyzer & Builder.</p>
      </footer>
    </div>
  );
}
