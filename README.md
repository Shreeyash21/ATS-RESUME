# 🚀 ResumeAI - ATS Resume Analyzer & Builder System

An AI-powered platform to analyze, optimize, and build ATS-compatible resumes.

## ✨ Features

- **ATS Score Analysis** - 7-dimension weighted scoring (formatting, keywords, readability, sections, experience, education, skills)
- **Job Description Matching** - TF-IDF cosine similarity engine with keyword gap analysis
- **AI Resume Optimization** - GPT-4/Gemini powered bullet point improvement, summary generation
- **Resume Builder** - Live editor with ATS-compatible templates and PDF export
- **AI Cover Letter Generator** - Tailored cover letters with tone selection
- **AI Career Chat** - Conversational career assistant
- **Interview Prep** - AI-generated interview questions by role and difficulty
- **Dashboard Analytics** - Score history, radar charts, skill analysis

## 🛠 Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Zustand  
**Backend:** Node.js, Express.js, MongoDB/Mongoose, JWT Auth  
**AI:** OpenAI GPT-3.5/4, Google Gemini (fallback), mock responses for demo  
**Parsing:** pdf-parse, mammoth (DOCX), custom NLP extraction  

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (optional, has mock fallback)

### Installation

```bash
# Install all dependencies
npm install --workspace=frontend
npm install --workspace=backend

# Or use the batch file on Windows
start-dev.bat
```

### Configuration

Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/ats_resume
JWT_SECRET=your_secret_key
OPENAI_API_KEY=sk-...        # Optional - uses mock if not set
GEMINI_API_KEY=AIza...       # Optional fallback
```

### Running

```bash
# Start backend (port 5000)
cd backend && npm run dev

# Start frontend (port 5173)  
cd frontend && npm run dev
```

Or double-click `start-dev.bat` on Windows.

## 📁 Project Structure

```
ATS RESUME/
├── backend/
│   └── src/
│       ├── config/         # Database config
│       ├── controllers/    # Route handlers
│       ├── middleware/     # Auth, upload, rate limiting
│       ├── models/         # MongoDB schemas
│       ├── routes/         # API routes
│       └── services/       # ATS analyzer, job matcher, AI, parser
├── frontend/
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── layouts/        # Dashboard layout
│       ├── lib/            # API client
│       ├── pages/          # All page components
│       └── store/          # Zustand state management
└── start-dev.bat           # Windows startup script
```

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| POST | /api/resumes/upload | Upload resume |
| POST | /api/analyze/ats/:id | Run ATS analysis |
| POST | /api/analyze/job-match/:id | Job description match |
| POST | /api/ai/improve-section | AI text improvement |
| POST | /api/ai/generate-summary | AI summary generation |
| POST | /api/ai/cover-letter | Generate cover letter |
| POST | /api/ai/chat | Career assistant chat |
| POST | /api/ai/interview-questions | Interview prep |
| GET | /api/dashboard/stats | Dashboard statistics |

## 🎨 UI Features

- Dark futuristic theme with glassmorphism
- Animated score rings and progress bars
- Radar charts for score breakdown
- Responsive sidebar navigation
- Drag-and-drop file upload
- Real-time resume preview
- PDF export from builder
