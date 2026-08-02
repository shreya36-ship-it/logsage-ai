"""
LogSage AI - FastAPI application entrypoint.
Run locally with: uvicorn main:app --reload
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging_config import configure_logging
from app.database.session import init_db
from app.api import auth, logs, dashboard, ai, search

configure_logging()

app = FastAPI(
    title=settings.APP_NAME,
    description="AI-Powered Observability & Intelligent Log Analysis Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(logs.router, prefix=settings.API_V1_PREFIX)
app.include_router(dashboard.router, prefix=settings.API_V1_PREFIX)
app.include_router(ai.router, prefix=settings.API_V1_PREFIX)
app.include_router(search.router, prefix=settings.API_V1_PREFIX)


@app.on_event("startup")
def on_startup():
    # For quick local dev. Use Alembic migrations for anything beyond that.
    init_db()


@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "service": settings.APP_NAME, "env": settings.ENV}


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}
