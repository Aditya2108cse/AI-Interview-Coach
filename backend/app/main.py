from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.auth import router as auth_router

app = FastAPI(title="AI Interview Coach API", version="2.0.0", docs_url=None if settings().production else "/docs", redoc_url=None if settings().production else "/redoc")
app.add_middleware(CORSMiddleware, allow_origins=settings().origins, allow_credentials=True, allow_methods=["GET","POST","PATCH","DELETE"], allow_headers=["Authorization","Content-Type"])
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])

@app.get("/")
def health():
    return {"status": "running", "version": "2.0.0"}
