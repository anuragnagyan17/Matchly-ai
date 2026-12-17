import json
import re
from pathlib import Path
from typing import List, Tuple

_SKILLS_PATH = Path(__file__).parent.parent / "data" / "skills.json"
with open(_SKILLS_PATH) as f:
    SKILL_TAXONOMY: List[str] = json.load(f)


def extract_skills(text: str) -> List[str]:
    """Find which known tech skills appear in a block of text (resume or JD)."""
    normalized = text.lower()
    found = []
    for skill in SKILL_TAXONOMY:
        # word-boundary-ish match so "go" doesn't match inside "going"
        pattern = r"(?<![a-zA-Z0-9])" + re.escape(skill) + r"(?![a-zA-Z0-9])"
        if re.search(pattern, normalized):
            found.append(skill)
    return found


def compare_skills(resume_text: str, jd_text: str) -> Tuple[List[str], List[str]]:
    """Returns (matched_skills, missing_skills) — skills the JD asks for,
    split by whether the resume mentions them."""
    jd_skills = set(extract_skills(jd_text))
    resume_skills = set(extract_skills(resume_text))

    matched = sorted(jd_skills & resume_skills)
    missing = sorted(jd_skills - resume_skills)
    return matched, missing
