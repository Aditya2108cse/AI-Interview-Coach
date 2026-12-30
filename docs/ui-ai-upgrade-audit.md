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

### Verified preview results (2026-12-30)

- Latest application commit: `349e4d687a9cfae797747d371bcb5b8ba25398af`. Vercel preview `dpl_BMJkoeT8tkpXjzB2HhjSsLKNCaR1` reached READY; root, API health, manifest and service worker returned HTTP 200. The unauthenticated capabilities endpoint returned 401. Preview DB revision `0003_dual_engine`; user table had zero rows at initial verification; app-role grants on users, sessions and rate limits verified. Production Vercel commit remained `726e082` and production Neon revision remained `0002_shared_limits`.
- 21 backend tests passed locally. GitHub Actions backend and PostgreSQL jobs succeeded, including fresh PostgreSQL migration. The frontend build and lint succeeded (existing Fast Refresh advisory warnings). First CI browser job failed on selector matching, not application interaction; corrected semantic role selectors passed all three end-to-end tests locally (register/login, interview/pause/resume/report PDF/learning, mobile landing, offline bank).
- `bash scripts/test-pwa.sh` reproduces the separately verified offline reload and concept-coverage flow; at 390px, the document width matched the viewport.
- GitHub Actions Android job succeeded, including `testDebugUnitTest`. Artifact contains one debug APK, 5,358,427 bytes. SHA-256: `5d1112b303b619752cce34b118fde259cc040a8e6f6b633d6f97262102fdfc65`. This is an unconnected debug build; offline practice is available without server, account features require a compatible API. Vercel preview remains protected; no deployment-protection settings were weakened and no physical Android device test was performed.

## Placement preparation increment

- Expanded the original 71-item bank to 119 original questions in 30 subjects. Existing question IDs remain stable. No question content is attributed to a particular employer or claimed to be previous-year exam material.
- Study tracks cover CS fundamentals, coding/DSA, aptitude, full-stack development and HR/project viva. Track-based mock interviews preselect relevant subjects; the intended route survives registration and login.
- Public practice offers local flashcards, bookmarks, review progress, search and filters. Only question IDs are persisted in device storage; answers are never persisted. Progress is shared by users of that browser/device, not synced to accounts, and can be cleared in settings. The PWA caches only static public assets.
- Completed interview scores and trends are separated by evaluation method. Mixed-method sessions show distinct averages instead of a fabricated combined metric; zero scores remain valid scores. Analytics use owner-scoped SQL queries and require no new database migration.
- Mobile workspaces add four bottom navigation destinations, with a drawer for other routes. Capacitor reuses the same React application and question dataset, without bundling a language model.
- Remaining work includes optional semantic evaluation, a sandboxed runnable coding editor, more question languages, cross-device authenticated offline sync and real Android hardware testing. No paid service or production migration is required for this increment.


## Camera and speech reliability increment

The user's reported `Speech recognition: network` comes from the browser provider. Previously the application had no independent transcription engine. Additionally both Vercel and FastAPI deployment headers specified `camera=()`, blocking webcam access even with OS permission. The Android speech plugin's stop method does not resolve a promise, so the app now uses a non-blocking stop and final-result mode, with explicit timeouts.

- Permission policy is limited to same-origin camera and microphone; frame protection is retained. Android declares optional camera hardware, runtime camera and microphone permissions. The candidate opts in: camera-only mirrored, silent, local live preview; microphone test and recognition are separately controlled. Neither media stream is sent to the backend. Tracks stop on pause/end, hidden tabs and navigation.
- Device transcription is optional and English-only. A pinned, quantized Whisper Tiny model is fetched from public Hugging Face storage on the user's explicit request, then used entirely in an isolated browser worker via bundled ONNX WASM. This avoids network recognition services and additional paid APIs. Model (~42 MB) is not in the APK. On-device cache is removable from Settings. First initialization needs network/storage; actual CPU and memory performance depends on the device. The system recognizer remains available for supported languages; manual text is always available.
- Actual synthetic-fixture test using the built worker and the seven authentic pinned model files transcribed “This is a microphone test, a processor running program.” This confirms real inference, not perfect accuracy; users must review and edit transcripts. No actual human microphone or Android hardware was available in the test environment.
- Regression coverage includes real Chromium synthetic camera/mic devices, microphone meter, network/permission failure, draft preservation, real MediaRecorder and PCM decoding, worker protocol, blocked real model downloads, pause cleanup, mobile viewport and same-origin permissions policy. No new DB migration or production promotion.

## Password recovery and voice playback increment

- Added show/hide password controls, an authenticated one-time recovery key,
  optional verified-sender email reset, 30-minute reset links, generic recovery
  responses, request rate limits and token versioning on reset. Migration
  `0004_password_recovery` is additive. Email delivery was tested with a mock;
  a real verified sender and private key are still required.
- Voice settings now choose an available system voice, provide speed and volume,
  and expand English technical acronyms for speech without changing question text.
- Application commit `7a792bc9e91380f9e4a0411e69cd5ad92bb1afe4` passed 25 backend
  tests, 8 browser tests, PostgreSQL verification, frontend build/lint, offline
  PWA check and Android build/unit tests. The review preview reached READY at
  `ai-interview-coach-preview-mu1k0rw2o-aditya2108cses-projects.vercel.app`.
  Preview schema was verified at `0004_password_recovery`; production commit
  `726e082` and schema `0002_shared_limits` were unchanged.
- Debug APK verified at 11,964,638 bytes. SHA-256:
  `ff312f56d6ac0d866f9ba3a726059a17d894cf4783c71ccc5a9142bf25453d7f`.
  Physical Android testing, email delivery with a real sender and production
  review remain outstanding.

## Documentation and Android connection setup

- Main README now focuses on the feature set, stack, architecture, quick local
  start, Android build, project layout and limitations. Detailed setup and
  deployment instructions live in dedicated documentation.
- The native app supports the public build-time `VITE_NATIVE_API_URL` setting
  (with manual server override). A manual connection checks health and updated
  recovery API compatibility via credential-free HTTPS requests before saving.
  Server changes explicitly sign out and reopen setup. Protected previews are
  not made public and no credentials or protection bypass are embedded in APKs.
- Verified the existing production server's `/api/healthz` is ready, but its
  `/api/auth/recovery-options` endpoint is not yet present. It is not the
  correct backend for the latest features.
- Local verification: 25 backend and 10 Playwright tests passed, frontend
  build and lint succeeded (existing advisory warnings).
