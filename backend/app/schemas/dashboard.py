from typing import Optional, List

from pydantic import BaseModel


class DashboardMetrics(BaseModel):
    total_logs: int
    total_errors: int
    total_warnings: int
    total_critical: int
    upload_count: int
    average_response_time_ms: Optional[float] = None
    most_affected_service: Optional[str] = None


class TimeSeriesPoint(BaseModel):
    label: str
    value: float


class ServiceHealth(BaseModel):
    service: str
    error_count: int
    warning_count: int
    health_score: float  # 0-100


class DashboardResponse(BaseModel):
    metrics: DashboardMetrics
    errors_by_hour: List[TimeSeriesPoint]
    warnings_by_hour: List[TimeSeriesPoint]
    log_level_distribution: List[TimeSeriesPoint]
    top_error_types: List[TimeSeriesPoint]
    service_health: List[ServiceHealth]
    recent_activity: List[str]
