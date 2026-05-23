import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { PenTool, Download, Eye, Save, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const TEMPLATES = [
  { id: 'modern', name: 'Modern', color: '#6366f1' },
  { id: 'classic', name: 'Classic', color: '#0ea5e9' },
  { id: 'minimal', name: 'Minimal', color: '#10b981' },
];

const emptyResume = {
  name: '', email: '', phone: '', location: '', linkedin: '', github: '',
  summary: '',
  experience: [{ company: '', title: '', startDate: '', endDate: '', location: '', bullets: [''] }],
  education: [{ institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' }],
  skills: { technical: [], soft: [], tools: [] },
  certifications: [],
  projects: []
};

export default function BuilderPage() {
  const [data, setData] = useState(emptyResume);
  const [template, setTemplate] = useState('modern');
  const [title, setTitle] = useState('My Resume');
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('contact');
  const [skillInput, setSkillInput] = useState('');
  const previewRef = useRef(null);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post('/builder/create', { title, parsedData: data, template });
      toast.success('Resume saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!previewRef.current) return;
    toast.loading('Generating PDF...');
    try {
      const canvas = await html2canvas(previewRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${title}.pdf`);
      toast.dismiss();
      toast.success('PDF downloaded!');
    } catch {
      toast.dismiss();
      toast.error('PDF generation failed');
    }
  };

  const addExperience = () => setData(d => ({
    ...d, experience: [...d.experience, { company: '', title: '', startDate: '', endDate: '', location: '', bullets: [''] }]
  }));

  const removeExperience = (i) => setData(d => ({ ...d, experience: d.experience.filter((_, idx) => idx !== i) }));

  const updateExp = (i, field, val) => setData(d => {
    const exp = [...d.experience];
    exp[i] = { ...exp[i], [field]: val };
    return { ...d, experience: exp };
  });

  const addBullet = (expIdx) => setData(d => {
    const exp = [...d.experience];
    exp[expIdx].bullets = [...(exp[expIdx].bullets || []), ''];
    return { ...d, experience: exp };
  });

  const updateBullet = (expIdx, bIdx, val) => setData(d => {
    const exp = [...d.experience];
    exp[expIdx].bullets[bIdx] = val;
    return { ...d, experience: exp };
  });

  const addSkill = (type) => {
    if (!skillInput.trim()) return;
    setData(d => ({ ...d, skills: { ...d.skills, [type]: [...(d.skills[type] || []), skillInput.trim()] } }));
    setSkillInput('');
  };

  const removeSkill = (type, i) => setData(d => ({
    ...d, skills: { ...d.skills, [type]: d.skills[type].filter((_, idx) => idx !== i) }
  }));

  const sections = [
    { id: 'contact', label: 'Contact Info' },
    { id: 'summary', label: 'Summary' },
    { id: 'experience', label: 'Experience' },
    { id: 'education', label: 'Education' },
    { id: 'skills', label: 'Skills' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Resume Builder</h1>
          <p className="section-subtitle">Build an ATS-optimized resume with live preview</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleSave} disabled={saving} className="btn-secondary text-sm py-2.5">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button onClick={handleDownloadPDF} className="btn-primary text-sm py-2.5">
            <Download size={15} />
            Download PDF
          </button>
        </div>
      </div>

      {/* Template + title */}
      <div className="card flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-48">
          <label className="label">Resume Title</label>
          <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="My Resume" />
        </div>
        <div>
          <label className="label">Template</label>
          <div className="flex gap-2">
            {TEMPLATES.map(t => (
              <button
                key={t.id}
                onClick={() => setTemplate(t.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                  template === t.id ? 'border-primary-500 bg-primary-600/20 text-primary-400' : 'border-white/10 text-dark-400 hover:border-white/20'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Editor */}
        <div className="space-y-3">
          {sections.map(sec => (
            <div key={sec.id} className="card">
              <button
                onClick={() => setActiveSection(activeSection === sec.id ? null : sec.id)}
                className="w-full flex items-center justify-between"
              >
                <span className="font-semibold text-white">{sec.label}</span>
                {activeSection === sec.id ? <ChevronUp size={16} className="text-dark-400" /> : <ChevronDown size={16} className="text-dark-400" />}
              </button>

              {activeSection === sec.id && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 space-y-3">
                  {sec.id === 'contact' && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div><label className="label">Full Name</label><input className="input" value={data.name} onChange={e => setData(d => ({ ...d, name: e.target.value }))} placeholder="John Doe" /></div>
                        <div><label className="label">Email</label><input className="input" value={data.email} onChange={e => setData(d => ({ ...d, email: e.target.value }))} placeholder="john@example.com" /></div>
                        <div><label className="label">Phone</label><input className="input" value={data.phone} onChange={e => setData(d => ({ ...d, phone: e.target.value }))} placeholder="+1 234 567 8900" /></div>
                        <div><label className="label">Location</label><input className="input" value={data.location} onChange={e => setData(d => ({ ...d, location: e.target.value }))} placeholder="New York, NY" /></div>
                        <div><label className="label">LinkedIn</label><input className="input" value={data.linkedin} onChange={e => setData(d => ({ ...d, linkedin: e.target.value }))} placeholder="linkedin.com/in/..." /></div>
                        <div><label className="label">GitHub</label><input className="input" value={data.github} onChange={e => setData(d => ({ ...d, github: e.target.value }))} placeholder="github.com/..." /></div>
                      </div>
                    </>
                  )}

                  {sec.id === 'summary' && (
                    <div>
                      <label className="label">Professional Summary</label>
                      <textarea className="input min-h-[120px] resize-none" value={data.summary} onChange={e => setData(d => ({ ...d, summary: e.target.value }))} placeholder="Write a compelling 3-4 sentence summary..." />
                    </div>
                  )}

                  {sec.id === 'experience' && (
                    <div className="space-y-4">
                      {data.experience.map((exp, i) => (
                        <div key={i} className="p-4 bg-dark-800/50 rounded-xl space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-dark-300">Position {i + 1}</span>
                            {data.experience.length > 1 && (
                              <button onClick={() => removeExperience(i)} className="text-red-400 hover:text-red-300"><Trash2 size={14} /></button>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div><label className="label">Job Title</label><input className="input" value={exp.title} onChange={e => updateExp(i, 'title', e.target.value)} placeholder="Software Engineer" /></div>
                            <div><label className="label">Company</label><input className="input" value={exp.company} onChange={e => updateExp(i, 'company', e.target.value)} placeholder="Google" /></div>
                            <div><label className="label">Start Date</label><input className="input" value={exp.startDate} onChange={e => updateExp(i, 'startDate', e.target.value)} placeholder="Jan 2022" /></div>
                            <div><label className="label">End Date</label><input className="input" value={exp.endDate} onChange={e => updateExp(i, 'endDate', e.target.value)} placeholder="Present" /></div>
                          </div>
                          <div>
                            <label className="label">Bullet Points</label>
                            {(exp.bullets || []).map((b, bi) => (
                              <input key={bi} className="input mb-2" value={b} onChange={e => updateBullet(i, bi, e.target.value)} placeholder="• Achieved X by doing Y, resulting in Z%" />
                            ))}
                            <button onClick={() => addBullet(i)} className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 mt-1">
                              <Plus size={12} /> Add bullet
                            </button>
                          </div>
                        </div>
                      ))}
                      <button onClick={addExperience} className="btn-secondary text-sm py-2 w-full justify-center">
                        <Plus size={14} /> Add Experience
                      </button>
                    </div>
                  )}

                  {sec.id === 'education' && (
                    <div className="space-y-3">
                      {data.education.map((edu, i) => (
                        <div key={i} className="p-4 bg-dark-800/50 rounded-xl">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="col-span-2"><label className="label">Institution</label><input className="input" value={edu.institution} onChange={e => { const ed = [...data.education]; ed[i].institution = e.target.value; setData(d => ({ ...d, education: ed })); }} placeholder="MIT" /></div>
                            <div><label className="label">Degree</label><input className="input" value={edu.degree} onChange={e => { const ed = [...data.education]; ed[i].degree = e.target.value; setData(d => ({ ...d, education: ed })); }} placeholder="B.S. Computer Science" /></div>
                            <div><label className="label">Graduation Year</label><input className="input" value={edu.endDate} onChange={e => { const ed = [...data.education]; ed[i].endDate = e.target.value; setData(d => ({ ...d, education: ed })); }} placeholder="2023" /></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {sec.id === 'skills' && (
                    <div className="space-y-4">
                      {['technical', 'soft', 'tools'].map(type => (
                        <div key={type}>
                          <label className="label capitalize">{type} Skills</label>
                          <div className="flex gap-2 mb-2">
                            <input className="input flex-1" placeholder={`Add ${type} skill...`} value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSkill(type)} />
                            <button onClick={() => addSkill(type)} className="btn-secondary px-3 py-2"><Plus size={14} /></button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {(data.skills[type] || []).map((s, i) => (
                              <span key={i} className="badge bg-primary-600/20 text-primary-400 border border-primary-500/20 cursor-pointer hover:bg-red-500/20 hover:text-red-400" onClick={() => removeSkill(type, i)}>
                                {s} ×
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          ))}
        </div>

        {/* Preview */}
        <div className="card overflow-hidden">
          <div className="flex items-center gap-2 mb-4">
            <Eye size={16} className="text-primary-400" />
            <h2 className="font-semibold text-white">Live Preview</h2>
          </div>
          <div className="overflow-y-auto max-h-[700px] rounded-xl">
            <ResumePreview data={data} template={template} ref={previewRef} />
          </div>
        </div>
      </div>
    </div>
  );
}

const ResumePreview = React.forwardRef(({ data, template }, ref) => {
  const colors = { modern: '#6366f1', classic: '#0ea5e9', minimal: '#10b981' };
  const accent = colors[template] || colors.modern;

  return (
    <div ref={ref} className="bg-white text-gray-900 p-8 min-h-[1000px] font-sans text-sm" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Header */}
      <div style={{ borderBottom: `3px solid ${accent}`, paddingBottom: '16px', marginBottom: '16px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#111', marginBottom: '4px' }}>{data.name || 'Your Name'}</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', color: '#555', fontSize: '12px' }}>
          {data.email && <span>{data.email}</span>}
          {data.phone && <span>{data.phone}</span>}
          {data.location && <span>{data.location}</span>}
          {data.linkedin && <span>{data.linkedin}</span>}
          {data.github && <span>{data.github}</span>}
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <div style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '13px', fontWeight: '700', color: accent, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Professional Summary</h2>
          <p style={{ color: '#444', lineHeight: '1.6' }}>{data.summary}</p>
        </div>
      )}

      {/* Experience */}
      {data.experience?.some(e => e.company || e.title) && (
        <div style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '13px', fontWeight: '700', color: accent, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Experience</h2>
          {data.experience.filter(e => e.company || e.title).map((exp, i) => (
            <div key={i} style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#111' }}>{exp.title}</div>
                  <div style={{ color: '#555', fontSize: '12px' }}>{exp.company}{exp.location ? ` • ${exp.location}` : ''}</div>
                </div>
                <div style={{ color: '#777', fontSize: '11px', whiteSpace: 'nowrap' }}>{exp.startDate}{exp.endDate ? ` – ${exp.endDate}` : ''}</div>
              </div>
              {exp.bullets?.filter(Boolean).map((b, bi) => (
                <div key={bi} style={{ color: '#444', marginTop: '3px', paddingLeft: '12px', position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '0' }}>•</span>
                  {b}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {data.education?.some(e => e.institution) && (
        <div style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '13px', fontWeight: '700', color: accent, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Education</h2>
          {data.education.filter(e => e.institution).map((edu, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div>
                <div style={{ fontWeight: '600', color: '#111' }}>{edu.institution}</div>
                <div style={{ color: '#555', fontSize: '12px' }}>{edu.degree}{edu.field ? `, ${edu.field}` : ''}</div>
              </div>
              <div style={{ color: '#777', fontSize: '11px' }}>{edu.endDate}</div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {(data.skills?.technical?.length > 0 || data.skills?.soft?.length > 0) && (
        <div>
          <h2 style={{ fontSize: '13px', fontWeight: '700', color: accent, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Skills</h2>
          {data.skills.technical?.length > 0 && (
            <div style={{ marginBottom: '4px' }}>
              <span style={{ fontWeight: '600', color: '#333' }}>Technical: </span>
              <span style={{ color: '#555' }}>{data.skills.technical.join(' • ')}</span>
            </div>
          )}
          {data.skills.soft?.length > 0 && (
            <div>
              <span style={{ fontWeight: '600', color: '#333' }}>Soft Skills: </span>
              <span style={{ color: '#555' }}>{data.skills.soft.join(' • ')}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
});
