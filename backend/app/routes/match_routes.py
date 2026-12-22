from fastapi import APIRouter, Depends, File, Form, UploadFile

from app.controllers import match_controller
from app.middleware.auth_middleware import get_current_user
from app.schemas import DashboardResponse, HistoryItem, MatchResponse, StatsResponse

router = APIRouter(prefix="/api", tags=["match"])


@router.post("/match", response_model=MatchResponse)
async def match_resume_to_jd(
    resume_file: UploadFile = File(...),
    jd_text: str = Form(None),
    jd_file: UploadFile = File(None),
    current_user: dict = Depends(get_current_user),
):
    return await match_controller.match_resume_to_jd(
        resume_file=resume_file,
        jd_text=jd_text,
        jd_file=jd_file,
        current_user=current_user,
    )


@router.get("/history", response_model=list[HistoryItem])
async def get_history(
    limit: int = 20,
    current_user: dict = Depends(get_current_user),
):
    return await match_controller.get_history(current_user=current_user, limit=limit)


@router.get("/stats", response_model=StatsResponse)
async def get_stats(current_user: dict = Depends(get_current_user)):
    return await match_controller.get_stats(current_user=current_user)


@router.get("/dashboard", response_model=DashboardResponse)
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    return await match_controller.get_dashboard(current_user=current_user)
