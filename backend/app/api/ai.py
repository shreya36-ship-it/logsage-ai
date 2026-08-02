from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.ai_analysis import AIAnalysis, AnalysisType
from app.models.user import User
from app.schemas.ai import (
    SummarizeRequest, SummarizeResponse,
    RootCauseRequest, RootCauseResponse,
    RecommendationRequest, RecommendationResponse,
    ChatRequest, ChatResponse,
)
from app.ai.summarizer import summarize_upload
from app.ai.root_cause import analyze_root_cause
from app.ai.recommender import recommend_actions
from app.ai.chat import answer_question
from app.middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/ai", tags=["AI"])


def _log_analysis(db: Session, uploaded_file_id, requested_by, analysis_type, result_text):
    record = AIAnalysis(
        uploaded_file_id=uploaded_file_id,
        requested_by=requested_by,
        analysis_type=analysis_type,
        result=result_text,
    )
    db.add(record)
    db.commit()


@router.post("/summarize", response_model=SummarizeResponse)
def summarize(
    payload: SummarizeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = summarize_upload(db, payload.uploaded_file_id)
    _log_analysis(db, payload.uploaded_file_id, current_user.id, AnalysisType.SUMMARY, result.summary_text)
    return result


@router.post("/root-cause", response_model=RootCauseResponse)
def root_cause(
    payload: RootCauseRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = analyze_root_cause(db, payload.uploaded_file_id)
    _log_analysis(db, payload.uploaded_file_id, current_user.id, AnalysisType.ROOT_CAUSE, result.explanation)
    return result


@router.post("/recommendations", response_model=RecommendationResponse)
def recommendations(
    payload: RecommendationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = recommend_actions(db, payload.uploaded_file_id)
    _log_analysis(
        db, payload.uploaded_file_id, current_user.id, AnalysisType.RECOMMENDATION,
        "\n".join(result.recommendations),
    )
    return result


@router.post("/chat", response_model=ChatResponse)
def chat(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    answer = answer_question(db, payload.question, payload.uploaded_file_id)
    _log_analysis(db, payload.uploaded_file_id, current_user.id, AnalysisType.CHAT, answer)
    return ChatResponse(answer=answer)
