from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from backend.app.config import get_settings


class Base(DeclarativeBase):
    pass


_engine = None
_session_factory = None


def _normalize_db_url(raw_url: str) -> tuple[str, dict]:
    """Normalize a DATABASE_URL for use with SQLAlchemy's async engine.

    Handles two common gotchas:
    1. Neon/Heroku-style URLs use the "postgres://" or plain "postgresql://"
       scheme, but SQLAlchemy's async engine needs the asyncpg driver spelled
       out explicitly: "postgresql+asyncpg://".
    2. asyncpg doesn't understand the "sslmode=require" query param used by
       psycopg2-style URLs (Neon includes this by default). We strip it and
       pass the equivalent ssl setting via connect_args instead.
    """
    parts = urlsplit(raw_url)
    scheme = parts.scheme

    if scheme not in ("postgres", "postgresql"):
        # Leave non-Postgres URLs (e.g. sqlite+aiosqlite:///./youmusic.db)
        # completely untouched — round-tripping them through urlsplit/
        # urlunsplit can subtly mangle relative sqlite paths.
        return raw_url, {}

    connect_args: dict = {}
    scheme = "postgresql+asyncpg"

    query_pairs = parse_qsl(parts.query, keep_blank_values=True)
    filtered_pairs = []
    for key, value in query_pairs:
        if key == "sslmode":
            if value in ("require", "verify-ca", "verify-full"):
                connect_args["ssl"] = "require"
        else:
            filtered_pairs.append((key, value))

    new_query = urlencode(filtered_pairs)
    parts = parts._replace(scheme=scheme, query=new_query)

    return urlunsplit(parts), connect_args


def _get_engine():
    global _engine
    settings = get_settings()
    if _engine is None:
        url, connect_args = _normalize_db_url(settings.DATABASE_URL)
        kwargs: dict = {"pool_pre_ping": True}
        if connect_args:
            kwargs["connect_args"] = connect_args
        if url.startswith("postgresql"):
            kwargs["pool_size"] = 5
            kwargs["max_overflow"] = 10
        _engine = create_async_engine(url, **kwargs)
    return _engine


def _get_session_factory():
    global _session_factory
    if _session_factory is None:
        _session_factory = async_sessionmaker(
            _get_engine(), class_=AsyncSession, expire_on_commit=False
        )
    return _session_factory


async def get_db() -> AsyncSession:
    factory = _get_session_factory()
    async with factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise


async def init_db() -> None:
    engine = _get_engine()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)