# Matchly.ai

AI-powered Resume ↔ Job Description matcher. Upload a resume and a job
description, and Matchly.ai returns a match score, the skills you're
missing, and AI-generated suggestions on how to improve your resume for
that specific job.

Built by a full-stack MERN developer moving into Python/AI backend
engineering — the project intentionally pairs a Python/FastAPI AI backend
with the same MongoDB/Redis/Docker stack used in production systems.

## Architecture

```
┌──────────────┐      multipart/form-data       ┌───────────────────┐
│ React + Vite │ ─────────────────────────────▶ │   FastAPI (MVC)   │
│  (Tailwind)  │      + JWT Bearer Auth         │                   │
└──────────────┘                                 └─────────┬─────────┘
                                                             │
                     ┌───────────────────────────────────────┼───────────────────────────┐
                     ▼                                       ▼                           ▼
            ┌─────────────────┐                   ┌───────────────────┐        ┌──────────────────┐
            │ Text extraction │                   │  Gemini Embeddings │        │  Gemini LLM call  │
            │ (pdf / docx)    │                   │  (text-embedding-  │        │  (suggestions,    │
            └─────────────────┘                   │   004)             │        │   JSON mode)      │
                     │                              └─────────┬──────────┘        └─────────┬─────────┘
                     │                                        │                             │
                     ▼                                        ▼                             │
            ┌─────────────────┐                   ┌───────────────────┐                     │
            │ Skill-keyword   │                   │ Cosine similarity  │                     │
            │ overlap (JSON   │                   │ → match score      │                     │
            │ taxonomy)       │                   └─────────────────────┘                     │
            └─────────────────┘                                                                │
                     │                                                                          │
                     └──────────────────────────────┬───────────────────────────────────────────┘
                                                      ▼
                                           ┌─────────────────────┐
                                           │  MongoDB (history)   │
                                           │  Redis (embedding     │
                                           │  cache)                │
                                           └─────────────────────┘
```

## How the AI actually works (for your interview pitch)

1. **Embeddings + semantic similarity** — the resume and JD are each
   converted into a vector via Gemini's `text-embedding-004` model. We
   compute cosine similarity between the two vectors to get a 0–100%
   match score. This captures *meaning*, not just keyword overlap (e.g.
   "built REST APIs" matches "backend development experience" even with
   zero shared words).
2. **Explainable skill-gap detection** — in parallel, we run a keyword
   pass against a curated taxonomy of ~90 real tech skills, so we can
   show *exactly* which required skills are present vs. missing. This is
   deliberately separate from the embedding score because embeddings
   alone aren't explainable — recruiters and candidates both want to see
   *why* a score is what it is.
3. **LLM-generated suggestions** — Gemini is prompted (with JSON mode,
   so output is structured and reliable) to generate specific,
   actionable resume improvements based on the actual gap between the
   two documents.
4. **Redis caching** — embeddings are cached by a hash of the input
   text, so re-matching the same JD against multiple resumes (or vice
   versa) doesn't re-pay the embedding API cost.
5. **MongoDB** stores user accounts and per-user match history, powering
   the analytics dashboard (`/api/dashboard`), skill mastery tracking
   (`/api/stats`), and match history (`/api/history`).
6. **JWT Authentication** — `bcrypt` password hashing and `PyJWT`
   24-hour bearer tokens protect all match, analytics, and account routes.

**One-line pitch:** "Matchly.ai uses Gemini embeddings for semantic
resume-JD matching, combines that with explainable keyword-level skill
gap analysis, and uses an LLM to generate targeted resume improvement
suggestions — with Redis caching and MongoDB for history, containerized
with Docker."

## Setup (no Docker — recommended if you're low on disk space)

This runs the backend directly with Python, and uses **free cloud-hosted
MongoDB and Redis** instead of local installs, so nothing but Python
packages touches your disk.

1. **Get a free Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey).

2. **Create a free MongoDB Atlas cluster** (takes ~3 minutes):
   - Sign up at [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
   - Create a free M0 cluster, create a database user, and allow network
     access from your current IP (or `0.0.0.0/0` for simplicity while
     developing)
   - Copy the connection string (starts with `mongodb+srv://`)

3. **Create a free Redis Cloud database** (takes ~2 minutes):
   - Sign up at [redis.io/try-free](https://redis.io/try-free/)
   - Create a free 30MB database
   - Copy the connection details into a URL like
     `redis://default:<password>@<host>:<port>`
   - *(Optional: you can skip this entirely — the app now works fine
     without Redis, it just won't cache embeddings between requests.)*

4. **Set up your environment:**
   ```bash
   cd backend
   cp .env.example .env
   # edit .env: paste your GEMINI_API_KEY, JWT_SECRET, MONGO_URI, and REDIS_URL
   ```

5. **Create a virtual environment and install dependencies:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate   # on Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

6. **Run the server:**
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

7. API is live at `http://localhost:8000`. Interactive docs (test
   everything from the browser, no curl needed) at
   `http://localhost:8000/docs`.

8. **Run the frontend (in a separate terminal):**
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
   Frontend is live at `http://localhost:5173`.

## Setup (with Docker — alternative, if you later have the disk space)

```bash
cp backend/.env.example backend/.env
# edit backend/.env, use the "local Docker setup" values instead
docker compose up --build
```

The `Dockerfile` and `docker-compose.yml` are kept in this repo either
way — it's worth mentioning in interviews that the app is containerized
and cloud-DB-ready, even if you developed it locally without Docker.

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new user and return a JWT
- `POST /api/auth/login` — Authenticate and return a JWT
- `GET /api/auth/me` — Get current user profile (protected)
- `PATCH /api/auth/me` — Update name and/or email (protected)
- `PATCH /api/auth/me/password` — Change password with `bcrypt` verification (protected)
- `DELETE /api/auth/me` — Delete account and all match records (protected)

### Matching, Analytics & Contact
- `POST /api/match` — Analyze resume against JD (protected, optional `job_title` & `company`)
- `PATCH /api/match/{match_id}/save` — Toggle saved/bookmarked state (protected)
- `PATCH /api/match/{match_id}/status` — Update application status (protected)
- `GET /api/history` — Get user's match history with optional `?saved=true` and `?status=` filters (protected)
- `GET /api/stats` — Get user's match stats and per-skill mastery (protected)
- `GET /api/dashboard` — Get full analytics dashboard data (protected)
- `POST /api/contact` — Submit a public contact query (no auth required)

## Deployment (Render + Vercel)

### Backend on Render
- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Environment Variables:** `GEMINI_API_KEY`, `JWT_SECRET`, `MONGO_URI`, `MONGO_DB_NAME`, and optional `REDIS_URL`

### Frontend on Vercel
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** `VITE_API_BASE=https://<your-render-backend-url>`

## Try it

```bash
curl -X POST http://localhost:8000/api/match \
  -H "Authorization: Bearer <your_jwt_token>" \
  -F "resume_file=@/path/to/resume.pdf" \
  -F "jd_text=We need a Python developer with FastAPI, Docker, and AWS experience..."
```

Response:
```json
{
  "match_id": "...",
  "match_score": 78.4,
  "matched_skills": ["python", "docker", "fastapi"],
  "missing_skills": ["aws"],
  "suggestions": [
    "Highlight any cloud deployment experience, even personal projects, to address the AWS gap.",
    "..."
  ]
}
```

## Tomorrow (Day 2)
- React dashboard: upload form + results page with a skill-match radar
  chart
- Deploy backend (Render/Railway) + frontend (Vercel) for a live demo
  link
