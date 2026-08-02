from collections import Counter, defaultdict
from datetime import datetime, timedelta
from typing import List

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.log import LogEntry, LogLevel
from app.models.uploaded_file import UploadedFile
from app.schemas.dashboard import (
    DashboardMetrics,
    DashboardResponse,
    TimeSeriesPoint,
    ServiceHealth,
)


def build_dashboard(db: Session) -> DashboardResponse:
    total_logs = db.query(func.count(LogEntry.id)).scalar() or 0
    total_errors = db.query(func.count(LogEntry.id)).filter(LogEntry.level == LogLevel.ERROR).scalar() or 0
    total_warnings = db.query(func.count(LogEntry.id)).filter(LogEntry.level == LogLevel.WARNING).scalar() or 0
    total_critical = db.query(func.count(LogEntry.id)).filter(LogEntry.level == LogLevel.CRITICAL).scalar() or 0
    upload_count = db.query(func.count(UploadedFile.id)).scalar() or 0

    # Most affected service = service with most ERROR/CRITICAL entries
    service_counts = (
        db.query(LogEntry.service, func.count(LogEntry.id))
        .filter(LogEntry.level.in_([LogLevel.ERROR, LogLevel.CRITICAL]))
        .filter(LogEntry.service.isnot(None))
        .group_by(LogEntry.service)
        .order_by(func.count(LogEntry.id).desc())
        .all()
    )
    most_affected_service = service_counts[0][0] if service_counts else None

    metrics = DashboardMetrics(
        total_logs=total_logs,
        total_errors=total_errors,
        total_warnings=total_warnings,
        total_critical=total_critical,
        upload_count=upload_count,
        average_response_time_ms=None,
        most_affected_service=most_affected_service,
    )

    # Errors / Warnings by hour (last 24h bucket by hour label). Falls back to
    # the most recent logs overall if nothing falls in the strict 24h window
    # (e.g. demo/test data with older timestamps) so the charts aren't
    # misleadingly empty while the top-line metrics show non-zero counts.
    since = datetime.utcnow() - timedelta(hours=24)
    recent_logs: List[LogEntry] = (
        db.query(LogEntry).filter(LogEntry.timestamp >= since).all()
    )
    if not recent_logs:
        recent_logs = (
            db.query(LogEntry).order_by(LogEntry.timestamp.desc()).limit(500).all()
        )

    errors_by_hour = Counter()
    warnings_by_hour = Counter()
    level_distribution = Counter()
    error_type_counts = Counter()

    for log in recent_logs:
        hour_label = log.timestamp.strftime("%H:00") if log.timestamp else "unknown"
        if log.level == LogLevel.ERROR:
            errors_by_hour[hour_label] += 1
        if log.level == LogLevel.WARNING:
            warnings_by_hour[hour_label] += 1
        level_distribution[log.level.value] += 1
        if log.error_code:
            error_type_counts[log.error_code] += 1

    service_health_map = defaultdict(lambda: {"error": 0, "warning": 0})
    for log in recent_logs:
        if not log.service:
            continue
        if log.level == LogLevel.ERROR or log.level == LogLevel.CRITICAL:
            service_health_map[log.service]["error"] += 1
        if log.level == LogLevel.WARNING:
            service_health_map[log.service]["warning"] += 1

    service_health = []
    for service, counts in service_health_map.items():
        penalty = counts["error"] * 5 + counts["warning"] * 2
        health_score = max(0.0, 100.0 - penalty)
        service_health.append(
            ServiceHealth(
                service=service,
                error_count=counts["error"],
                warning_count=counts["warning"],
                health_score=round(health_score, 1),
            )
        )

    recent_activity = [
        f"[{log.level.value}] {log.service or 'unknown'} - {log.message[:80]}"
        for log in sorted(recent_logs, key=lambda l: l.timestamp or datetime.min, reverse=True)[:10]
    ]

    return DashboardResponse(
        metrics=metrics,
        errors_by_hour=[TimeSeriesPoint(label=k, value=v) for k, v in sorted(errors_by_hour.items())],
        warnings_by_hour=[TimeSeriesPoint(label=k, value=v) for k, v in sorted(warnings_by_hour.items())],
        log_level_distribution=[TimeSeriesPoint(label=k, value=v) for k, v in level_distribution.items()],
        top_error_types=[
            TimeSeriesPoint(label=k, value=v) for k, v in error_type_counts.most_common(10)
        ],
        service_health=service_health,
        recent_activity=recent_activity,
    )
