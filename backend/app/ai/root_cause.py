from sqlalchemy.orm import Session

from app.ai.gemini_client import generate
from app.models.log import LogEntry, LogLevel
from app.schemas.ai import RootCauseResponse

ROOT_CAUSE_SYSTEM_PROMPT = (
    "You are LogSage AI, a root-cause-analysis engine for backend systems. "
    "Given a batch of error/critical log lines, classify the most likely root "
    "cause into ONE of: Database failure, Memory leak, CPU spike, Authentication "
    "failures, Network timeout, API failures, Disk issues, Deployment issues, "
    "Container crash, Unknown. Respond in the format:\n"
    "CATEGORY: <one of the above>\nSEVERITY: <low|medium|high|critical>\n"
    "EXPLANATION: <2-3 sentence explanation>"
)

CATEGORY_KEYWORDS = {
    "Database failure": ["db", "database", "sql", "connection pool", "timeout to primary db", "deadlock"],
    "Memory leak": ["out of memory", "oom", "memory leak", "heap"],
    "CPU spike": ["cpu spike", "high cpu", "cpu usage"],
    "Authentication failures": ["auth failed", "unauthorized", "401", "invalid token", "login failed"],
    "Network timeout": ["network timeout", "connection refused", "unreachable", "dns"],
    "API failures": ["api error", "5xx", "502", "503", "504", "bad gateway"],
    "Disk issues": ["disk full", "no space left", "i/o error", "disk"],
    "Deployment issues": ["deployment failed", "rollback", "migration failed"],
    "Container crash": ["container", "oomkilled", "crashloopbackoff", "exit code"],
}


def _keyword_fallback_category(messages: list[str]) -> str:
    joined = " ".join(messages).lower()
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in joined for kw in keywords):
            return category
    return "Unknown"


def analyze_root_cause(db: Session, uploaded_file_id: str) -> RootCauseResponse:
    logs = (
        db.query(LogEntry)
        .filter(LogEntry.uploaded_file_id == uploaded_file_id)
        .filter(LogEntry.level.in_([LogLevel.ERROR, LogLevel.CRITICAL]))
        .limit(50)
        .all()
    )
    messages = [l.message for l in logs]

    prompt = "Error/critical log lines:\n" + "\n".join(messages[:50])
    llm_text = generate(prompt, system=ROOT_CAUSE_SYSTEM_PROMPT)

    # Best-effort parse of the structured LLM response; keyword match is the
    # deterministic fallback so the field is never empty even offline.
    category = _keyword_fallback_category(messages)
    severity = "critical" if any(l.level == LogLevel.CRITICAL for l in logs) else "high" if messages else "low"

    for line in llm_text.splitlines():
        if line.upper().startswith("CATEGORY:"):
            category = line.split(":", 1)[1].strip() or category
        if line.upper().startswith("SEVERITY:"):
            severity = line.split(":", 1)[1].strip().lower() or severity

    return RootCauseResponse(
        category=category,
        explanation=llm_text,
        confidence=0.7 if messages else 0.0,
        severity=severity,
    )
