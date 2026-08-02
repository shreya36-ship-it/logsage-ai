from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, ConfigDict

from app.models.log import LogLevel


class LogEntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    timestamp: Optional[datetime]
    level: LogLevel
    service: Optional[str]
    module: Optional[str]
    message: str
    ip_address: Optional[str]
    request_id: Optional[str]
    error_code: Optional[str]
    created_at: datetime


class LogListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    items: List[LogEntryOut]


class LogFilterParams(BaseModel):
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None
    service: Optional[str] = None
    level: Optional[LogLevel] = None
    keyword: Optional[str] = None
    ip_address: Optional[str] = None
    module: Optional[str] = None
    page: int = 1
    page_size: int = 50


class UploadResponse(BaseModel):
    uploaded_file_id: str
    original_filename: str
    status: str
    total_lines: int
    parsed_lines: int
    failed_lines: int
