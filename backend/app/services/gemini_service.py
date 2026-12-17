import json
from typing import List

import google.generativeai as genai

from app.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)

_model = genai.GenerativeModel(settings.GENERATION_MODEL)

_PROMPT_TEMPLATE = """You are an expert technical resume reviewer.

JOB DESCRIPTION:
{jd_text}

CANDIDATE RESUME:
{resume_text}

The candidate is missing these skills the JD asks for: {missing_skills}

Return ONLY a JSON object (no markdown, no backticks) in this exact shape:
{{"suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"]}}

Each suggestion must be a short, specific, actionable bullet point (max 20 words)
telling the candidate how to improve their resume for THIS job. Focus on
rephrasing existing experience to surface relevant skills, and which missing
skills are worth learning or highlighting if they have hidden experience with them.
Return 3 to 5 suggestions."""


async def generate_suggestions(
    resume_text: str, jd_text: str, missing_skills: List[str]
) -> List[str]:
    prompt = _PROMPT_TEMPLATE.format(
        jd_text=jd_text[:6000],
        resume_text=resume_text[:6000],
        missing_skills=", ".join(missing_skills) if missing_skills else "none",
    )

    response = _model.generate_content(
        prompt,
        generation_config={"response_mime_type": "application/json"},
    )

    try:
        parsed = json.loads(response.text)
        return parsed.get("suggestions", [])
    except (json.JSONDecodeError, AttributeError):
        return ["Could not generate suggestions right now — please retry."]
