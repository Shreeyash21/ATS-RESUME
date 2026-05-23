import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

export const parseResume = async (buffer, fileType) => {
  let rawText = '';

  try {
    if (fileType === 'pdf') {
      const data = await pdfParse(buffer);
      rawText = data.text;
    } else if (fileType === 'docx') {
      const result = await mammoth.extractRawText({ buffer });
      rawText = result.value;
    }
  } catch (error) {
    console.error('Parse error:', error.message);
    rawText = '';
  }

  const parsedData = extractStructuredData(rawText);
  return { rawText, parsedData };
};

function extractStructuredData(text) {
  if (!text) return {};

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  return {
    name: extractName(lines),
    email: extractEmail(text),
    phone: extractPhone(text),
    location: extractLocation(text),
    linkedin: extractLinkedIn(text),
    github: extractGitHub(text),
    summary: extractSummary(text),
    experience: extractExperience(text),
    education: extractEducation(text),
    skills: extractSkills(text),
    certifications: extractCertifications(text),
    projects: extractProjects(text)
  };
}

function extractName(lines) {
  // First non-empty line is usually the name
  for (const line of lines.slice(0, 5)) {
    if (line.length > 2 && line.length < 60 && !line.includes('@') && !line.match(/^\d/)) {
      if (!line.toLowerCase().includes('resume') && !line.toLowerCase().includes('curriculum')) {
        return line;
      }
    }
  }
  return '';
}

function extractEmail(text) {
  const match = text.match(/[\w.-]+@[\w.-]+\.\w{2,}/);
  return match ? match[0] : '';
}

function extractPhone(text) {
  const match = text.match(/(\+?[\d\s\-().]{10,15})/);
  return match ? match[0].trim() : '';
}

function extractLocation(text) {
  const patterns = [
    /([A-Z][a-z]+,\s*[A-Z]{2})/,
    /([A-Z][a-z]+,\s*[A-Z][a-z]+)/,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) return m[0];
  }
  return '';
}

function extractLinkedIn(text) {
  const match = text.match(/linkedin\.com\/in\/[\w-]+/i);
  return match ? `https://${match[0]}` : '';
}

function extractGitHub(text) {
  const match = text.match(/github\.com\/[\w-]+/i);
  return match ? `https://${match[0]}` : '';
}

function extractSummary(text) {
  const summaryRegex = /(?:summary|objective|profile|about)\s*[:\n]([\s\S]{50,500}?)(?:\n\n|\n[A-Z])/i;
  const match = text.match(summaryRegex);
  return match ? match[1].trim() : '';
}

function extractExperience(text) {
  const expSection = extractSection(text, ['experience', 'work history', 'employment', 'work experience']);
  if (!expSection) return [];

  const experiences = [];
  const jobBlocks = expSection.split(/\n(?=[A-Z][^a-z\n]{0,50}\n)/);

  for (const block of jobBlocks.slice(0, 5)) {
    const lines = block.split('\n').filter(Boolean);
    if (lines.length < 2) continue;

    const bullets = lines.filter(l => l.match(/^[•\-*▪►]\s/) || l.match(/^[A-Z][a-z].*(?:ed|ing|ized|ated)\s/));

    experiences.push({
      title: lines[0] || '',
      company: lines[1] || '',
      startDate: '',
      endDate: '',
      location: '',
      bullets: bullets.map(b => b.replace(/^[•\-*▪►]\s*/, '').trim()).slice(0, 6)
    });
  }

  return experiences;
}

function extractEducation(text) {
  const eduSection = extractSection(text, ['education', 'academic background', 'qualifications']);
  if (!eduSection) return [];

  const education = [];
  const lines = eduSection.split('\n').filter(Boolean);

  for (let i = 0; i < lines.length && education.length < 3; i++) {
    const line = lines[i];
    if (line.match(/university|college|institute|school|bachelor|master|phd|b\.s\.|m\.s\.|b\.e\.|m\.e\./i)) {
      education.push({
        institution: line,
        degree: lines[i + 1] || '',
        field: '',
        startDate: '',
        endDate: extractYear(line) || extractYear(lines[i + 1] || ''),
        gpa: extractGPA(eduSection)
      });
    }
  }

  return education;
}

function extractSkills(text) {
  const skillsSection = extractSection(text, ['skills', 'technical skills', 'core competencies', 'technologies']);

  const techKeywords = [
    'javascript', 'python', 'java', 'react', 'node', 'angular', 'vue', 'typescript',
    'sql', 'mongodb', 'postgresql', 'mysql', 'redis', 'docker', 'kubernetes', 'aws',
    'azure', 'gcp', 'git', 'linux', 'html', 'css', 'rest', 'graphql', 'express',
    'django', 'flask', 'spring', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin',
    'tensorflow', 'pytorch', 'machine learning', 'deep learning', 'nlp', 'data science',
    'tableau', 'power bi', 'excel', 'figma', 'photoshop', 'jira', 'confluence'
  ];

  const softKeywords = [
    'leadership', 'communication', 'teamwork', 'problem solving', 'analytical',
    'project management', 'agile', 'scrum', 'collaboration', 'critical thinking'
  ];

  const textLower = (skillsSection || text).toLowerCase();
  const technical = techKeywords.filter(k => textLower.includes(k));
  const soft = softKeywords.filter(k => textLower.includes(k));

  return { technical, soft, languages: [], tools: [] };
}

function extractCertifications(text) {
  const certSection = extractSection(text, ['certifications', 'certificates', 'licenses', 'credentials']);
  if (!certSection) return [];

  const certs = [];
  const lines = certSection.split('\n').filter(Boolean);
  lines.slice(0, 5).forEach(line => {
    if (line.length > 5) {
      certs.push({ name: line.replace(/^[•\-*]\s*/, ''), issuer: '', date: extractYear(line) });
    }
  });
  return certs;
}

function extractProjects(text) {
  const projSection = extractSection(text, ['projects', 'personal projects', 'key projects']);
  if (!projSection) return [];

  const projects = [];
  const lines = projSection.split('\n').filter(Boolean);

  for (let i = 0; i < lines.length && projects.length < 4; i++) {
    if (lines[i].length > 5 && !lines[i].match(/^[•\-*]/)) {
      projects.push({
        name: lines[i],
        description: lines[i + 1] || '',
        technologies: [],
        url: ''
      });
    }
  }
  return projects;
}

function extractSection(text, keywords) {
  for (const keyword of keywords) {
    const regex = new RegExp(`(?:^|\\n)${keyword}[:\\s]*\\n([\\s\\S]{20,1000}?)(?:\\n[A-Z][A-Z\\s]{3,}\\n|$)`, 'i');
    const match = text.match(regex);
    if (match) return match[1];
  }
  return null;
}

function extractYear(text) {
  const match = text.match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : '';
}

function extractGPA(text) {
  const match = text.match(/GPA[:\s]*([\d.]+)/i);
  return match ? match[1] : '';
}
