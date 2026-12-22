from typing import List, Literal

from pydantic import BaseModel

MatchStatus = Literal["not_applied", "applied", "interviewing", "rejected", "offer"]


class MatchResponse(BaseModel):
    match_id: str
    match_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    suggestions: List[str]
    job_title: str | None = None
    company: str | None = None
    saved: bool = False
    status: MatchStatus = "not_applied"


class HistoryItem(BaseModel):
    match_id: str
    match_score: float
    missing_skills: List[str]
    created_at: str
    job_title: str | None = None
    company: str | None = None
    saved: bool = False
    status: MatchStatus = "not_applied"


class SaveMatchRequest(BaseModel):
    saved: bool | None = None


class UpdateStatusRequest(BaseModel):
    status: MatchStatus


class SkillStat(BaseModel):
    skill: str
    times_matched: int
    times_missing: int
    mastery_percent: float


class StatsResponse(BaseModel):
    total_matches: int
    average_match_score: float
    skills: List[SkillStat]


class MonthlyTrendItem(BaseModel):
    month: str
    count: int


class SkillGapItem(BaseModel):
    skill: str
    gap_percent: float


class RecentAnalysisItem(BaseModel):
    match_id: str
    label: str
    score: float
    relative_time: str


class DashboardResponse(BaseModel):
    total_resumes_analyzed: int
    resumes_analyzed_this_month: int
    average_ats_score: float
    ats_score_change_this_month: float
    jobs_matched: int
    skills_identified: int
    monthly_trend: List[MonthlyTrendItem]
    skill_gap_overview: List[SkillGapItem]
    recent_analyses: List[RecentAnalysisItem]
    recommended_actions: List[str]
