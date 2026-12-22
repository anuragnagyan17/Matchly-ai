from fastapi import APIRouter, Depends

from app.controllers import auth_controller
from app.middleware.auth_middleware import get_current_user
from app.models.user_model import (
    DeleteAccountRequest,
    PasswordUpdate,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserResponse,
    UserUpdate,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
async def register(body: UserCreate):
    return await auth_controller.register(body.email, body.password, body.name)


@router.post("/login", response_model=TokenResponse)
async def login(body: UserLogin):
    return await auth_controller.login(body.email, body.password)


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return await auth_controller.get_me(current_user)


@router.patch("/me", response_model=UserResponse)
async def update_me(
    body: UserUpdate, current_user: dict = Depends(get_current_user)
):
    return await auth_controller.update_me(
        current_user=current_user, name=body.name, email=body.email
    )


@router.patch("/me/password")
async def update_password(
    body: PasswordUpdate, current_user: dict = Depends(get_current_user)
):
    return await auth_controller.update_password(
        current_user=current_user,
        current_password=body.current_password,
        new_password=body.new_password,
    )


@router.delete("/me")
async def delete_me(
    body: DeleteAccountRequest, current_user: dict = Depends(get_current_user)
):
    return await auth_controller.delete_me(
        current_user=current_user, password=body.password
    )
