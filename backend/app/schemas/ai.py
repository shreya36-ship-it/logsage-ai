from typing import Optional, List

from pydantic import BaseModel


class SummarizeRequest(BaseModel):
    uploaded_file_id: str


class SummarizeResponse(BaseModel):
    total_logs: int
    errors: int
    warnings: int
    critical: int
    most_affected_service: Optional[str]
    possible_root_cause: Optional[str]
    recommended_fix: Optional[str]
    summary_text: str


class RootCauseRequest(BaseModel):
    uploaded_file_id: str


class RootCauseResponse(BaseModel):
    category: str  # e.g. "Database failure", "Memory leak", ...
    explanation: str
    confidence: float
    severity: str


class RecommendationRequest(BaseModel):
    uploaded_file_id: str


class RecommendationResponse(BaseModel):
    detected_issue: str
    recommendations: List[str]


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    uploaded_file_id: Optional[str] = None
    question: str
    history: Optional[List[ChatMessage]] = None


class ChatResponse(BaseModel):
    answer: str
