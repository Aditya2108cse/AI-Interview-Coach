"""Build the React SPA and run additive database migrations before deployment."""
import os
import shutil
import subprocess
import sys
from urllib.parse import urlsplit
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"


def validate_deployment_database(env):
    """Fail before build/migration if a demo points at another environment."""
    if env.get("COACH_DEPLOYMENT_PROFILE") == "mobile-demo":
        if env.get("VERCEL_ENV") != "production":
            raise RuntimeError("Mobile demo must deploy to its own production target.")
        runtime, migration = (urlsplit(env.get(key, "")) for key in
                              ("DATABASE_URL", "MIGRATION_DATABASE_URL"))
        if any(dsn.path != "/coach_mobile" or not dsn.hostname or
               dsn.scheme not in ("postgresql", "postgresql+psycopg", "postgres")
               for dsn in (runtime, migration)):
            raise RuntimeError("Mobile demo requires an isolated coach_mobile database.")
        if runtime.hostname.replace("-pooler.", ".") != migration.hostname:
            raise RuntimeError("Mobile demo runtime and migration must use the same compute.")
    elif env.get("VERCEL_ENV") == "preview":
        for key in ("DATABASE_URL", "MIGRATION_DATABASE_URL"):
            if urlsplit(env.get(key, "")).path != "/coach_preview":
                raise RuntimeError("Preview requires an isolated coach_preview database.")


def main():
    validate_deployment_database(os.environ)
    env = {**os.environ, "VITE_API_URL": "/api", "ONNXRUNTIME_NODE_INSTALL_CUDA": "skip"}
    subprocess.run(["npm", "ci"], cwd=FRONTEND, env=env, check=True)
    subprocess.run(["npm", "run", "build"], cwd=FRONTEND, env=env, check=True)
    # Vercel serves public assets from its CDN; the function also retains the
    # built SPA so history routes and non-HTML 404s obey the existing routing.
    shutil.copytree(FRONTEND / "dist", ROOT / "public", dirs_exist_ok=True)
    if os.getenv("VERCEL") or os.getenv("APP_ENV") == "production":
        env["APP_ENV"] = "production"
        if os.getenv("MIGRATION_DATABASE_URL"):
            env["DATABASE_URL"] = os.environ["MIGRATION_DATABASE_URL"]
        subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"],
                       cwd=ROOT / "backend", env=env, check=True)
    print("InterviewCoach build finished.")


if __name__ == "__main__":
    main()
