import Resume from '../models/Resume.js';
import CoverLetter from '../models/CoverLetter.js';
import { AppError } from '../middleware/errorHandler.js';
import { callAI } from '../services/aiService.js';

export const improveSection = async (req, res, next) => {
  try {
    const { text, section, context } = req.body;
    if (!text) return next(new AppError('Text is required', 400));

    const prompt = `You are an expert resume writer and ATS optimization specialist.
Improve the following ${section || 'resume'} section to be more impactful, ATS-friendly, and professional.
Use strong action verbs, quantify achievements where possible, and ensure it passes ATS systems.

Original text:
${text}

${context ? `Context: ${context}` : ''}

Provide ONLY the improved text without any explanation or preamble.`;

    const improved = await callAI(prompt);
    res.json({ success: true, original: text, improved });
  } catch (error) {
    next(error);
  }
};

export const generateSummary = async (req, res, next) => {
  try {
    const { resumeId, targetRole, yearsOfExperience } = req.body;
    const resume = await Resume.findOne({ _id: resumeId, user: req.user._id });
    if (!resume) return next(new AppError('Resume not found', 404));

    const skills = resume.parsedData?.skills?.technical?.join(', ') || '';
    const experience = resume.parsedData?.experience?.map(e => `${e.title} at ${e.company}`).join(', ') || '';

    const prompt = `Write a compelling, ATS-optimized professional summary for a resume.
Target Role: ${targetRole || 'Software Professional'}
Years of Experience: ${yearsOfExperience || '3+'}
Key Skills: ${skills}
Experience: ${experience}

Write a 3-4 sentence professional summary that:
1. Starts with a strong professional identity statement
2. Highlights key skills and expertise
3. Mentions notable achievements or value proposition
4. Is ATS-friendly with relevant keywords

Provide ONLY the summary text.`;

    const summary = await callAI(prompt);
    res.json({ success: true, summary });
  } catch (error) {
    next(error);
  }
};

export const generateCoverLetter = async (req, res, next) => {
  try {
    const { resumeId, jobTitle, company, jobDescription, tone } = req.body;
    if (!jobTitle || !company) return next(new AppError('Job title and company are required', 400));

    let resumeContext = '';
    if (resumeId) {
      const resume = await Resume.findOne({ _id: resumeId, user: req.user._id });
      if (resume) {
        resumeContext = `Candidate: ${resume.parsedData?.name || req.user.name}
Skills: ${resume.parsedData?.skills?.technical?.slice(0, 10).join(', ')}
Recent Experience: ${resume.parsedData?.experience?.[0]?.title} at ${resume.parsedData?.experience?.[0]?.company}`;
      }
    }

    const prompt = `Write a professional cover letter for the following position.
Job Title: ${jobTitle}
Company: ${company}
Tone: ${tone || 'professional'}
${jobDescription ? `Job Description: ${jobDescription.substring(0, 500)}` : ''}
${resumeContext}

Write a compelling 3-paragraph cover letter that:
1. Opens with enthusiasm and the specific role
2. Highlights relevant skills and achievements
3. Closes with a call to action

Format it as a proper letter. Provide ONLY the cover letter content.`;

    const content = await callAI(prompt);

    const coverLetter = await CoverLetter.create({
      user: req.user._id,
      resume: resumeId || undefined,
      jobTitle, company, jobDescription, content,
      tone: tone || 'professional'
    });

    res.json({ success: true, coverLetter });
  } catch (error) {
    next(error);
  }
};

export const chatAssistant = async (req, res, next) => {
  try {
    const { message, history } = req.body;
    if (!message) return next(new AppError('Message is required', 400));

    const systemPrompt = `You are an expert AI career assistant specializing in resume optimization, ATS systems, job searching, and career development. 
You help users improve their resumes, prepare for interviews, and advance their careers.
Be concise, practical, and actionable in your responses.`;

    const conversationHistory = (history || []).slice(-6).map(h => `${h.role}: ${h.content}`).join('\n');
    const prompt = `${systemPrompt}\n\nConversation history:\n${conversationHistory}\n\nUser: ${message}\n\nAssistant:`;

    const response = await callAI(prompt);
    res.json({ success: true, response });
  } catch (error) {
    next(error);
  }
};

export const getInterviewQuestions = async (req, res, next) => {
  try {
    const { resumeId, jobTitle, difficulty } = req.body;
    let context = '';

    if (resumeId) {
      const resume = await Resume.findOne({ _id: resumeId, user: req.user._id });
      if (resume) {
        context = `Skills: ${resume.parsedData?.skills?.technical?.slice(0, 8).join(', ')}
Experience: ${resume.parsedData?.experience?.[0]?.title}`;
      }
    }

    const prompt = `Generate 10 interview questions for a ${jobTitle || 'Software Engineer'} position.
Difficulty: ${difficulty || 'medium'}
${context}

Include a mix of:
- Technical questions (4)
- Behavioral questions (3)  
- Situational questions (2)
- Culture fit questions (1)

Format as JSON array: [{"type": "technical", "question": "...", "tip": "key points to cover"}]
Provide ONLY the JSON array.`;

    const response = await callAI(prompt);
    let questions;
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      questions = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    } catch {
      questions = [{ type: 'general', question: response, tip: '' }];
    }

    res.json({ success: true, questions });
  } catch (error) {
    next(error);
  }
};

export const improveAllBullets = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.resumeId, user: req.user._id });
    if (!resume) return next(new AppError('Resume not found', 404));

    const experience = resume.parsedData?.experience || [];
    const improved = [];

    for (const exp of experience.slice(0, 3)) {
      const bullets = exp.bullets?.slice(0, 5) || [];
      if (bullets.length === 0) continue;

      const prompt = `Improve these resume bullet points for a ${exp.title} role at ${exp.company}.
Make them more impactful with strong action verbs and quantified results where possible.
Keep each bullet concise (1-2 lines).

Original bullets:
${bullets.map((b, i) => `${i + 1}. ${b}`).join('\n')}

Return ONLY a JSON array of improved bullet strings: ["bullet1", "bullet2", ...]`;

      const response = await callAI(prompt);
      let improvedBullets;
      try {
        const jsonMatch = response.match(/\[[\s\S]*\]/);
        improvedBullets = jsonMatch ? JSON.parse(jsonMatch[0]) : bullets;
      } catch {
        improvedBullets = bullets;
      }

      improved.push({ company: exp.company, title: exp.title, original: bullets, improved: improvedBullets });
    }

    res.json({ success: true, improved });
  } catch (error) {
    next(error);
  }
};
