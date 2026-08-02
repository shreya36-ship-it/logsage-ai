from sqlalchemy.orm import Session

from app.models.log import LogEntry


def search_logs(db: Session, query: str, limit: int = 100):
    """Simple full-text-ish search across message, service, module, request_id."""
    like_query = f"%{query}%"
    return (
        db.query(LogEntry)
        .filter(
            (LogEntry.message.ilike(like_query))
            | (LogEntry.service.ilike(like_query))
            | (LogEntry.module.ilike(like_query))
            | (LogEntry.request_id.ilike(like_query))
        )
        .order_by(LogEntry.timestamp.desc())
        .limit(limit)
        .all()
    )
