#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
TEST_DIR="$(mktemp -d)"
export SECRET_KEY="test-only-secret-not-for-production-long-enough"
export DATABASE_URL="sqlite:///$TEST_DIR/e2e.db"
export APP_ENV=development COACH_E2E_TEST=1 GEMINI_API_KEY="" RESET_EMAIL_API_KEY=""
(cd backend && python -m alembic upgrade head && exec python -m uvicorn tests.e2e_server:app --host 127.0.0.1 --port 8000) >"$TEST_DIR/backend.log" 2>&1 &
BACKEND=$!
(cd frontend && exec npm run dev -- --host 127.0.0.1) >"$TEST_DIR/frontend.log" 2>&1 &
FRONTEND=$!
cleanup() { kill "$BACKEND" "$FRONTEND" 2>/dev/null || true; rm -rf "$TEST_DIR"; }
trap cleanup EXIT
for n in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8000/ >/dev/null && curl -fsS http://127.0.0.1:5173/ >/dev/null; then break; fi
  sleep 1
done
(cd frontend && npm run test:e2e) || { cat "$TEST_DIR/backend.log" "$TEST_DIR/frontend.log"; exit 1; }
