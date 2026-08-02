import os
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.log import LogEntry
from app.models.uploaded_file import UploadedFile, UploadStatus
from app.schemas.log import LogFilterParams
from app.utils.log_parser import parse_log_file


def save_upload_to_disk(filename: str, content_bytes: bytes) -> str:
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    safe_name = f"{uuid.uuid4()}_{filename}"
    path = os.path.join(settings.UPLOAD_DIR, safe_name)
    with open(path, "wb") as f:
        f.write(content_bytes)
    return path


def ingest_log_file(db: Session, filename: str, content_bytes: bytes, uploaded_by: Optional[str] = None) -> UploadedFile:
    stored_path = save_upload_to_disk(filename, content_bytes)
    ext = os.path.splitext(filename)[1].lower()

    uploaded_file = UploadedFile(
        uploaded_by=uploaded_by,
        original_filename=filename,
        stored_path=stored_path,
        file_type=ext.lstrip("."),
        size_bytes=len(content_bytes),
        status=UploadStatus.PROCESSING,
    )
    db.add(uploaded_file)
    db.commit()
    db.refresh(uploaded_file)

    try:
        text_content = content_bytes.decode("utf-8", errors="replace")
        parsed_entries = parse_log_file(filename, text_content)

        parsed_count = 0
        failed_count = 0
        for entry in parsed_entries:
            try:
                log = LogEntry(
                    uploaded_file_id=uploaded_file.id,
                    timestamp=entry["timestamp"] or datetime.utcnow(),
                    level=entry["level"],
                    service=entry["service"],
                    module=entry["module"],
                    message=entry["message"],
                    ip_address=entry["ip_address"],
                    request_id=entry["request_id"],
                    error_code=entry["error_code"],
                    raw_line=entry["raw_line"],
                )
                db.add(log)
                parsed_count += 1
            except Exception:
                failed_count += 1

        uploaded_file.total_lines = len(parsed_entries)
        uploaded_file.parsed_lines = parsed_count
        uploaded_file.failed_lines = failed_count
        uploaded_file.status = UploadStatus.COMPLETED
        db.commit()
        db.refresh(uploaded_file)
    except Exception:
        uploaded_file.status = UploadStatus.FAILED
        db.commit()
        db.refresh(uploaded_file)
        raise

    return uploaded_file


def filter_logs(db: Session, params: LogFilterParams):
    query = db.query(LogEntry)

    if params.date_from:
        query = query.filter(LogEntry.timestamp >= params.date_from)
    if params.date_to:
        query = query.filter(LogEntry.timestamp <= params.date_to)
    if params.service:
        query = query.filter(LogEntry.service.ilike(f"%{params.service}%"))
    if params.level:
        query = query.filter(LogEntry.level == params.level)
    if params.keyword:
        query = query.filter(LogEntry.message.ilike(f"%{params.keyword}%"))
    if params.ip_address:
        query = query.filter(LogEntry.ip_address == params.ip_address)
    if params.module:
        query = query.filter(LogEntry.module.ilike(f"%{params.module}%"))

    total = query.count()
    items = (
        query.order_by(LogEntry.timestamp.desc())
        .offset((params.page - 1) * params.page_size)
        .limit(params.page_size)
        .all()
    )
    return total, items
