from sqlalchemy.orm import Session

from app.ai.gemini_client import generate
from app.ai.root_cause import analyze_root_cause
from app.schemas.ai import RecommendationResponse

RECOMMENDATION_SYSTEM_PROMPT = (
    "You are LogSage AI. Given a detected root-cause category and explanation, "
    "produce 3-5 short, actionable recommendations for a DevOps engineer, one per "
    "line, each starting with a verb (e.g. 'Restart the DB connection pool')."
)

DEFAULT_RECOMMENDATIONS = {
    "Database failure": [
        "Restart the affected database connection pool",
        "Increase max connection pool size",
        "Review and optimize slow queries",
        "Check recent schema migrations for locking issues",
    ],
    "Memory leak": [
        "Restart the affected service instances",
        "Profile heap usage to locate the leak",
        "Review recent code changes for unclosed resources",
    ],
    "Authentication failures": [
        "Check identity provider / auth service health",
        "Verify token expiry and clock skew across services",
        "Review recent changes to auth middleware",
    ],
    "Network timeout": [
        "Check network connectivity between affected services",
        "Review DNS resolution and load balancer health",
        "Increase client timeout / retry with backoff",
    ],
    "Unknown": [
        "Review the raw logs around the incident window",
        "Correlate with recent deployments",
        "Escalate to the owning service team",
    ],
}


def recommend_actions(db: Session, uploaded_file_id: str) -> RecommendationResponse:
    root_cause = analyze_root_cause(db, uploaded_file_id)

    prompt = f"Root cause category: {root_cause.category}\nExplanation: {root_cause.explanation}"
    llm_text = generate(prompt, system=RECOMMENDATION_SYSTEM_PROMPT)

    recommendations = [
        line.strip("-• ").strip()
        for line in llm_text.splitlines()
        if line.strip() and not line.strip().startswith("[")
    ]
    if not recommendations:
        recommendations = DEFAULT_RECOMMENDATIONS.get(root_cause.category, DEFAULT_RECOMMENDATIONS["Unknown"])

    return RecommendationResponse(
        detected_issue=f"{root_cause.category} (severity: {root_cause.severity})",
        recommendations=recommendations[:5],
    )
