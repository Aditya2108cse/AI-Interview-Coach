"""Shared PostgreSQL fixed-window limits; in-memory sliding windows for local SQLite."""
from collections import defaultdict, deque
import hmac
from threading import Lock
from time import monotonic, time

from fastapi import HTTPException
from sqlalchemy import delete
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import SQLAlchemyError

from app.database.db import engine
from app.core.config import settings
from app.models.coach import RateLimit

_lock = Lock()
_buckets = defaultdict(deque)


def throttled(seconds):
    return HTTPException(429, "Request limit reached. Please try again later.",
                         headers={"Retry-After": str(max(1, seconds))})


def enforce(key: str, maximum: int, seconds: int = 60):
    if engine.dialect.name == "postgresql":
        now = int(time())
        window = now // seconds * seconds
        digest = hmac.digest(settings().secret.encode(), f"{seconds}:{key}".encode(), "sha256").hex()
        stmt = insert(RateLimit).values(key=digest, window=window, hits=1,
                                         expires_at=window+seconds)
        stmt = stmt.on_conflict_do_update(
            index_elements=[RateLimit.key, RateLimit.window],
            set_={"hits": RateLimit.hits+1},
            where=RateLimit.hits < maximum,
        ).returning(RateLimit.hits)
        try:
            with engine.begin() as connection:
                # Clean up expired windows in bounded batches, without retaining raw IPs.
                if now % 17 == 0:
                    expired = RateLimit.__table__.select().with_only_columns(
                        RateLimit.key, RateLimit.window
                    ).where(RateLimit.expires_at <= now).limit(200)
                    from sqlalchemy import tuple_
                    connection.execute(delete(RateLimit).where(
                        tuple_(RateLimit.key, RateLimit.window).in_(expired)))
                hit = connection.execute(stmt).scalar_one_or_none()
        except SQLAlchemyError:
            raise HTTPException(503, "Request limiter unavailable. Please retry.")
        if hit is None:
            raise throttled(window+seconds-now)
        return

    now = monotonic()
    with _lock:
        if len(_buckets) > 10000:
            for k in list(_buckets):
                if not _buckets[k] or _buckets[k][-1] < now - 900:
                    del _buckets[k]
            if len(_buckets) > 10000 and key not in _buckets:
                raise HTTPException(503, "Server busy; retry shortly.")
        items = _buckets[key]
        while items and items[0] <= now - seconds:
            items.popleft()
        if len(items) >= maximum:
            raise throttled(seconds)
        items.append(now)
