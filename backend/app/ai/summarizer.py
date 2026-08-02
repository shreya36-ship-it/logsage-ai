import json

from sqlalchemy.orm import Session

from app.ai.gemini_client import generate
from app.models.log import LogEntry, LogLevel
from app.schemas.ai import SummarizeResponse

SUMMARY_SYSTEM_PROMPT = (
    "You are LogSage AI, an expert SRE/DevOps assistant. Given aggregate log "
    "statistics and a sample of recent log lines, produce a concise, plain-English "
    "incident summary in 3-5 sentences: what happened, which service was most "
    "affected, the likely root cause, and one recommended fix."
)


def summarize_upload(db: Session, uploaded_file_id: str) -> SummarizeResponse:
    logs = db.query(LogEntry).filter(LogEntry.uploaded_file_id == uploaded_file_id).all()

    total = len(logs)
    errors = sum(1 for l in logs if l.level == LogLevel.ERROR)
    warnings = sum(1 for l in logs if l.level == LogLevel.WARNING)
    critical = sum(1 for l in logs if l.level == LogLevel.CRITICAL)

    service_error_counts = {}
    for l in logs:
        if l.service and l.level in (LogLevel.ERROR, LogLevel.CRITICAL):
            service_error_counts[l.service] = service_error_counts.get(l.service, 0) + 1
    most_affected = max(service_error_counts, key=service_error_counts.get) if service_error_counts else None

    sample_lines = [l.message for l in logs if l.level in (LogLevel.ERROR, LogLevel.CRITICAL)][:25]

    prompt = (
        f"Stats: total={total}, errors={errors}, warnings={warnings}, critical={critical}, "
        f"most_affected_service={most_affected}\n\n"
        f"Sample error/critical lines:\n" + "\n".join(sample_lines)
    )

    summary_text = generate(prompt, system=SUMMARY_SYSTEM_PROMPT)

    return SummarizeResponse(
        total_logs=total,
        errors=errors,
        warnings=warnings,
        critical=critical,
        most_affected_service=most_affected,
        possible_root_cause=None,  # filled in more precisely by root_cause.py
        recommended_fix=None,
        summary_text=summary_text,
    )
