import OpenAI from 'openai';
import axios from 'axios';

let openaiClient = null;

const getOpenAIClient = () => {
  if (!openaiClient && process.env.OPENAI_API_KEY) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
};

export const callAI = async (prompt) => {
  // Try OpenAI first
  if (process.env.OPENAI_API_KEY) {
    try {
      return await callOpenAI(prompt);
    } catch (error) {
      console.error('OpenAI error:', error.message);
    }
  }

  // Fallback to Gemini
  if (process.env.GEMINI_API_KEY) {
    try {
      return await callGemini(prompt);
    } catch (error) {
      console.error('Gemini error:', error.message);
    }
  }

  // Fallback to mock response for demo
  return generateMockResponse(prompt);
};

async function callOpenAI(prompt) {
  const client = getOpenAIClient();
  const response = await client.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1000,
    temperature: 0.7
  });
  return response.choices[0].message.content.trim();
}

async function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const response = await axios.post(url, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: 1000, temperature: 0.7 }
  });
  return response.data.candidates[0].content.parts[0].text.trim();
}

function generateMockResponse(prompt) {
  if (prompt.includes('cover letter')) {
    return `Dear Hiring Manager,

I am writing to express my strong interest in this position. With my background in software development and proven track record of delivering high-quality solutions, I am confident I would be a valuable addition to your team.

Throughout my career, I have developed expertise in building scalable applications, collaborating with cross-functional teams, and driving technical initiatives that deliver measurable business impact. My experience aligns well with the requirements outlined in your job description.

I am excited about the opportunity to contribute to your organization and would welcome the chance to discuss how my skills can benefit your team. Thank you for considering my application.

Sincerely,
[Your Name]`;
  }

  if (prompt.includes('interview questions')) {
    return `[
      {"type": "technical", "question": "Describe your experience with system design and scalability.", "tip": "Discuss specific systems you've designed, trade-offs made, and scale achieved"},
      {"type": "technical", "question": "How do you approach debugging a complex production issue?", "tip": "Walk through your systematic debugging process with a real example"},
      {"type": "behavioral", "question": "Tell me about a time you led a challenging project.", "tip": "Use STAR method: Situation, Task, Action, Result"},
      {"type": "behavioral", "question": "Describe a situation where you had to learn a new technology quickly.", "tip": "Show adaptability and learning agility"},
      {"type": "technical", "question": "What is your experience with CI/CD pipelines?", "tip": "Mention specific tools: Jenkins, GitHub Actions, CircleCI"},
      {"type": "situational", "question": "How would you handle a disagreement with a senior engineer?", "tip": "Show professionalism, data-driven approach, and respect"},
      {"type": "behavioral", "question": "Give an example of when you improved a process or system.", "tip": "Quantify the improvement with metrics"},
      {"type": "technical", "question": "How do you ensure code quality in your projects?", "tip": "Mention code reviews, testing, linting, documentation"},
      {"type": "situational", "question": "How would you prioritize multiple urgent tasks?", "tip": "Discuss prioritization frameworks and communication"},
      {"type": "culture", "question": "What motivates you in your work?", "tip": "Be authentic and align with company values"}
    ]`;
  }

  if (prompt.includes('summary')) {
    return `Results-driven software professional with 3+ years of experience building scalable web applications and leading cross-functional teams. Proven expertise in modern JavaScript frameworks, cloud infrastructure, and agile methodologies. Passionate about delivering high-quality solutions that drive business growth and improve user experience. Seeking to leverage technical skills and leadership abilities to contribute to innovative projects.`;
  }

  return `Here is an improved version of your content with stronger action verbs, better quantification, and ATS-optimized language. The text has been enhanced to highlight key achievements and align with industry standards for maximum impact.`;
}
