"""Same-origin React + API deployment. Existing API-only entrypoint stays intact."""
import os
from pathlib import Path

from fastapi import FastAPI
from starlette.exceptions import HTTPException
from starlette.staticfiles import StaticFiles

from app.main import app as api


class SPAFiles(StaticFiles):
    async def get_response(self, path, scope):
        try:
            return await super().get_response(path, scope)
        except HTTPException as exc:
            headers = dict(scope.get("headers", []))
            # Only real browser navigations are routed to the client-side app.
            # Broken assets and non-HTML requests must keep their 404 status.
            if (
                exc.status_code == 404
                and scope["method"] in ("GET", "HEAD")
                and b"text/html" in headers.get(b"accept", b"")
                and not Path(path).suffix
            ):
                return await super().get_response("index.html", scope)
            raise


def create_web_app(web_dir: Path) -> FastAPI:
    web = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

    @web.middleware("http")
    async def security_headers(request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault("Permissions-Policy", "microphone=(self), camera=(self)")
        if request.url.path.startswith("/api/"):
            response.headers.setdefault("Cache-Control", "no-store")
        return response

    web.mount("/api", api)
    web.mount("/", SPAFiles(directory=web_dir, html=True))
    return web


def create_app() -> FastAPI:
    return create_web_app(Path(os.environ.get("COACH_WEB_DIR", "/app/web/dist")))
