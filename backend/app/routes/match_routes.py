from fastapi import APIRouter, Depends, File, Form, UploadFile

from app.controllers import match_controller
from app.middleware.auth_middleware import get_current_user
from app.schemas import (
    DashboardResponse,
    HistoryItem,
    MatchResponse,
    MatchStatus,
    SaveMatchRequest,
    StatsResponse,
    UpdateStatusRequest,
)

router = APIRouter(prefix="/api", tags=["match"])


@router.post("/match", response_model=MatchResponse)
async def match_resume_to_jd(
    resume_file: UploadFile = File(...),
    jd_text: str = Form(None),
    jd_file: UploadFile = File(None),
    job_title: str | None = Form(None),
    company: str | None = Form(None),
    current_user: dict = Depends(get_current_user),
):
    return await match_controller.match_resume_to_jd(
        resume_file=resume_file,
        jd_text=jd_text,
        jd_file=jd_file,
        current_user=current_user,
        job_title=job_title,
        company=company,
    )


@router.get("/history", response_model=list[HistoryItem])
async def get_history(
    limit: int = 20,
    saved: bool | None = None,
    status: MatchStatus | None = None,
    current_user: dict = Depends(get_current_user),
):
    return await match_controller.get_history(
        current_user=current_user, limit=limit, saved=saved, status_filter=status
    )


@router.patch("/match/{match_id}/save", response_model=HistoryItem)
async def toggle_save_match(
    match_id: str,
    body: SaveMatchRequest | None = None,
    current_user: dict = Depends(get_current_user),
):
    return await match_controller.toggle_save_match(
        match_id=match_id,
        current_user=current_user,
        saved=body.saved if body else None,
    )


@router.patch("/match/{match_id}/status", response_model=HistoryItem)
async def update_match_status(
    match_id: str,
    body: UpdateStatusRequest,
    current_user: dict = Depends(get_current_user),
):
    return await match_controller.update_match_status(
        match_id=match_id, status_value=body.status, current_user=current_user
    )


@router.get("/stats", response_model=StatsResponse)
async def get_stats(current_user: dict = Depends(get_current_user)):
    return await match_controller.get_stats(current_user=current_user)


@router.get("/dashboard", response_model=DashboardResponse)
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    return await match_controller.get_dashboard(current_user=current_user)
