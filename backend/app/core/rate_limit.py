"""Single-process development limiter. Production multi-worker deployments need a shared gateway."""
from collections import defaultdict, deque
from threading import Lock
from time import monotonic
from fastapi import HTTPException

_lock = Lock()
_buckets = defaultdict(deque)

def enforce(key: str, maximum: int, seconds: int = 60):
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
            raise HTTPException(429, "Too many requests. Try again shortly.", headers={"Retry-After": str(seconds)})
        items.append(now)
