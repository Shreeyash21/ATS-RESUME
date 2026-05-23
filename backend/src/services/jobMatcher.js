// Job Description Matching Engine using TF-IDF and keyword analysis

export const matchWithJobDescription = (resumeText, jobDescription, parsedData) => {
  const resumeTokens = tokenize(resumeText || '');
  const jobTokens = tokenize(jobDescription);

  // Extract keywords from job description
  const jobKeywords = extractKeywords(jobDescription);
  const resumeKeywords = extractKeywords(resumeText || '');

  // Calculate TF-IDF cosine similarity
  const matchScore = calculateCosineSimilarity(resumeTokens, jobTokens);

  // Find matched and missing keywords
  const matchedKeywords = jobKeywords.filter(k => resumeKeywords.includes(k));
  const missingKeywords = jobKeywords.filter(k => !resumeKeywords.includes(k)).slice(0, 15);

  // Generate suggestions
  const suggestions = generateSuggestions(missingKeywords, jobDescription, parsedData);

  return {
    matchScore: Math.round(matchScore * 100),
    matchedKeywords: matchedKeywords.slice(0, 20),
    missingKeywords,
    suggestions,
    keywordDensity: Math.round((matchedKeywords.length / Math.max(jobKeywords.length, 1)) * 100)
  };
};

function tokenize(text) {
  return text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOP_WORDS.has(w));
}

function extractKeywords(text) {
  const tokens = tokenize(text);
  const freq = {};
  tokens.forEach(t => { freq[t] = (freq[t] || 0) + 1; });

  // Also extract multi-word phrases
  const phrases = extractPhrases(text);

  const keywords = Object.entries(freq)
    .filter(([word, count]) => count >= 1 && word.length > 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([word]) => word);

  return [...new Set([...keywords, ...phrases])];
}

function extractPhrases(text) {
  const techPhrases = [
    'machine learning', 'deep learning', 'natural language processing', 'data science',
    'project management', 'agile methodology', 'software development', 'full stack',
    'front end', 'back end', 'cloud computing', 'devops', 'ci/cd', 'rest api',
    'object oriented', 'test driven', 'version control', 'data analysis',
    'problem solving', 'team leadership', 'cross functional', 'stakeholder management'
  ];

  const textLower = text.toLowerCase();
  return techPhrases.filter(p => textLower.includes(p));
}

function calculateCosineSimilarity(tokens1, tokens2) {
  // Build TF vectors
  const tf1 = buildTF(tokens1);
  const tf2 = buildTF(tokens2);

  // Get all unique terms
  const allTerms = new Set([...Object.keys(tf1), ...Object.keys(tf2)]);

  // Calculate dot product and magnitudes
  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  allTerms.forEach(term => {
    const v1 = tf1[term] || 0;
    const v2 = tf2[term] || 0;
    dotProduct += v1 * v2;
    mag1 += v1 * v1;
    mag2 += v2 * v2;
  });

  const magnitude = Math.sqrt(mag1) * Math.sqrt(mag2);
  if (magnitude === 0) return 0;

  return Math.min(1, dotProduct / magnitude);
}

function buildTF(tokens) {
  const tf = {};
  const total = tokens.length;
  tokens.forEach(t => { tf[t] = (tf[t] || 0) + 1; });
  Object.keys(tf).forEach(k => { tf[k] = tf[k] / total; });
  return tf;
}

function generateSuggestions(missingKeywords, jobDescription, parsedData) {
  const suggestions = [];

  if (missingKeywords.length > 5) {
    suggestions.push(`Add these missing keywords to your resume: ${missingKeywords.slice(0, 5).join(', ')}`);
  }

  if (missingKeywords.some(k => ['leadership', 'managed', 'led', 'team'].includes(k))) {
    suggestions.push('Highlight leadership experience and team management skills');
  }

  if (missingKeywords.some(k => ['agile', 'scrum', 'sprint', 'kanban'].includes(k))) {
    suggestions.push('Mention Agile/Scrum methodology experience if applicable');
  }

  if (missingKeywords.some(k => ['python', 'javascript', 'java', 'sql'].includes(k))) {
    suggestions.push('Add specific programming languages mentioned in the job description');
  }

  if (!parsedData?.parsedData?.summary) {
    suggestions.push('Add a professional summary tailored to this specific role');
  }

  suggestions.push('Customize your resume summary to mirror the job description language');
  suggestions.push('Quantify your achievements with specific numbers and percentages');

  return suggestions.slice(0, 6);
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had',
  'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his',
  'how', 'its', 'may', 'new', 'now', 'old', 'see', 'two', 'way', 'who',
  'boy', 'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use', 'with',
  'that', 'this', 'have', 'from', 'they', 'will', 'been', 'more', 'when',
  'your', 'said', 'each', 'which', 'their', 'time', 'about', 'would', 'there',
  'could', 'other', 'into', 'than', 'then', 'some', 'these', 'also', 'very'
]);
