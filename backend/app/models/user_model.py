from datetime import datetime, timezone
from uuid import uuid4

from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    email: str
    password: str
    name: str


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    user_id: str
    email: str
    name: str
    created_at: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class UserUpdate(BaseModel):
    name: str | None = None
    email: str | None = None


class PasswordUpdate(BaseModel):
    current_password: str
    new_password: str


class DeleteAccountRequest(BaseModel):
    password: str


def build_user_document(email: str, hashed_password: str, name: str) -> dict:
    """Build a MongoDB user document with a unique user_id and UTC timestamp."""
    return {
        "user_id": str(uuid4()),
        "email": email.strip().lower(),
        "hashed_password": hashed_password,
        "name": name.strip(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
