from datetime import datetime, timezone
from uuid import uuid4

from fastapi import HTTPException, UploadFile

from app.database import matches_collection
from app.schemas import (
    DashboardResponse,
    HistoryItem,
    MatchResponse,
    MonthlyTrendItem,
    RecentAnalysisItem,
    SkillGapItem,
    SkillStat,
    StatsResponse,
)
from app.services.embeddings import cosine_similarity, get_embedding
from app.services.extraction import extract_text
from app.services.gemini_service import generate_suggestions
from app.services.matching import compare_skills


async def match_resume_to_jd(
    resume_file: UploadFile,
    jd_text: str | None,
    jd_file: UploadFile | None,
    current_user: dict,
) -> MatchResponse:
    """Run semantic + keyword matching and store the result scoped to the current user."""
    if not jd_text and not jd_file:
        raise HTTPException(400, "Provide jd_text or jd_file")

    resume_bytes = await resume_file.read()
    resume_text = extract_text(resume_file.filename, resume_bytes)

    if jd_file:
        jd_bytes = await jd_file.read()
        jd_text = extract_text(jd_file.filename, jd_bytes)

    if not resume_text.strip() or not jd_text.strip():
        raise HTTPException(422, "Could not extract text from one of the files")

    resume_embedding = await get_embedding(resume_text, task_type="retrieval_document")
    jd_embedding = await get_embedding(jd_text, task_type="retrieval_query")
    similarity = cosine_similarity(resume_embedding, jd_embedding)
    match_score = round(max(0.0, min(1.0, similarity)) * 100, 2)

    matched_skills, missing_skills = compare_skills(resume_text, jd_text)
    suggestions = await generate_suggestions(resume_text, jd_text, missing_skills)

    match_id = str(uuid4())
    record = {
        "match_id": match_id,
        "user_id": current_user["user_id"],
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


async def get_history(current_user: dict, limit: int = 20) -> list[HistoryItem]:
    """Return match history for the authenticated user."""
    cursor = (
        matches_collection.find({"user_id": current_user["user_id"]})
        .sort("created_at", -1)
        .limit(limit)
    )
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


async def get_stats(current_user: dict) -> StatsResponse:
    """Aggregate match count, average score, and per-skill mastery for the user."""
    cursor = matches_collection.find({"user_id": current_user["user_id"]})
    total_matches = 0
    score_sum = 0.0
    skill_counts: dict[str, dict[str, int]] = {}

    async for doc in cursor:
        total_matches += 1
        score_sum += float(doc.get("match_score", 0.0))

        for skill in doc.get("matched_skills", []):
            entry = skill_counts.setdefault(skill, {"matched": 0, "missing": 0})
            entry["matched"] += 1

        for skill in doc.get("missing_skills", []):
            entry = skill_counts.setdefault(skill, {"matched": 0, "missing": 0})
            entry["missing"] += 1

    avg_score = round(score_sum / total_matches, 2) if total_matches > 0 else 0.0

    skills = []
    for skill, counts in skill_counts.items():
        matched = counts["matched"]
        missing = counts["missing"]
        total = matched + missing
        mastery = round((matched / total) * 100, 1) if total > 0 else 0.0
        skills.append(
            SkillStat(
                skill=skill,
                times_matched=matched,
                times_missing=missing,
                mastery_percent=mastery,
            )
        )

    skills.sort(key=lambda s: (s.mastery_percent, s.skill))
    return StatsResponse(
        total_matches=total_matches,
        average_match_score=avg_score,
        skills=skills,
    )


def _format_relative_time(dt: datetime, now: datetime) -> str:
    diff_seconds = max(0, int((now - dt).total_seconds()))
    if diff_seconds < 60:
        return "just now"
    minutes = diff_seconds // 60
    if minutes < 60:
        return f"{minutes} minute{'s' if minutes != 1 else ''} ago"
    hours = minutes // 60
    if hours < 24:
        return f"{hours} hour{'s' if hours != 1 else ''} ago"
    days = hours // 24
    return f"{days} day{'s' if days != 1 else ''} ago"


async def get_dashboard(current_user: dict) -> DashboardResponse:
    """Compute full analytics dashboard metrics from the user's real MongoDB match history."""
    cursor = matches_collection.find({"user_id": current_user["user_id"]}).sort(
        "created_at", -1
    )
    docs = [doc async for doc in cursor]

    total = len(docs)
    if total == 0:
        return DashboardResponse(
            total_resumes_analyzed=0,
            resumes_analyzed_this_month=0,
            average_ats_score=0.0,
            ats_score_change_this_month=0.0,
            jobs_matched=0,
            skills_identified=0,
            monthly_trend=[],
            skill_gap_overview=[],
            recent_analyses=[],
            recommended_actions=[],
        )

    now = datetime.now(timezone.utc)
    cur_ym = (now.year, now.month)
    prev_year, prev_month = (now.year - 1, 12) if now.month == 1 else (now.year, now.month - 1)
    prev_ym = (prev_year, prev_month)

    # Build last 6 (year, month) buckets oldest -> newest
    month_buckets: list[tuple[int, int]] = []
    y, m = now.year, now.month
    for _ in range(6):
        month_buckets.append((y, m))
        if m == 1:
            y, m = y - 1, 12
        else:
            m -= 1
    month_buckets.reverse()
    month_counts = {ym: 0 for ym in month_buckets}

    score_sum = 0.0
    cur_month_scores: list[float] = []
    prev_month_scores: list[float] = []
    distinct_matched_skills: set[str] = set()
    missing_counts: dict[str, int] = {}

    for doc in docs:
        score = float(doc.get("match_score", 0.0))
        score_sum += score

        dt = datetime.fromisoformat(doc["created_at"])
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        ym = (dt.year, dt.month)

        if ym == cur_ym:
            cur_month_scores.append(score)
        elif ym == prev_ym:
            prev_month_scores.append(score)

        if ym in month_counts:
            month_counts[ym] += 1

        for s in doc.get("matched_skills", []):
            distinct_matched_skills.add(s)

        for s in doc.get("missing_skills", []):
            missing_counts[s] = missing_counts.get(s, 0) + 1

    avg_score = round(score_sum / total, 2)
    if cur_month_scores and prev_month_scores:
        cur_avg = sum(cur_month_scores) / len(cur_month_scores)
        prev_avg = sum(prev_month_scores) / len(prev_month_scores)
        score_change = round(cur_avg - prev_avg, 2)
    else:
        score_change = 0.0

    monthly_trend = [
        MonthlyTrendItem(
            month=datetime(ym[0], ym[1], 1).strftime("%b"),
            count=month_counts[ym],
        )
        for ym in month_buckets
    ]

    top_missing = sorted(missing_counts.items(), key=lambda x: (-x[1], x[0]))[:5]
    skill_gap_overview = [
        SkillGapItem(
            skill=skill,
            gap_percent=round((cnt / total) * 100, 1),
        )
        for skill, cnt in top_missing
    ]

    recent_analyses = []
    for doc in docs[:4]:
        dt = datetime.fromisoformat(doc["created_at"])
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        matched_cnt = len(doc.get("matched_skills", []))
        missing_cnt = len(doc.get("missing_skills", []))
        recent_analyses.append(
            RecentAnalysisItem(
                match_id=doc["match_id"],
                label=f"Match ({matched_cnt} matched, {missing_cnt} missing)",
                score=float(doc.get("match_score", 0.0)),
                relative_time=_format_relative_time(dt, now),
            )
        )

    # Derive 2-3 recommended actions from lowest-scoring matches' existing suggestions
    lowest_first = sorted(docs, key=lambda d: float(d.get("match_score", 0.0)))
    recommended_actions: list[str] = []
    seen_actions: set[str] = set()
    for doc in lowest_first:
        for sug in doc.get("suggestions", []):
            if sug not in seen_actions:
                seen_actions.add(sug)
                recommended_actions.append(sug)
                if len(recommended_actions) >= 3:
                    break
        if len(recommended_actions) >= 3:
            break

    return DashboardResponse(
        total_resumes_analyzed=total,
        resumes_analyzed_this_month=len(cur_month_scores),
        average_ats_score=avg_score,
        ats_score_change_this_month=score_change,
        jobs_matched=total,
        skills_identified=len(distinct_matched_skills),
        monthly_trend=monthly_trend,
        skill_gap_overview=skill_gap_overview,
        recent_analyses=recent_analyses,
        recommended_actions=recommended_actions,
    )
