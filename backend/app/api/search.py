from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.schemas.log import LogEntryOut
from app.services.search_service import search_logs
from app.middleware.auth_middleware import get_current_user

router = APIRouter(tags=["Search"])


@router.get("/search", response_model=list[LogEntryOut])
def search(
    q: str = Query(..., min_length=1, description="Free-text search across logs"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    results = search_logs(db, q)
    return [LogEntryOut.model_validate(r) for r in results]
