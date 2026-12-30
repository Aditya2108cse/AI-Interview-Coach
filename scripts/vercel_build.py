"""Build the React SPA and run additive database migrations before deployment."""
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FRONTEND = ROOT / "frontend"


def main():
    env = {**os.environ, "VITE_API_URL": "/api"}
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
