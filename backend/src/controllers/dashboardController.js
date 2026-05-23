import Resume from '../models/Resume.js';
import User from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id, isActive: true })
      .select('title atsScore jobMatches createdAt template fileType');

    const totalResumes = resumes.length;
    const analyzedResumes = resumes.filter(r => r.atsScore?.overall > 0);
    const avgScore = analyzedResumes.length > 0
      ? Math.round(analyzedResumes.reduce((sum, r) => sum + r.atsScore.overall, 0) / analyzedResumes.length)
      : 0;

    const bestScore = analyzedResumes.length > 0
      ? Math.max(...analyzedResumes.map(r => r.atsScore.overall))
      : 0;

    const totalJobMatches = resumes.reduce((sum, r) => sum + (r.jobMatches?.length || 0), 0);
    const recentResumes = resumes.slice(0, 5);

    // Score distribution
    const scoreDistribution = { excellent: 0, good: 0, fair: 0, poor: 0 };
    analyzedResumes.forEach(r => {
      const score = r.atsScore.overall;
      if (score >= 80) scoreDistribution.excellent++;
      else if (score >= 60) scoreDistribution.good++;
      else if (score >= 40) scoreDistribution.fair++;
      else scoreDistribution.poor++;
    });

    res.json({
      success: true,
      stats: {
        totalResumes,
        avgScore,
        bestScore,
        totalJobMatches,
        analyzedCount: analyzedResumes.length,
        scoreDistribution,
        recentResumes
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getScoreHistory = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id, isActive: true, 'atsScore.overall': { $gt: 0 } })
      .select('title atsScore createdAt')
      .sort({ 'atsScore.lastAnalyzed': -1 })
      .limit(10);

    const history = resumes.map(r => ({
      id: r._id,
      title: r.title,
      overall: r.atsScore.overall,
      formatting: r.atsScore.formatting,
      keywords: r.atsScore.keywords,
      readability: r.atsScore.readability,
      sections: r.atsScore.sections,
      date: r.atsScore.lastAnalyzed || r.createdAt
    }));

    res.json({ success: true, history });
  } catch (error) {
    next(error);
  }
};

export const getSkillsAnalysis = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id, isActive: true })
      .select('parsedData.skills');

    const skillCount = {};
    resumes.forEach(r => {
      const allSkills = [
        ...(r.parsedData?.skills?.technical || []),
        ...(r.parsedData?.skills?.tools || [])
      ];
      allSkills.forEach(skill => {
        const s = skill.toLowerCase().trim();
        if (s) skillCount[s] = (skillCount[s] || 0) + 1;
      });
    });

    const topSkills = Object.entries(skillCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([skill, count]) => ({ skill, count }));

    res.json({ success: true, topSkills });
  } catch (error) {
    next(error);
  }
};
