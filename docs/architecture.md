# InterviewCoach architecture (v2)

```mermaid
flowchart LR
  W[React web] -->|HTTPS REST| A[FastAPI]
  M[Capacitor Android] -->|HTTPS REST| A
  W --> V[Browser speech APIs]
  M --> N[Native speech and secure token storage]
  A --> Auth[Auth and authorization]
  A --> Session[Interview orchestration]
  A --> Resume[PDF/DOCX text extraction]
  Session --> Eval[Structured AI generation and evaluation]
  Resume --> Eval
  Eval --> G[Gemini API]
  Auth --> DB[(PostgreSQL / SQLite)]
  Session --> DB
  Resume --> DB
```

Each session has a single owner, multiple ordered turns, and a server-side
deadline. Resume selection is explicitly scoped to the same owner. AI responses
are parsed with Pydantic; no fallback scores are produced. Simulation mode
withholds evaluation and aggregate score until completion. The client can
reconnect to the same session after a connection error or page reload.

REST is deliberately used for turn-based AI calls. Speech transcription and
playback use device services; audio streaming via WebSocket or a cloud
speech-to-speech model is a future improvement. There is no server microphone,
camera analysis, or audio recording storage. The coding category is a
conversational technical interview, not an arbitrary code-execution sandbox.

Authentication uses short-lived signed JWT access tokens (memory only) and
rotating hashed refresh tokens (HttpOnly same-site web cookie, native secure
storage for Android). Old access tokens expire after 15 minutes even after
logout. API checks enforce ownership, and no guest user has access to private
records. Production needs HTTPS, allowlisted origins and shared rate limiting
if deployed across workers/replicas.

## Legacy migration

The original database stores some guest entries under user 1 and shares question
lists; their attribution is not reliable. Alembic creates new isolated tables
without dropping the original tables or existing user account hashes.
Legacy rows remain in the existing database but are intentionally not visible
through the new API. An administrator must audit ownership before importing
old practice data; make a backup first. The original hardcoded JWT secret
must never be reused. A new random secret invalidates old tokens.

## Operational requirements

Deploy behind TLS with an explicit public origin in CORS_ORIGINS (and
https://localhost for Android). Run a single backend worker with the built-in
rate limiter or add a shared gateway limiter. Set model quotas and monitoring.
Existing API endpoints changed; both web and Android clients use the new API.
The Gemini key stays on the backend. Role/rubric scoring is a subjective
practice estimate and must not be used for real employment decisions.
