# AI Interview Coach

**Practice smarter. Prepare for your next interview with confidence.**

A full-stack interview preparation platform for students, freshers and job seekers.
Practice role-specific questions, improve your answers, analyze resumes against job
descriptions, and track your progress on the web or Android.

[Live website / mobile PWA](https://ai-interview-coach-mobile.vercel.app/) ·
[Android APK (GitHub Actions)](https://github.com/Aditya2108cse/AI-Interview-Coach/actions/runs/52847928077) ·
[Protected review preview](https://ai-interview-coach-preview-mu1k0rw2o-aditya2108cses-projects.vercel.app) ·
[Setup guide](docs/local-setup.md) · [Architecture](docs/architecture.md) ·
[Deployment guide](docs/deployment.md)

> **Development status:** The latest features are on `feature/ui-ai-upgrade`.
> The public demo uses a fresh, isolated database; the protected review preview,
> original production site and `main` remain unchanged pending review.

---

## Features

| Module | What you can do |
| --- | --- |
| Mock interviews | Configure role, topics, experience, difficulty, duration, and practice or simulation mode. |
| Dual interview engines | Use the built-in question bank without an API key, or opt into Gemini for adaptive AI questions and feedback. |
| Voice interaction | Speak or type answers; select the interviewer voice, adjust speed and volume, replay questions, and hear common technical acronyms pronounced clearly. |
| Camera preview | Test your microphone and view your own live camera feed during practice. Camera feed stays local; optional device transcription does not upload raw audio. |
| Resume and ATS | Upload PDF/DOCX resumes or paste text, compare against a job description, and identify skill gaps and improvements. |
| Reports and learning | Review answer-level feedback, history and learning recommendations, distinguish evaluation methods, and download a PDF report. |
| Placement preparation | Study 119 curated questions across 30 subjects, with topic filters, study tracks, flashcards, bookmarks and device-local progress. |
| Account security | Register, sign in, show/hide passwords, create a one-time recovery key, and optionally reset by email once a sender is configured. |
| Web and Android | Responsive web app, installable PWA with offline question practice, and a Capacitor Android client. |

### Two ways to practice

- **Smart predefined:** default, English-only, curated questions and concept-coverage feedback. No AI key or language-model download required.
- **Gemini AI:** optional, consent-based role adaptation, follow-up questions and structured evaluation. Requires a valid server-side key; provider quotas apply.

If Gemini is unavailable, enabled fallback can continue with curated questions.
Answers without a suitable evaluation rubric remain unscored rather than receiving
invented results. ATS and interview scores are preparation estimates, not hiring decisions.

## Technology stack

| Layer | Technology |
| --- | --- |
| Web UI | React, Vite, Tailwind CSS, Recharts |
| API | Python 3.12, FastAPI, Pydantic |
| Database | SQLAlchemy, Alembic, SQLite (local), PostgreSQL / Neon (hosted) |
| Intelligence | Curated rule-based engine, optional Google Gemini |
| Speech | Browser/native speech services; optional on-device Whisper Tiny with ONNX WASM |
| Android | Capacitor, Java, Gradle, Android SDK |
| Deployment and CI | Vercel, Neon, Docker, Render blueprint, GitHub Actions |

## Architecture

```mermaid
flowchart LR
    WEB[React Web / PWA] --> API[FastAPI REST API]
    AND[Capacitor Android] --> API
    WEB --> MEDIA[Device speech / camera]
    AND --> MEDIA
    API --> AUTH[Authentication and recovery]
    API --> INT[Interview engine]
    API --> ATS[Resume and ATS analysis]
    INT --> BANK[Curated questions]
    INT -. optional .-> AI[Gemini]
    ATS -. optional .-> AI
    AUTH --> DB[(SQLite / PostgreSQL)]
    INT --> DB
    ATS --> DB
```

Read the [technical architecture](docs/architecture.md) for data flow, endpoints,
security, evaluation and migration details.

## Run locally on Windows

Install [Python 3.12](https://www.python.org/downloads/),
[Node.js 24](https://nodejs.org/), and [Git](https://git-scm.com/downloads).
If you downloaded a ZIP instead, extract it and open the project folder in
VS Code; skip the clone command.

```powershell
git clone --branch feature/ui-ai-upgrade https://github.com/Aditya2108cse/AI-Interview-Coach.git
cd AI-Interview-Coach
```

### Terminal 1 — Backend

From the project root, open PowerShell:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -c "from pathlib import Path; import secrets; p=Path('.env'); p.exists() or p.write_text(Path('.env.example').read_text().replace('SECRET_KEY=', 'SECRET_KEY='+secrets.token_urlsafe(48), 1))"
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

The command creates a private `backend/.env` with a random secret **only if it
does not already exist**. SQLite is used automatically. A Gemini key is optional.

### Terminal 2 — Frontend

Open a second PowerShell terminal at the project root:

```powershell
cd frontend
$env:ONNXRUNTIME_NODE_INSTALL_CUDA="skip"
npm ci
npm run dev
```

Open **http://localhost:5173**, create a local account, and start a predefined
mock interview. API documentation: http://127.0.0.1:8000/docs.

For Linux/macOS, optional Gemini/email setup, voice-model downloads,
troubleshooting and Android builds, see [local setup](docs/local-setup.md).

## Android

**Download:** [Latest verified CI debug APK](https://github.com/Aditya2108cse/AI-Interview-Coach/actions/runs/52847928077). Sign in to GitHub, download the `interview-coach-debug-apk` artifact and extract the ZIP. It expires March 30, 2027. This is a debug APK, not a signed store release; build instructions below remain available after expiration.

The same React frontend is packaged using Capacitor. Use JDK 21, Android Studio
and the required Android SDK/build tools. With the frontend dependencies installed:

```powershell
cd frontend
$env:VITE_NATIVE_API_URL="https://ai-interview-coach-mobile.vercel.app/api"
npm run android:sync
cd android
.\gradlew.bat assembleDebug
```

The debug APK is generated at
`frontend/android/app/build/outputs/apk/debug/app-debug.apk`.
The CI debug APK preconfigures the public demo's HTTPS API:
`https://ai-interview-coach-mobile.vercel.app/api`. On a fresh installation
(Android API 26+), open the app and register a new demo account. Accounts from
the original site or review preview are not copied. Existing users who selected
a different server can use **Change API server → Connect to default server**.
For a custom backend, enter a trusted, reachable HTTPS API address ending in
`/api`. A local laptop's `localhost` is not the phone's backend. Protected
web previews may only be usable from a signed-in browser. The app verifies
server readiness and compatibility before saving a manually entered address.

See [Android setup and signing](docs/local-setup.md#android-build).

## Project structure

```text
AI-Interview-Coach/
├── backend/
│   ├── app/             # Auth, interview, ATS, database and services
│   ├── migrations/      # Versioned, additive Alembic migrations
│   └── tests/           # Python unit and integration tests
├── frontend/
│   ├── src/             # Pages, reusable components and client services
│   ├── public/          # PWA icons and static assets
│   ├── android/         # Native Capacitor Android project
│   └── tests/           # Playwright browser tests
├── docs/               # Setup, architecture, deployment and audit
├── scripts/            # Build, migration and verification utilities
├── .github/workflows/  # CI: backend, PostgreSQL, web and Android
├── docker-compose.yml
└── README.md
```

## Verification and limitations

The latest application review build passed 25 backend tests, 10 Playwright tests,
PostgreSQL migration checks, frontend build/lint (advisory warnings), offline PWA smoke testing and
Android debug build/unit tests. See [test commands](docs/local-setup.md#testing).

- Email recovery requires a verified sender and private API key; recovery keys
  work without email setup when generated beforehand.
- Device transcription requires a one-time optional model download; voice and
  hardware support vary by platform. Physical Android testing is still pending.
- Camera self-view is not remote proctoring or facial/emotion analysis. Coding
  interviews are conversational, not a code execution sandbox.
- Free hosting quotas affect availability. Never commit API keys, database
  credentials, local databases or release signing keys.

## Documentation

- [Local development, Android and testing](docs/local-setup.md)
- [Architecture, API and security](docs/architecture.md)
- [Free-tier preview deployment and release checklist](docs/deployment.md)
- [Implementation audit and historical verification](docs/ui-ai-upgrade-audit.md)

---

**Maintainer:** [Aditya Krishna](https://github.com/Aditya2108cse)

Built for interview preparation, campus placements and continuous learning.
