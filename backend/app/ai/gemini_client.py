"""
Thin wrapper around the LLM provider (Gemini via LangChain, OpenAI as an
alternative). Falls back to a clearly-labeled offline mock response when no
API key is configured, so the rest of the app is runnable and testable
without any external credentials.
"""
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


class LLMUnavailableError(Exception):
    pass


def _get_langchain_llm():
    """Lazily builds the LangChain chat model. Raises if no key is set."""
    if settings.AI_PROVIDER == "gemini":
        if not settings.GOOGLE_API_KEY:
            raise LLMUnavailableError("GOOGLE_API_KEY is not set")
        from langchain_google_genai import ChatGoogleGenerativeAI

        return ChatGoogleGenerativeAI(
            model=settings.AI_MODEL_NAME,
            google_api_key=settings.GOOGLE_API_KEY,
            temperature=0.2,
        )
    elif settings.AI_PROVIDER == "openai":
        if not settings.OPENAI_API_KEY:
            raise LLMUnavailableError("OPENAI_API_KEY is not set")
        from langchain_openai import ChatOpenAI

        return ChatOpenAI(
            model="gpt-4o-mini",
            api_key=settings.OPENAI_API_KEY,
            temperature=0.2,
        )
    raise LLMUnavailableError(f"Unknown AI_PROVIDER: {settings.AI_PROVIDER}")


def generate(prompt: str, system: str = "") -> str:
    """
    Sends a prompt to the configured LLM and returns plain text.
    Returns a mock response (prefixed so it's obvious in the UI) if no
    provider is configured, instead of raising and breaking the request.
    """
    try:
        llm = _get_langchain_llm()
        messages = []
        if system:
            messages.append(("system", system))
        messages.append(("human", prompt))
        response = llm.invoke(messages)
        return response.content
    except LLMUnavailableError as e:
        logger.warning("LLM unavailable, returning mock response: %s", e)
        return (
            "[MOCK AI RESPONSE - configure GOOGLE_API_KEY or OPENAI_API_KEY in .env "
            "to enable real analysis]\n\n"
            "This is a placeholder result generated because no LLM provider is "
            "currently configured."
        )
    except Exception:
        logger.exception("LLM call failed")
        return (
            "[AI ERROR] The AI provider call failed. Check server logs and your "
            "API key / quota configuration."
        )
