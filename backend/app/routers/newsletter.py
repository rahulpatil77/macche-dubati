from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import NewsletterSubscriber
from ..schemas import NewsletterRequest

router = APIRouter(prefix="/api/newsletter", tags=["newsletter"])


@router.post("")
def subscribe_newsletter(payload: NewsletterRequest, db: Session = Depends(get_db)):
    normalized = payload.email.strip().lower()
    existing = (
        db.query(NewsletterSubscriber)
        .filter(NewsletterSubscriber.email == normalized)
        .first()
    )
    if existing:
        return {
            "subscribed": True,
            "already_subscribed": True,
            "message": "You’re already on the early access list for new Macche 1-of-1 drops!",
        }

    db.add(NewsletterSubscriber(email=normalized))
    db.commit()
    return {
        "subscribed": True,
        "already_subscribed": False,
        "message": "You’re on the early access list for new Macche 1-of-1 drops!",
    }
