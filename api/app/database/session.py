"""SQLAlchemy engine, serverless-safe pooling, and session lifecycle."""

from collections.abc import Generator
from functools import lru_cache

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import NullPool

from api.app.core.config import get_settings


class Base(DeclarativeBase):
    """Base declarative class for all ORM models."""


def build_engine(database_url: str | None = None) -> Engine:
    """Create a SQLAlchemy engine tuned for Neon Serverless PostgreSQL or local SQLite."""
    settings = get_settings()
    url = database_url or settings.effective_database_url
    if not url:
        raise RuntimeError(
            "DATABASE_URL is not configured. Set DATABASE_URL in .env or environment variables."
        )

    if url.startswith("sqlite"):
        return create_engine(
            url,
            connect_args={"check_same_thread": False},
            future=True,
        )

    # On Vercel serverless functions or Neon PgBouncer (-pooler), NullPool avoids
    # holding idle TCP sockets across frozen function invocations.
    if settings.is_vercel or "-pooler" in url:
        return create_engine(
            url,
            poolclass=NullPool,
            pool_pre_ping=True,
            future=True,
        )

    return create_engine(
        url,
        pool_size=5,
        max_overflow=5,
        pool_timeout=30,
        pool_recycle=300,
        pool_pre_ping=True,
        future=True,
    )


@lru_cache
def get_engine() -> Engine:
    """Return cached SQLAlchemy engine."""
    return build_engine()


def get_session_factory() -> sessionmaker[Session]:
    """Return a sessionmaker bound to the active engine."""
    return sessionmaker(
        autocommit=False,
        autoflush=False,
        expire_on_commit=False,
        bind=get_engine(),
    )


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a database session per request."""
    session_factory = get_session_factory()
    db = session_factory()
    try:
        yield db
    finally:
        db.close()
