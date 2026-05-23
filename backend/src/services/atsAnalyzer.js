// ATS Score Calculator - Weighted scoring across multiple dimensions

const WEIGHTS = {
  formatting: 0.20,
  keywords: 0.25,
  readability: 0.15,
  sections: 0.15,
  experience: 0.15,
  education: 0.05,
  skills: 0.05
};

export const calculateATSScore = (rawText, parsedData) => {
  const text = rawText || '';
  const data = parsedData || {};

  const scores = {
    formatting: scoreFormatting(text, data),
    keywords: scoreKeywords(text),
    readability: scoreReadability(text),
    sections: scoreSections(text, data),
    experience: scoreExperience(data),
    education: scoreEducation(data),
    skills: scoreSkills(data)
  };

  const overall = Math.round(
    Object.entries(WEIGHTS).reduce((sum, [key, weight]) => sum + scores[key].score * weight, 0)
  );

  const details = Object.entries(scores).reduce((acc, [key, val]) => {
    acc[key] = { score: val.score, feedback: val.feedback, issues: val.issues };
    return acc;
  }, {});

  return { overall, ...scores, details };
};

function scoreFormatting(text, data) {
  let score = 100;
  const issues = [];
  const feedback = [];

  // Check for tables (bad for ATS)
  if (text.includes('|') && text.split('|').length > 5) {
    score -= 15;
    issues.push('Tables detected - ATS systems struggle with tables');
  }

  // Check for special characters
  const specialChars = (text.match(/[★☆✓✗▶◆]/g) || []).length;
  if (specialChars > 5) {
    score -= 10;
    issues.push('Special characters may not parse correctly');
  }

  // Check length (too short or too long)
  const wordCount = text.split(/\s+/).length;
  if (wordCount < 200) {
    score -= 20;
    issues.push('Resume is too short (under 200 words)');
  } else if (wordCount > 1000) {
    score -= 10;
    issues.push('Resume may be too long for ATS parsing');
  } else {
    feedback.push('Good resume length');
  }

  // Check for contact info
  if (data.email) feedback.push('Email found');
  else { score -= 10; issues.push('No email address detected'); }

  if (data.phone) feedback.push('Phone number found');
  else { score -= 5; issues.push('No phone number detected'); }

  return { score: Math.max(0, score), feedback, issues };
}

function scoreKeywords(text) {
  let score = 0;
  const feedback = [];
  const issues = [];
  const textLower = text.toLowerCase();

  const powerVerbs = ['achieved', 'improved', 'developed', 'led', 'managed', 'created', 'designed',
    'implemented', 'increased', 'reduced', 'built', 'launched', 'optimized', 'delivered', 'spearheaded'];

  const foundVerbs = powerVerbs.filter(v => textLower.includes(v));
  const verbScore = Math.min(40, foundVerbs.length * 4);
  score += verbScore;

  if (foundVerbs.length >= 5) feedback.push(`Strong action verbs: ${foundVerbs.slice(0, 3).join(', ')}...`);
  else issues.push('Add more action verbs (achieved, improved, led, etc.)');

  // Quantification check
  const numbers = (text.match(/\d+%|\$\d+|\d+\+|\d+x/g) || []).length;
  const quantScore = Math.min(30, numbers * 5);
  score += quantScore;

  if (numbers >= 3) feedback.push(`${numbers} quantified achievements found`);
  else issues.push('Add more quantified results (%, $, numbers)');

  // Industry keywords
  const industryTerms = ['agile', 'scrum', 'api', 'cloud', 'data', 'analytics', 'strategy',
    'stakeholder', 'cross-functional', 'scalable', 'architecture', 'pipeline'];
  const foundTerms = industryTerms.filter(t => textLower.includes(t));
  score += Math.min(30, foundTerms.length * 3);

  if (foundTerms.length > 0) feedback.push(`Industry keywords: ${foundTerms.slice(0, 3).join(', ')}`);

  return { score: Math.min(100, score), feedback, issues };
}

function scoreReadability(text) {
  let score = 70;
  const feedback = [];
  const issues = [];

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
  const avgSentenceLength = sentences.length > 0
    ? text.split(/\s+/).length / sentences.length : 0;

  if (avgSentenceLength > 30) {
    score -= 15;
    issues.push('Sentences are too long - keep bullet points concise');
  } else if (avgSentenceLength < 5) {
    score -= 10;
    issues.push('Content may be too fragmented');
  } else {
    score += 10;
    feedback.push('Good sentence length');
  }

  // Check for bullet points
  const bullets = (text.match(/^[•\-*▪►]/gm) || []).length;
  if (bullets >= 5) {
    score += 15;
    feedback.push(`${bullets} bullet points found - good structure`);
  } else {
    score -= 10;
    issues.push('Use more bullet points for better ATS parsing');
  }

  // Check for consistent formatting
  const allCaps = (text.match(/\b[A-Z]{4,}\b/g) || []).length;
  if (allCaps > 10) {
    score -= 5;
    issues.push('Excessive ALL CAPS text detected');
  }

  return { score: Math.max(0, Math.min(100, score)), feedback, issues };
}

function scoreSections(text, data) {
  let score = 0;
  const feedback = [];
  const issues = [];
  const textLower = text.toLowerCase();

  const requiredSections = [
    { name: 'Contact Info', check: () => data.email || data.phone, weight: 20 },
    { name: 'Summary/Objective', check: () => textLower.match(/summary|objective|profile/), weight: 15 },
    { name: 'Experience', check: () => textLower.match(/experience|employment|work history/), weight: 25 },
    { name: 'Education', check: () => textLower.match(/education|degree|university|college/), weight: 20 },
    { name: 'Skills', check: () => textLower.match(/skills|technologies|competencies/), weight: 20 }
  ];

  requiredSections.forEach(section => {
    if (section.check()) {
      score += section.weight;
      feedback.push(`✓ ${section.name} section found`);
    } else {
      issues.push(`✗ Missing ${section.name} section`);
    }
  });

  return { score, feedback, issues };
}

function scoreExperience(data) {
  let score = 50;
  const feedback = [];
  const issues = [];

  const experience = data.experience || [];

  if (experience.length === 0) {
    score = 20;
    issues.push('No work experience detected');
    return { score, feedback, issues };
  }

  if (experience.length >= 2) {
    score += 20;
    feedback.push(`${experience.length} positions found`);
  }

  const totalBullets = experience.reduce((sum, e) => sum + (e.bullets?.length || 0), 0);
  if (totalBullets >= 6) {
    score += 20;
    feedback.push(`${totalBullets} achievement bullets found`);
  } else {
    score -= 10;
    issues.push('Add more bullet points to describe achievements');
  }

  // Check for dates
  const hasDates = experience.some(e => e.startDate || e.endDate);
  if (!hasDates) {
    score -= 10;
    issues.push('Employment dates not clearly detected');
  }

  return { score: Math.max(0, Math.min(100, score)), feedback, issues };
}

function scoreEducation(data) {
  let score = 50;
  const feedback = [];
  const issues = [];

  const education = data.education || [];

  if (education.length === 0) {
    issues.push('No education section detected');
    return { score: 30, feedback, issues };
  }

  score += 30;
  feedback.push(`${education.length} education entry found`);

  if (education[0]?.degree) {
    score += 20;
    feedback.push('Degree information found');
  }

  return { score: Math.min(100, score), feedback, issues };
}

function scoreSkills(data) {
  let score = 0;
  const feedback = [];
  const issues = [];

  const skills = data.skills || {};
  const techSkills = skills.technical || [];
  const softSkills = skills.soft || [];

  if (techSkills.length >= 5) {
    score += 60;
    feedback.push(`${techSkills.length} technical skills found`);
  } else if (techSkills.length > 0) {
    score += 30;
    issues.push('Add more technical skills');
  } else {
    issues.push('No technical skills detected');
  }

  if (softSkills.length >= 3) {
    score += 40;
    feedback.push(`${softSkills.length} soft skills found`);
  } else {
    score += 10;
    issues.push('Add soft skills (leadership, communication, etc.)');
  }

  return { score: Math.min(100, score), feedback, issues };
}
