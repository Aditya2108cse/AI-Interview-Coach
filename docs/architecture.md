# InterviewCoach architecture

Return to the [README](../README.md).

## System overview

```mermaid
flowchart TD
  W[React web / PWA] -->|HTTPS REST| A[FastAPI]
  M[Capacitor Android] -->|HTTPS REST| A
  W --> ASR[Device speech and local camera]
  M --> ASR
  ASR -. optional English transcription .-> LT[Whisper Tiny / ONNX WASM worker]
  W --> OFF[Public static question bank]
  M --> OFF
  A --> AUTH[JWT, rotating refresh and recovery]
  A --> S[Interview session orchestration]
  A --> R[Resume and job description]
  S --> P[Curated selection and rubric]
  S -. optional .-> G[Gemini structured API]
  R --> L[Local extraction and keyword matching]
  R -. optional .-> G
  AUTH -. optional reset email .-> E[Verified email provider]
  AUTH --> DB[(SQLite / PostgreSQL)]
  S --> DB
  R --> DB
  S --> REP[Reports and learning plan]
```

The web and Android clients share one responsive React interface.
The frontend sends authenticated REST requests to FastAPI. Development uses
SQLite; hosted deployment uses PostgreSQL with Alembic schema migrations.

## Main components

| Component | Responsibility |
| --- | --- |
| `backend/app/api/auth.py` | Registration, login, refresh rotation, account recovery and data removal. |
| `backend/app/api/interview.py` | Session lifecycle, answer submission, state, history and dashboard. |
| `backend/app/services/interview_engine.py` | Structured AI question creation and evaluation. |
| `backend/app/services/predefined.py` | Curated selection, adaptive difficulty, concept-coverage feedback and fallback. |
| `backend/app/services/question_bank.py` | Versioned original question bank shared with the offline client. |
| `backend/app/api/resume.py` | Owner-scoped resume data, ATS analysis and subject suggestions. |
| `frontend/src/pages/` | Public and authenticated interview, dashboard, report, resume and study experiences. |
| `frontend/src/services/` | API and auth integration, media capture, speech and device-local preferences. |
| `backend/migrations/` | Additive, versioned database migrations preserving existing account records. |

## Interview flow

1. A signed-in candidate selects role, interview mode, duration, difficulty and
   topics. An optional owned resume and job description personalize questions.
2. The backend creates a session with an owner, ordered turns and a server-side
   deadline. Predefined mode uses the curated bank; Gemini requires explicit consent.
3. The client presents one question and optionally reads it aloud. Speech can
   be transcribed by system services or the opt-in local English speech model.
4. The candidate reviews and submits a response. The backend stores the answer
   and evaluation, then selects the next question. Transaction checks prevent
   duplicate responses across simultaneous requests.
5. Simulation mode withholds feedback until completion. A practice session can
   show immediate feedback; pause/resume and reconnection preserve session state.
6. Reports separate curated concept-coverage estimates from Gemini scores and
   distinguish skipped or unscored answers. Mixed-method results do not show
   a fabricated combined score.

The curated engine is English-only and matches known concepts or related
terms; it cannot reliably judge every equivalent solution, factual error or
negation. Gemini is schema-validated, but its output is still a practice aid.
Provider failure never generates a fake AI score. The coding category is a
conversational interview, not a code-execution sandbox.

## API reference

All private routes require authentication and ownership checks. Requests from
the web client use the `/api` prefix in production (the standalone local API
does not). Interactive FastAPI documentation is enabled in development.

| Method | Route (without prefix) | Use |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | Create account or sign in |
| POST | `/auth/refresh`, `/auth/logout` | Rotate or revoke refresh tokens |
| GET | `/auth/me`, `/auth/recovery-options` | User profile or recovery availability |
| POST | `/auth/recovery-key`, `/auth/forgot-password`, `/auth/reset-password` | One-time recovery and email reset |
| GET | `/interview/capabilities`, `/interview/dashboard` | Engine availability and owned metrics |
| GET, POST | `/interview/sessions` | List or create interview sessions |
| GET | `/interview/sessions/{sid}` | Owned session and authorized report |
| POST | `/interview/sessions/{sid}/answers` | Store answer, score if supported, and next question |
| POST | `/interview/sessions/{sid}/pause`, `/resume`, `/end`, `/engine` | Session controls and engine switch |
| GET, POST | `/resume/`, `/resume/upload`, `/resume/text` | List or add resume |
| POST | `/resume/{resume_id}/analyze` | ATS estimate and skills analysis |
| DELETE | `/resume/{resume_id}`, `/auth/practice-data` | Delete owned records |
| GET | `/healthz` | Database readiness |

The public health and recovery-options endpoints do not expose private data.

## Security and privacy

- Passwords use bcrypt. JWT access tokens expire after 15 minutes and stay in
  client memory; hashed rotating refresh tokens use HttpOnly same-site cookies
  on the web and secure native storage on Android. Password resets increment
  the account token version and revoke refresh sessions in current deployments.
- Recovery keys and email reset tokens are stored as digests. Email links
  expire and are single-use; key generation requires the current password.
  Email delivery is optional and uses verified, backend-only credentials.
- Users can access only their own resumes, sessions and reports. API routes
  validate input; uploaded documents are treated as data rather than AI
  instructions.
- PostgreSQL-backed rate limits protect requests across workers. API keys
  remain on the backend. Production requires TLS and explicitly allowed origins.
- Live camera is local self-view; no facial analysis, personality assessment,
  remote proctoring or raw audio/video persistence. System speech may send audio
  to the device provider; opt-in local Whisper inference does not. The public
  PWA caches static assets, never authenticated API responses. Study progress
  stays on the device.

## Database migration and legacy data

The original database stored some guest entries under shared user records;
their ownership cannot be reliably inferred. Migration creates isolated tables
without dropping the original tables or existing account hashes. Legacy rows
remain inaccessible through the upgraded API until their ownership is verified.

Migration `0003_dual_engine` adds engine provenance and state;
`0004_password_recovery` adds recovery digests and token versioning. Both are
additive. Back up any existing database before upgrading; never downgrade
without a reviewed recovery plan. The original hardcoded JWT secret must not
be reused.

As of the latest application review, the preview database is on
`0004_password_recovery`; production remains on `0002_shared_limits`.
See the [deployment guide](deployment.md) and [audit](ui-ai-upgrade-audit.md).
