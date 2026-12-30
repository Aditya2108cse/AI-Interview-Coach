# UI and dual-engine upgrade — review checklist

## Production baseline and protection

- Starting commit: `726e0823e5241892b2e8de4608bf125b7673a22b` on `feature/professional-interview-platform`.
- Known working deployment: `dpl_Fe4sjzbteTtYe4k3DZLcvSpZK2J2`, production domain `ai-interview-coach-preview.vercel.app`.
- Existing production Neon schema: `0002_shared_limits`. Keep production unchanged until an explicit approval.
- Feature branch: `feature/ui-ai-upgrade`.
- Preview database: `coach_preview` in isolated Neon development branch `ui-ai-upgrade`. The database is created empty; no copied production user records are used by the app. Runtime role is scoped to that database, migration owner is separate. Vercel preview-only environment variables are independent of production. Do not add secrets to Git or APKs.
- Vercel project was not Git-linked for branch-scoped environment variables. Preview environment variables are therefore **preview-only**, not production, and the build rejects preview DSNs that do not name `coach_preview`.

## Problems identified and decisions

Existing interview and ATS APIs depended on Gemini, even with no key. The old UI required AI consent for every practice session. Reports lacked score provenance. Existing authentication, user-owned queries, secure file extraction, SQL transaction compare-and-swap, voice recognition/TTS and PDF export were retained. No global session state was introduced.

## Architecture

```mermaid
flowchart TD
  W[React web / PWA / Capacitor Android] -->|HTTPS / authenticated API| API[FastAPI]
  W -->|Offline reference and keyword practice| B[Bundled curated bank]
  API --> Auth[Existing token and ownership checks]
  Auth --> O[Interview orchestration]
  O --> G[Optional Gemini structured responses]
  O --> P[Curated selection and rubric]
  G -->|Failure with fallback enabled| P
  O --> DB[(Neon PostgreSQL: sessions and turns)]
  Auth --> R[PDF / DOCX extraction and local ATS]
  R --> DB
  O --> REP[Report and learning plan]
```

### Curated bank

71 original questions across 30 domains; append entries only, preserving stable IDs. `scripts/export_bank.py` synchronizes the public offline JSON; tests verify parity. Subject selection restricts candidate pool; resume/JD/role dictionaries rank known skill domains. Coverage, difficulty proximity and related topics guide next-question choice. Reuse of exact question text is prevented. Narrow subject selections have limited depth; lower question limit rather than inventing questions. Reference answer and hints are publicly available in the bank; this is a preparation platform, not a secure exam.

Rule-based feedback estimates concept coverage and simple structural signals. It cannot reliably judge factual truth, negation, equivalent reasoning, code execution or hiring suitability. AI-generated questions without a curated reference are saved unscored on provider failure. Mixed method reports distinguish provenance. No fake AI score. English-only curated bank; if Gemini fails in Hindi/Odia, subsequent curated questions are English. User consent is required for Gemini; local analysis is the default. Retry budget is bounded, cooldown is process-local, global Gemini request quota remains shared in DB.

### Data and migration

`0003_dual_engine` adds columns to sessions and turns with defaults for existing records. It does not drop tables, delete records, or overwrite original results. Existing completed scores remain labeled Gemini. Skip is explicit and excluded from averages. A single session transaction claims the question and stores answer/score and follow-up; changing engine invalidates a concurrent update. The report includes skipped/unscored answers and engine events.

### Offline and security

Offline question bank uses the same curated dataset, a public static service worker and device-local in-memory answers. Only public static assets are cached, never API results. Signed-in history, resume upload, AI and history synchronization still need online server access. Browser/Android speech depends on available device services. No model download is required; no semantic model ships. Device preferences persist without resume contents, JD text, or tokens in localStorage. Native refresh credentials use the existing secure storage.

### Verification and deployment

Run `cd backend && python -m pytest -q tests`, `python scripts/export_bank.py`, `cd frontend && npm ci && npm run build && npm run lint`, `bash scripts/test-e2e.sh`. New tests cover no-key sessions, subject caps, no repeated questions, skip, simulation withholding, ownership, ATS, fallback mid-session and manual switch. CI includes isolated PostgreSQL plus Chromium and Android jobs. No production migration or merge.

### Rollback

Before production approval, no rollback needed: production is unchanged. Revert a preview deployment by building the last reviewed feature commit. For an approved production release, take a Neon recovery point/backup and run additive migration before promotion; test historical records with synthetic test accounts. If runtime issues arise, roll back deployment to known working commit; old code tolerates added columns. Do not downgrade schema without backup and explicit authorization since that would delete new metadata.

### Follow-up limitations

Optional semantic MiniLM download, richer question dataset (including company-style simulations, coding execution, more languages and difficulty levels), gamification and offline account sync are deferred. Current curated evaluator is a lexical heuristic, not a model. Device-specific Android voice/permissions, native screen reader behavior, installability on real devices and full mobile QA require real-device testing. Preview Vercel protection may require signed-in browser access; never distribute credentials as bypass URLs in APK.
