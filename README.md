# Matchly.ai

AI-powered Resume-to-Job-Description matcher that scores semantic fit, surfaces missing skills, and generates actionable resume improvements.

**[Live Demo](https://your-vercel-url.vercel.app)** · **[Interactive API Docs](https://your-render-url.onrender.com/docs)**

---

## Preview

> Add a screenshot or GIF of the `/dashboard` Overview here (e.g. `![Matchly.ai Dashboard](./docs/dashboard.png)`).

---

## Features

- **Semantic Resume-to-JD Scoring:** Computes cosine similarity between Gemini embeddings of your resume (PDF/DOCX) and target job description.
- **Explainable Skill-Gap Detection:** Cross-references both documents against a curated tech-skill taxonomy to list exact matched and missing skills.
- **Structured AI Suggestions:** Prompts Gemini in JSON mode to return 3–5 concrete, role-specific resume edits.
- **Analytics Dashboard (`/dashboard`):** Tracks total resumes analyzed, average ATS score, monthly trends, top skill gaps, and recent analyses.
- **Job & Application Tracking (`/job-matches`, `/saved-jobs`, `/history`):** Label matches with job title and company, bookmark favorites, update application status (`not_applied`, `applied`, `interviewing`, `rejected`, `offer`), and filter/sort full history.
- **Read-Only Demo Mode:** Visitors can explore the full dashboard with realistic sample data without creating an account.
- **Authentication & Account Management:** JWT-based registration, login, profile updates, password changes, and account deletion (`/settings`).

---

## Tech Stack

| Layer                | Technology                                                          |
| -------------------- | ------------------------------------------------------------------- |
| **Frontend**         | React 18, Vite, Tailwind CSS, React Router, Recharts, Framer Motion |
| **Backend**          | Python 3.12, FastAPI (MVC), Motor (async MongoDB), PyJWT, bcrypt    |
| **AI / Embeddings**  | Google Gemini (`gemini-embedding-001`, `gemini-3.5-flash-lite`)     |
| **Database & Cache** | MongoDB Atlas, Redis (optional embedding cache)                     |
| **Deployment**       | Docker, Render (backend), Vercel (frontend)                         |

---

## Architecture

```
┌──────────────────┐     HTTPS + JWT Bearer     ┌──────────────────────┐
│  React + Vite    │ ─────────────────────────▶ │   FastAPI (MVC)      │
│  (Tailwind CSS)  │                            │  routes/controllers  │
└──────────────────┘                            └──────────┬───────────┘
                                                           │
            ┌──────────────────────────────────────────────┼──────────────────────────────┐
            ▼                                              ▼                              ▼
┌───────────────────────┐                      ┌───────────────────────┐      ┌───────────────────────┐
│ Text Extraction       │                      │ Gemini Embeddings     │      │ Gemini LLM (JSON)     │
│ (pdfplumber / docx)   │                      │ (gemini-embedding-001)│      │ (3.5-flash-lite)      │
└───────────┬───────────┘                      └───────────┬───────────┘      └───────────┬───────────┘
            │                                              │                              │
            ▼                                              ▼                              │
┌───────────────────────┐                      ┌───────────────────────┐                  │
│ Skill-Gap Taxonomy    │                      │ Cosine Similarity     │                  │
│ (app/data/skills.json)│                      │ (0–100% match score)  │                  │
└───────────┬───────────┘                      └───────────┬───────────┘                  │
            │                                              │                              │
            └──────────────────────────────────────────────┼──────────────────────────────┘
                                                           ▼
                                            ┌──────────────────────────────┐
                                            │ MongoDB Atlas (users/matches)│
                                            │ Redis (embedding cache)      │
                                            └──────────────────────────────┘
```

---

## How It Works

**Hybrid Semantic + Explainable Scoring:** Pure keyword matching misses paraphrased experience (e.g., "built REST APIs" vs. "backend development"), while pure vector similarity is a black box. Matchly.ai runs both in parallel: Gemini's `gemini-embedding-001` generates document/query embeddings for cosine similarity, while a deterministic pass against `app/data/skills.json` surfaces exact matched and missing skills. This gives candidates both a semantic score and an explainable checklist.

**Caching with Graceful Degradation:** Embedding API calls are the primary latency and cost bottleneck. Each resume/JD text is SHA-256 hashed and cached in Redis (`7-day` TTL). If Redis is unconfigured or unreachable, the service logs a warning and falls back to calling Gemini directly rather than failing the request.

**MVC Backend & Per-User Analytics:** The FastAPI backend separates routes, controllers, models, and services. All match records are scoped by `user_id` via `PyJWT` bearer middleware, enabling `/api/dashboard` and `/api/stats` to aggregate real-time monthly trends, skill-gap frequencies, and per-skill mastery percentages directly from MongoDB.

---

## Local Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Add your GEMINI_API_KEY, JWT_SECRET, MONGO_URI, and optional REDIS_URL

python3 -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend runs at `http://localhost:8000` (Swagger UI at `http://localhost:8000/docs`).

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

### Docker (Alternative)

```bash
cp backend/.env.example backend/.env
# Configure backend/.env
docker compose up --build
```

---

## API Reference

### Authentication

- `POST /api/auth/register` — Create account, returns JWT + user profile
- `POST /api/auth/login` — Authenticate, returns JWT + user profile
- `GET /api/auth/me` — Get current user (protected)
- `PATCH /api/auth/me` — Update name/email (protected)
- `PATCH /api/auth/me/password` — Change password with `bcrypt` verification (protected)
- `DELETE /api/auth/me` — Delete account and all match records (protected)

### Matching, Analytics & Contact

- `POST /api/match` — Analyze resume against JD (protected; optional `job_title`, `company`)
- `PATCH /api/match/{match_id}/save` — Toggle saved state (protected)
- `PATCH /api/match/{match_id}/status` — Update application status (protected)
- `GET /api/history` — List matches with optional `?saved=true` and `?status=` filters (protected)
- `GET /api/stats` — Aggregate match count, average score, and per-skill mastery (protected)
- `GET /api/dashboard` — Full analytics payload for `/dashboard` (protected)
- `POST /api/contact` — Submit a public contact query

### Sample Request

```bash
curl -X POST http://localhost:8000/api/match \
  -H "Authorization: Bearer <your_jwt_token>" \
  -F "resume_file=@/path/to/resume.pdf" \
  -F "job_title=Senior Backend Engineer" \
  -F "company=Acme Corp" \
  -F "jd_text=We need a Python developer with FastAPI, Docker, and AWS experience."
```

### Sample Response

```json
{
  "match_id": "7f08046f-ee48-4b7b-ad3e-762b403c71a2",
  "match_score": 78.4,
  "matched_skills": ["python", "docker", "fastapi"],
  "missing_skills": ["aws"],
  "suggestions": [
    "Highlight any cloud deployment experience on AWS in your projects section."
  ],
  "job_title": "Senior Backend Engineer",
  "company": "Acme Corp",
  "saved": false,
  "status": "not_applied"
}
```

---

## Roadmap

- **Resume Builder** — Guided resume editor tailored to target job descriptions
- **History Pagination** — Server-side pagination for users with 200+ match records
- **Export Reports** — Downloadable PDF summary of match score and skill-gap recommendations

---

## Author

**Anurag Nagyan** — [GitHub](https://github.com/anuragnagyan17) · [LinkedIn](https://linkedin.com/in/your-profile) · `anuragnagyan8@gmail.com`
