#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
TEST_DIR="$(mktemp -d)"
export SECRET_KEY="offline-test-secret-not-for-production-only-12345"
export DATABASE_URL="sqlite:///$TEST_DIR/coach.db" APP_ENV=development GEMINI_API_KEY=""
npm --prefix frontend run build
(cd backend && python -m alembic upgrade head)
python -m uvicorn server:app --host 127.0.0.1 --port 8100 >"$TEST_DIR/backend.log" 2>&1 &
PID=$!
cleanup() { kill "$PID" 2>/dev/null || true; rm -rf "$TEST_DIR"; }
trap cleanup EXIT
for n in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:8100/api/ >/dev/null; then break; fi
  sleep 1
done
(cd frontend && node scripts/test-offline.mjs) || { cat "$TEST_DIR/backend.log"; exit 1; }
