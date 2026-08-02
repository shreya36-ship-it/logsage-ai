from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.session import get_db
from app.models.log import LogEntry
from app.models.user import User
from app.schemas.log import LogListResponse, LogFilterParams, LogEntryOut, UploadResponse
from app.services import log_service
from app.middleware.auth_middleware import get_current_user
from app.middleware.rbac import require_engineer_or_admin

router = APIRouter(tags=["Logs"])


@router.post("/upload", response_model=UploadResponse)
async def upload_log_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_engineer_or_admin),
):
    ext = "." + file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in settings.ALLOWED_UPLOAD_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed: {settings.ALLOWED_UPLOAD_EXTENSIONS}",
        )

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit",
        )

    uploaded_file = log_service.ingest_log_file(db, file.filename, content, uploaded_by=current_user.id)

    return UploadResponse(
        uploaded_file_id=uploaded_file.id,
        original_filename=uploaded_file.original_filename,
        status=uploaded_file.status.value,
        total_lines=uploaded_file.total_lines,
        parsed_lines=uploaded_file.parsed_lines,
        failed_lines=uploaded_file.failed_lines,
    )


@router.get("/logs", response_model=LogListResponse)
def list_logs(
    filters: LogFilterParams = Depends(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    total, items = log_service.filter_logs(db, filters)
    return LogListResponse(
        total=total,
        page=filters.page,
        page_size=filters.page_size,
        items=[LogEntryOut.model_validate(i) for i in items],
    )


@router.get("/logs/{log_id}", response_model=LogEntryOut)
def get_log(log_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    log = db.query(LogEntry).filter(LogEntry.id == log_id).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Log not found")
    return LogEntryOut.model_validate(log)


@router.delete("/logs/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_log(
    log_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_engineer_or_admin),
):
    log = db.query(LogEntry).filter(LogEntry.id == log_id).first()
    if not log:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Log not found")
    db.delete(log)
    db.commit()
