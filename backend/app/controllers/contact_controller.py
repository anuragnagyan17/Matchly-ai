from datetime import datetime, timezone
from uuid import uuid4

from app.database import contact_queries_collection
from app.models.contact_model import ContactResponse


async def submit_contact(name: str, email: str, message: str) -> ContactResponse:
    """Store a public contact query in MongoDB."""
    contact_id = str(uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    doc = {
        "contact_id": contact_id,
        "name": name,
        "email": email,
        "message": message,
        "created_at": created_at,
    }
    await contact_queries_collection.insert_one(doc)
    return ContactResponse(
        id=contact_id,
        detail="Contact query received. We will get back to you soon.",
        created_at=created_at,
    )
