import Resume from '../models/Resume.js';
import User from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import { parseResume } from '../services/resumeParser.js';

export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) return next(new AppError('No file uploaded', 400));

    const { title } = req.body;
    const fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'docx';

    // Parse resume text
    const { rawText, parsedData } = await parseResume(req.file.buffer, fileType);

    const resume = await Resume.create({
      user: req.user._id,
      title: title || req.file.originalname.replace(/\.[^/.]+$/, ''),
      originalFileName: req.file.originalname,
      fileType,
      rawText,
      parsedData
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, { $inc: { totalResumes: 1 } });

    res.status(201).json({ success: true, message: 'Resume uploaded and parsed', resume });
  } catch (error) {
    next(error);
  }
};

export const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id, isActive: true })
      .select('-rawText')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: resumes.length, resumes });
  } catch (error) {
    next(error);
  }
};

export const getResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return next(new AppError('Resume not found', 404));
    res.json({ success: true, resume });
  } catch (error) {
    next(error);
  }
};

export const updateResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!resume) return next(new AppError('Resume not found', 404));
    res.json({ success: true, message: 'Resume updated', resume });
  } catch (error) {
    next(error);
  }
};

export const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isActive: false },
      { new: true }
    );
    if (!resume) return next(new AppError('Resume not found', 404));
    await User.findByIdAndUpdate(req.user._id, { $inc: { totalResumes: -1 } });
    res.json({ success: true, message: 'Resume deleted' });
  } catch (error) {
    next(error);
  }
};

export const getResumeText = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id }).select('rawText title');
    if (!resume) return next(new AppError('Resume not found', 404));
    res.json({ success: true, rawText: resume.rawText, title: resume.title });
  } catch (error) {
    next(error);
  }
};
