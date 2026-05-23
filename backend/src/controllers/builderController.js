import Resume from '../models/Resume.js';
import { AppError } from '../middleware/errorHandler.js';

const TEMPLATES = [
  { id: 'modern', name: 'Modern Professional', description: 'Clean, ATS-optimized modern layout', color: '#6366f1', preview: 'modern' },
  { id: 'classic', name: 'Classic Executive', description: 'Traditional professional format', color: '#0ea5e9', preview: 'classic' },
  { id: 'minimal', name: 'Minimal Clean', description: 'Simple, distraction-free design', color: '#10b981', preview: 'minimal' },
  { id: 'creative', name: 'Creative Bold', description: 'Stand out with creative styling', color: '#f59e0b', preview: 'creative' },
  { id: 'tech', name: 'Tech Focused', description: 'Optimized for tech roles', color: '#8b5cf6', preview: 'tech' }
];

export const getTemplates = async (req, res, next) => {
  try {
    res.json({ success: true, templates: TEMPLATES });
  } catch (error) {
    next(error);
  }
};

export const createBuiltResume = async (req, res, next) => {
  try {
    const { title, parsedData, template } = req.body;

    // Build raw text from structured data
    const rawText = buildRawText(parsedData);

    const resume = await Resume.create({
      user: req.user._id,
      title: title || 'My Resume',
      fileType: 'built',
      rawText,
      parsedData,
      template: template || 'modern'
    });

    res.status(201).json({ success: true, message: 'Resume created', resume });
  } catch (error) {
    next(error);
  }
};

export const updateBuiltResume = async (req, res, next) => {
  try {
    const { parsedData, title, template } = req.body;
    const rawText = parsedData ? buildRawText(parsedData) : undefined;

    const updateData = { ...(title && { title }), ...(template && { template }), ...(parsedData && { parsedData, rawText }) };

    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateData,
      { new: true }
    );
    if (!resume) return next(new AppError('Resume not found', 404));
    res.json({ success: true, message: 'Resume updated', resume });
  } catch (error) {
    next(error);
  }
};

function buildRawText(data) {
  if (!data) return '';
  const parts = [];
  if (data.name) parts.push(data.name);
  if (data.email) parts.push(data.email);
  if (data.phone) parts.push(data.phone);
  if (data.summary) parts.push(data.summary);
  if (data.experience) {
    data.experience.forEach(e => {
      parts.push(`${e.title} ${e.company}`);
      if (e.bullets) parts.push(...e.bullets);
    });
  }
  if (data.education) {
    data.education.forEach(e => parts.push(`${e.degree} ${e.institution}`));
  }
  if (data.skills) {
    const allSkills = [...(data.skills.technical || []), ...(data.skills.soft || []), ...(data.skills.tools || [])];
    parts.push(allSkills.join(' '));
  }
  if (data.certifications) {
    data.certifications.forEach(c => parts.push(c.name));
  }
  return parts.join('\n');
}
