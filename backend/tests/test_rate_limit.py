from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

from fastapi import HTTPException
from app.core.rate_limit import enforce


def test_shared_rate_limit_concurrency(client):
    key = "test:" + str(uuid4())

    def request(_):
        try:
            enforce(key, 4, 86400)
            return 200
        except HTTPException as exc:
            return exc.status_code

    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(request, range(8)))
    assert results.count(200) == 4
    assert results.count(429) == 4
