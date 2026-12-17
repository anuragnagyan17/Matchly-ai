from typing import List

from pydantic import BaseModel


class MatchResponse(BaseModel):
    match_id: str
    match_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    suggestions: List[str]


class HistoryItem(BaseModel):
    match_id: str
    match_score: float
    missing_skills: List[str]
    created_at: str
