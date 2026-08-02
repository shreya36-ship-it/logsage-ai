from typing import Optional

from sqlalchemy.orm import Session

from app.ai.gemini_client import generate
from app.models.log import LogEntry

CHAT_SYSTEM_PROMPT = (
    "You are LogSage AI Chat, an assistant that answers DevOps engineers' "
    "questions about their application logs. Use only the provided log context. "
    "If the answer isn't in the context, say what additional data you'd need. "
    "Be concise and specific (mention service names, counts, timestamps)."
)


def answer_question(db: Session, question: str, uploaded_file_id: Optional[str] = None) -> str:
    query = db.query(LogEntry)
    if uploaded_file_id:
        query = query.filter(LogEntry.uploaded_file_id == uploaded_file_id)

    # Naive relevance: most recent 200 logs as context. A production version
    # would use embeddings + FAISS semantic search (see docs/README).
    logs = query.order_by(LogEntry.timestamp.desc()).limit(200).all()
    context_lines = [
        f"{l.timestamp} [{l.level.value}] {l.service or 'unknown'}: {l.message}" for l in logs
    ]
    context = "\n".join(context_lines) if context_lines else "(no logs available)"

    prompt = f"Log context (most recent {len(logs)} entries):\n{context}\n\nQuestion: {question}"
    return generate(prompt, system=CHAT_SYSTEM_PROMPT)
