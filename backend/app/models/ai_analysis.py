import enum
import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import String, DateTime, Enum, Text, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class AnalysisType(str, enum.Enum):
    SUMMARY = "summary"
    ROOT_CAUSE = "root_cause"
    RECOMMENDATION = "recommendation"
    CHAT = "chat"


class AIAnalysis(Base):
    __tablename__ = "ai_analysis"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    uploaded_file_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("uploaded_files.id"), nullable=True
    )
    requested_by: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("users.id"), nullable=True)

    analysis_type: Mapped[AnalysisType] = mapped_column(
        Enum(AnalysisType, values_callable=lambda x: [e.value for e in x]),
        nullable=False,
    )
    prompt: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    result: Mapped[str] = mapped_column(Text, nullable=False)
    result_metadata: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
