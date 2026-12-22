from fastapi import APIRouter

from app.controllers import contact_controller
from app.models.contact_model import ContactCreate, ContactResponse

router = APIRouter(prefix="/api", tags=["contact"])


@router.post("/contact", response_model=ContactResponse)
async def submit_contact(body: ContactCreate):
    return await contact_controller.submit_contact(
        name=body.name,
        email=body.email,
        message=body.message,
    )
