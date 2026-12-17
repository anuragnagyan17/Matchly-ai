from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, UploadFile, Form

from app.database import matches_collection
from app.schemas import HistoryItem, MatchResponse
from app.services.embeddings import cosine_similarity, get_embedding
from app.services.extraction import extract_text
from app.services.gemini_service import generate_suggestions
from app.services.matching import compare_skills

router = APIRouter(prefix="/api", tags=["match"])


@router.post("/match", response_model=MatchResponse)
async def match_resume_to_jd(
    resume_file: UploadFile = File(...),
    jd_text: str = Form(None),
    jd_file: UploadFile = File(None),
):
    if not jd_text and not jd_file:
        raise HTTPException(400, "Provide jd_text or jd_file")

    resume_bytes = await resume_file.read()
    resume_text = extract_text(resume_file.filename, resume_bytes)

    if jd_file:
        jd_bytes = await jd_file.read()
        jd_text = extract_text(jd_file.filename, jd_bytes)

    if not resume_text.strip() or not jd_text.strip():
        raise HTTPException(422, "Could not extract text from one of the files")

    # 1. Semantic similarity via embeddings
    resume_embedding = await get_embedding(resume_text, task_type="retrieval_document")
    jd_embedding = await get_embedding(jd_text, task_type="retrieval_query")
    similarity = cosine_similarity(resume_embedding, jd_embedding)
    match_score = round(max(0.0, min(1.0, similarity)) * 100, 2)

    # 2. Keyword-level skill overlap (explainable, recruiter-friendly)
    matched_skills, missing_skills = compare_skills(resume_text, jd_text)

    # 3. LLM-generated improvement suggestions
    suggestions = await generate_suggestions(resume_text, jd_text, missing_skills)

    match_id = str(uuid4())
    record = {
        "match_id": match_id,
        "match_score": match_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "suggestions": suggestions,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await matches_collection.insert_one(record)

    return MatchResponse(
        match_id=match_id,
        match_score=match_score,
        matched_skills=matched_skills,
        missing_skills=missing_skills,
        suggestions=suggestions,
    )


@router.get("/history", response_model=list[HistoryItem])
async def get_history(limit: int = 20):
    cursor = matches_collection.find().sort("created_at", -1).limit(limit)
    items = []
    async for doc in cursor:
        items.append(
            HistoryItem(
                match_id=doc["match_id"],
                match_score=doc["match_score"],
                missing_skills=doc["missing_skills"],
                created_at=doc["created_at"],
            )
        )
    return items
