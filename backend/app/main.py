from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import auth_routes, contact_routes, match_routes

app = FastAPI(
    title="Matchly.ai",
    description="AI-powered Resume ↔ Job Description matcher using Gemini embeddings + RAG-style scoring",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this before any real deployment
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(match_routes.router)
app.include_router(contact_routes.router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "matchly.ai"}
