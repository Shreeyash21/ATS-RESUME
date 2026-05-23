import mongoose from 'mongoose';

const coverLetterSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
  jobTitle: { type: String, required: true },
  company: { type: String, required: true },
  jobDescription: { type: String },
  content: { type: String, required: true },
  tone: { type: String, enum: ['professional', 'enthusiastic', 'formal', 'creative'], default: 'professional' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('CoverLetter', coverLetterSchema);
