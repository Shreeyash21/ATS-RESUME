import Resume from '../models/Resume.js';
import { AppError } from '../middleware/errorHandler.js';
import { calculateATSScore } from '../services/atsAnalyzer.js';
import { matchWithJobDescription } from '../services/jobMatcher.js';

export const analyzeResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.resumeId, user: req.user._id });
    if (!resume) return next(new AppError('Resume not found', 404));
    if (!resume.rawText) return next(new AppError('Resume has no parsed text', 400));

    const atsScore = calculateATSScore(resume.rawText, resume.parsedData);

    resume.atsScore = { ...atsScore, lastAnalyzed: new Date() };
    await resume.save();

    res.json({ success: true, message: 'ATS analysis complete', atsScore: resume.atsScore, details: atsScore.details });
  } catch (error) {
    next(error);
  }
};

export const matchJobDescription = async (req, res, next) => {
  try {
    const { jobDescription, jobTitle, company } = req.body;
    if (!jobDescription) return next(new AppError('Job description is required', 400));

    const resume = await Resume.findOne({ _id: req.params.resumeId, user: req.user._id });
    if (!resume) return next(new AppError('Resume not found', 404));

    const matchResult = matchWithJobDescription(resume.rawText, jobDescription, resume.parsedData);

    const jobMatch = {
      jobTitle: jobTitle || 'Unknown Position',
      company: company || 'Unknown Company',
      jobDescription,
      matchScore: matchResult.matchScore,
      missingKeywords: matchResult.missingKeywords,
      matchedKeywords: matchResult.matchedKeywords,
      suggestions: matchResult.suggestions,
      analyzedAt: new Date()
    };

    resume.jobMatches.unshift(jobMatch);
    if (resume.jobMatches.length > 10) resume.jobMatches = resume.jobMatches.slice(0, 10);
    await resume.save();

    res.json({ success: true, message: 'Job match analysis complete', result: matchResult });
  } catch (error) {
    next(error);
  }
};

export const getAnalysisHistory = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.resumeId, user: req.user._id })
      .select('atsScore jobMatches title');
    if (!resume) return next(new AppError('Resume not found', 404));
    res.json({ success: true, atsScore: resume.atsScore, jobMatches: resume.jobMatches, title: resume.title });
  } catch (error) {
    next(error);
  }
};
