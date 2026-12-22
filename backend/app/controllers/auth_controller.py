from fastapi import HTTPException, status

from app.database import matches_collection, users_collection
from app.models.user_model import (
    TokenResponse,
    UserResponse,
    build_user_document,
)
from app.utils.security import create_access_token, hash_password, verify_password


def _to_user_response(user: dict) -> UserResponse:
    return UserResponse(
        user_id=user["user_id"],
        email=user["email"],
        name=user["name"],
        created_at=user["created_at"],
    )


async def register(email: str, password: str, name: str) -> TokenResponse:
    """Register a new user, store in MongoDB, and return a JWT access token."""
    normalized_email = email.strip().lower()
    existing = await users_collection.find_one({"email": normalized_email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered",
        )

    hashed = hash_password(password)
    user_doc = build_user_document(normalized_email, hashed, name)
    await users_collection.insert_one(user_doc)

    token = create_access_token(user_doc["user_id"])
    return TokenResponse(access_token=token, user=_to_user_response(user_doc))


async def login(email: str, password: str) -> TokenResponse:
    """Authenticate a user by email and password and return a JWT access token."""
    normalized_email = email.strip().lower()
    user = await users_collection.find_one({"email": normalized_email})
    if not user or not verify_password(password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token(user["user_id"])
    return TokenResponse(access_token=token, user=_to_user_response(user))


async def get_me(current_user: dict) -> UserResponse:
    """Return the authenticated user's profile."""
    return _to_user_response(current_user)


async def update_me(
    current_user: dict, name: str | None = None, email: str | None = None
) -> UserResponse:
    """Update name and/or email for the authenticated user."""
    updates: dict = {}
    if name is not None and name.strip():
        updates["name"] = name.strip()
    if email is not None and email.strip():
        normalized_email = email.strip().lower()
        if normalized_email != current_user["email"]:
            existing = await users_collection.find_one({"email": normalized_email})
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Email is already in use",
                )
            updates["email"] = normalized_email

    if updates:
        await users_collection.update_one(
            {"user_id": current_user["user_id"]}, {"$set": updates}
        )
        updated = await users_collection.find_one({"user_id": current_user["user_id"]})
        return _to_user_response(updated)

    return _to_user_response(current_user)


async def update_password(
    current_user: dict, current_password: str, new_password: str
) -> dict:
    """Verify current password with bcrypt and update to new password."""
    if not verify_password(current_password, current_user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Current password is incorrect",
        )

    new_hash = hash_password(new_password)
    await users_collection.update_one(
        {"user_id": current_user["user_id"]},
        {"$set": {"hashed_password": new_hash}},
    )
    return {"detail": "Password updated successfully"}


async def delete_me(current_user: dict, password: str) -> dict:
    """Verify password, then delete the user and all their match records."""
    if not verify_password(password, current_user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Password is incorrect",
        )

    await matches_collection.delete_many({"user_id": current_user["user_id"]})
    await users_collection.delete_one({"user_id": current_user["user_id"]})
    return {"detail": "Account deleted"}
