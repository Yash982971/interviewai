# InterviewAI — MVP

"Practice interviews based on YOUR resume."

This is the **first build pass (Core MVP)** of the InterviewAI portal described in the spec:

- Auth (signup/login, JWT)
- Resume upload (PDF/DOCX) → text extraction → AI analysis (skills, projects, experience,
  resume score, ATS score, weak areas, learning roadmap, etc.)
- AI Interview Mode: questions generated only from the candidate's resume, with real
  context-aware follow-up questions (e.g. "I used Redux" → "Why Redux over Context API?")
- Answer evaluation (score, technical accuracy, confidence, communication, grammar,
  fluency, completeness, suggestions, ideal answer)
- Interview session summary (strengths/weaknesses/suggestions)
- Dashboard (resume score, ATS score, strong/weak areas, progress chart, recommendations)

**Not yet built** (planned for the next passes): voice interview (TTS/STT), integrated
coding interview with a code judge, admin panel, gamification (streaks/badges/leaderboard),
LinkedIn/GitHub/portfolio analysis, PDF report export, email reports.

## Stack

- Frontend: React (Vite), Tailwind CSS, React Router, Framer Motion, Chart.js, React Hook Form
- Backend: Node.js, Express.js, MongoDB (Mongoose), JWT auth, Multer, pdf-parse, mammoth
- AI: OpenAI API (chat completions, JSON mode) for resume analysis, question generation,
  answer evaluation, and session summaries

## Project structure

```
interviewai/
  backend/
    config/db.js
    models/            User, Resume, InterviewSession, Question, Answer
    middleware/        auth, errorHandler, upload (multer), rateLimiter
    controllers/       auth, resume, interview, dashboard
    routes/            auth, resume, interview, dashboard
    services/          openaiService.js (all AI prompts), resumeParserService.js (PDF/DOCX)
    server.js
    .env.example
  frontend/
    src/
      api/axios.js
      context/AuthContext.jsx
      components/      Navbar, ProtectedRoute, Card, Loader, ScoreChart
      pages/            Landing, Login, Signup, ResumeUpload, Dashboard, Interview
      App.jsx, main.jsx, index.css
```

## Setup

### 1. Prerequisites

- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) — or update `MONGO_URI` in `.env`
- An OpenAI API key

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # already copied for you; edit OPENAI_API_KEY and JWT_SECRET
npm run dev            # starts on http://localhost:5000
```

Required `.env` values to fill in:

```
OPENAI_API_KEY=sk-...your real key...
JWT_SECRET=...any long random string...
```

Start local MongoDB (if not already running), e.g.:

```bash
mongod --dbpath /path/to/your/data/db
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev             # starts on http://localhost:5173, proxies /api to :5000
```

Open http://localhost:5173.

## How the AI interview loop works

1. `POST /api/interview/start` — loads the user's active resume analysis, asks the model
   for one question grounded in that resume + interview type.
2. `POST /api/interview/answer` — evaluates the candidate's answer, then asks the model for
   the *next* question using the full question/answer history (so it can naturally follow up
   on something the candidate just said, like "I used Redux").
3. `POST /api/interview/:sessionId/end` — asks the model to summarize the whole session into
   strengths/weaknesses/suggestions and an overall score.

All AI calls are centralized in `backend/services/openaiService.js` — that's the file to
edit if you want to change prompts, switch models, or swap in Gemini instead of OpenAI.

## Notes / known limitations of this pass

- Resume files are parsed for text and then deleted from disk; only extracted text +
  AI analysis is stored in MongoDB (no Cloudinary integration yet since this pass doesn't
  need persistent file storage — add it later if you want to keep the original file).
- No refresh tokens — JWT expires after `JWT_EXPIRES_IN` (default 7d) and the user must
  log in again.
- No file size/type validation beyond PDF/DOCX + 5MB (see `middleware/upload.js`).
- Rate limiting is a simple global limiter (`middleware/rateLimiter.js`) — tune per-route
  limits before production use.

## Next passes (not yet built)

- Voice interview mode (Web Speech API or a TTS/STT provider)
- Integrated coding interview with a sandboxed code execution judge (multi-language)
- Admin panel (user management, question DB, usage analytics)
- Gamification: streaks, badges, leaderboard, daily challenge
- LinkedIn/GitHub/portfolio analysis, PDF report export, email reports
- Docker Compose + production deployment config

Chaliye, poora workflow simple bhasha mein samjhata hoon — pehle overall flow, phir file-by-file kya kaam karti hai example ke saath.

## 1. Poora Workflow (User ka Journey)

```
User signup/login karta hai
        ↓
Resume upload karta hai (PDF/DOCX)
        ↓
Backend resume se TEXT nikalta hai
        ↓
Us text ko OpenAI ko bhejta hai → AI resume analyze karta hai
        ↓
Dashboard pe skills, score, weak areas dikhta hai
        ↓
User "Start Interview" click karta hai
        ↓
AI resume se hi question banata hai
        ↓
User answer deta hai → AI usko score/feedback deta hai
        ↓
AI agla question banata hai (pichle answer ke basis pe follow-up)
        ↓
Interview end hone pe AI poora summary deta hai
```

## 2. Backend Files — Kaam Kya Hai

**`models/` folder** — Yeh sirf database ka "structure" define karta hai (MongoDB mein data kaise store hoga)

- `User.js` → user ka naam, email, password (hashed) store karta hai. Example: jab aap signup karte ho, ek naya User document banta hai.
- `Resume.js` → resume ka text aur AI ka analysis (skills, score, weak areas) store karta hai.
- `InterviewSession.js`, `Question.js`, `Answer.js` → ek interview session, uske sawaal, aur unke jawaab store karte hain.

**`middleware/` folder** — Yeh "checkpoints" hain jo request ke beech mein chalte hain

- `auth.js` → check karta hai ki request ke saath valid JWT token hai ya nahi (login hai ya nahi). Example: agar token galat hai, "Not authorized" error deta hai.
- `upload.js` → Multer se file upload handle karta hai — sirf PDF/DOCX allow karta hai, size limit 5MB.
- `errorHandler.js` → agar kahin bhi error aaye, use ek clean JSON response mein badal deta hai.
- `rateLimiter.js` → ek user zyada requests na bheje (spam se bachata hai).

**`services/` folder** — Yeh asli "logic" hai (sabse important)

- `resumeParserService.js` → PDF/DOCX file se plain text nikalta hai. Example: aapka resume PDF hai → yeh usko readable text banata hai.
- `openaiService.js` → **saare AI calls yahin hote hain**:
  - `analyzeResume()` → resume text bhejta hai, AI se skills/score/weak areas nikalwata hai
  - `generateQuestion()` → resume + pichli baatcheet dekh kar next question banata hai
  - `evaluateAnswer()` → user ke answer ko score karta hai
  - `summarizeSession()` → poore interview ka summary banata hai

**`controllers/` folder** — Yeh decide karta hai ki kisi request pe kya karna hai (services ko use karke)

- `authController.js` → register/login ka logic (password check, token banana)
- `resumeController.js` → file upload receive karta hai → parser service call karta hai → openaiService call karta hai → database mein save karta hai
- `interviewController.js` → interview start/answer/end ka poora flow yahin hai
- `dashboardController.js` → dashboard ke liye stats calculate karta hai

**`routes/` folder** — Yeh URL ko controller se jodta hai

Example: `routes/authRoutes.js` mein likha hai:
```js
router.post("/register", register);  // jab koi /api/auth/register pe POST kare, register function chalega
```

**`server.js`** — Sabse pehla file jo chalta hai. Ye sab routes ko jodta hai, database connect karta hai, aur server start karta hai (`npm run dev` isi ko chalata hai).

## 3. Frontend Files — Kaam Kya Hai

**`pages/` folder** — Har page ek screen hai

- `Landing.jsx` → homepage
- `Signup.jsx` / `Login.jsx` → form bharke account banana/login karna
- `ResumeUpload.jsx` → file choose karke upload karna (backend ke `/api/resume/upload` ko call karta hai)
- `Dashboard.jsx` → backend se stats mangwa kar cards/chart mein dikhata hai
- `Interview.jsx` → poora interview loop yahin hai: question dikhana → answer lena → feedback dikhana → next question

**`components/` folder** — Chhote reusable pieces

- `Navbar.jsx` → upar ka menu bar
- `Card.jsx` → dashboard ke chhote boxes (jaise "Resume Score: 85")
- `ScoreChart.jsx` → progress ka line chart
- `ProtectedRoute.jsx` → agar login nahi hai to Dashboard/Interview page open nahi hone deta

**`context/AuthContext.jsx`** — Poore app mein "kaun login hai" yeh yaad rakhta hai, taaki har page pe alag se check na karna pade

**`api/axios.js`** — Backend ko call karne ka ek shortcut. Har request mein automatically token attach kar deta hai.

## Ek Chhota Example (End-to-End)

1. User `ResumeUpload.jsx` se file upload karta hai
2. Yeh call jaata hai → `routes/resumeRoutes.js` → `middleware/upload.js` (file save karta hai) → `controllers/resumeController.js`
3. Controller `services/resumeParserService.js` se text nikalta hai
4. Fir `services/openaiService.js` ka `analyzeResume()` call hota hai → OpenAI se skills/score aata hai
5. Yeh sab `models/Resume.js` structure mein MongoDB mein save hota hai
6. `Dashboard.jsx` fir yeh data fetch karke user ko dikhata hai

Agar kisi specific file ya flow ko aur detail mein samajhna hai (jaise sirf interview wala part), bata dijiye, main aur deep dive kar dunga.