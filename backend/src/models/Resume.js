import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, default: 'My Resume' },
  originalFileName: { type: String },
  fileType: { type: String, enum: ['pdf', 'docx', 'built'] },
  rawText: { type: String },
  parsedData: {
    name: String,
    email: String,
    phone: String,
    location: String,
    linkedin: String,
    github: String,
    website: String,
    summary: String,
    experience: [{
      company: String,
      title: String,
      startDate: String,
      endDate: String,
      location: String,
      bullets: [String]
    }],
    education: [{
      institution: String,
      degree: String,
      field: String,
      startDate: String,
      endDate: String,
      gpa: String
    }],
    skills: {
      technical: [String],
      soft: [String],
      languages: [String],
      tools: [String]
    },
    certifications: [{
      name: String,
      issuer: String,
      date: String
    }],
    projects: [{
      name: String,
      description: String,
      technologies: [String],
      url: String
    }]
  },
  atsScore: {
    overall: { type: Number, default: 0 },
    formatting: { type: Number, default: 0 },
    keywords: { type: Number, default: 0 },
    readability: { type: Number, default: 0 },
    sections: { type: Number, default: 0 },
    experience: { type: Number, default: 0 },
    education: { type: Number, default: 0 },
    skills: { type: Number, default: 0 },
    lastAnalyzed: Date
  },
  jobMatches: [{
    jobTitle: String,
    company: String,
    jobDescription: String,
    matchScore: Number,
    missingKeywords: [String],
    matchedKeywords: [String],
    suggestions: [String],
    analyzedAt: { type: Date, default: Date.now }
  }],
  aiSuggestions: [{
    type: { type: String },
    original: String,
    improved: String,
    section: String,
    appliedAt: Date
  }],
  isActive: { type: Boolean, default: true },
  template: { type: String, default: 'modern' },
  version: { type: Number, default: 1 }
}, { timestamps: true });

export default mongoose.model('Resume', resumeSchema);
