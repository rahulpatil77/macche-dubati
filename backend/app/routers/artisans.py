from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Artisan
from ..schemas import ArtisanOut

router = APIRouter(prefix="/api/artisans", tags=["artisans"])


@router.get("", response_model=list[ArtisanOut])
def list_artisans(db: Session = Depends(get_db)):
    return db.query(Artisan).order_by(Artisan.id.asc()).all()
