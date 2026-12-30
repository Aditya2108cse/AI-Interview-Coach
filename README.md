# InterviewCoach — AI Interview Coach

A full-stack AI interview preparation platform built on the existing
React/Vite and Python/FastAPI application, with responsive web and Capacitor
Android clients. Practice role-specific interviews, voice or text answers,
adaptive follow-ups, PDF/DOCX resume analysis, reports and learning recommendations.

## Quick start (local web)

**Requirements:** Python 3.12, Node 24, a Gemini API key.

```bash
git clone https://github.com/Aditya2108cse/AI-Interview-Coach.git
cd AI-Interview-Coach
git switch feature/professional-interview-platform
cd backend
python -m venv .venv
# Linux/macOS: source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Put the generated value in `SECRET_KEY` inside backend/.env. Set your
`GEMINI_API_KEY` and (if necessary) `GEMINI_MODEL`. Keep this file private.

```bash
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

In a second terminal:

```bash
cd AI-Interview-Coach/frontend
npm ci
npm run dev
```

Open http://localhost:5173. Sign up; choose a role, mode and duration; optionally
select a resume; consent to AI processing; practice. Voice support depends on
your browser/device's speech service. Text entry is always available. If the
AI key is unset or the provider fails, the application shows an explicit error
rather than fabricated questions, analyses or scores.

## Android

Use JDK 21, Android SDK Platform 37.0, Build Tools 36.0.0 and 37.0.0 and Android Studio.
From the frontend directory:

```bash
npm ci
npm run android:debug
```

The debug APK is `android/app/build/outputs/apk/debug/app-debug.apk`.
Install it on a compatible Android device (min API 26). On first launch enter
your trusted deployed HTTPS API URL, such as https://your-domain.example/api.
Alternatively set `VITE_API_URL` at build time. This address is not a secret;
never embed the Gemini key or signing credentials in the APK.

The backend must be reachable from the phone and allow the app origin
`https://localhost`. Native speech recognition requires permission and an
available device speech service. The app stores refresh tokens using the
secure storage plugin, not web localStorage. To produce a signed release, use
Android Studio's Generate Signed Bundle/APK workflow and your own private
keystore. Never commit the keystore or passwords.

## Production deployment

Use Docker Compose with PostgreSQL. Create a root .env with
`POSTGRES_PASSWORD`, `DATABASE_URL=postgresql+psycopg://coach:YOUR_URL_ENCODED_PASSWORD@database:5432/coach`,
`SECRET_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL` and
`CORS_ORIGINS=https://your-domain.example,https://localhost`.

```bash
docker compose up --build -d
```

The web service listens on loopback port 8080. Put a TLS reverse proxy in front
of it at your domain; preserve the host and HTTPS forwarding headers. Set
production secrets via your hosting secret manager, not the repository.
Back up PostgreSQL before migration. The nginx service routes /api to FastAPI.

## Tests

```bash
cd backend
pip install -r requirements-dev.txt
pytest -q tests
cd ../frontend
npm ci
npm run build
npm run lint
npx playwright install chromium
cd ..
bash scripts/test-e2e.sh
```

Tests use a disposable database and a deterministic AI fixture exclusively
in the test server. They do not call paid AI APIs. Real model quality, quotas,
device speech recognition, production TLS and release signing require explicit
deployment/device verification.

## Architecture & data

See [architecture](docs/architecture.md). Main endpoints:

| Method | Route | Purpose |
|---|---|---|
| POST | /auth/register, /auth/login | Account creation and authentication |
| POST | /auth/refresh, /auth/logout | Rotate/revoke refresh tokens |
| GET | /auth/me | Current user |
| POST | /interview/sessions | Start AI interview |
| GET | /interview/sessions | Owned session history |
| GET | /interview/sessions/{id} | Session and authorized report |
| POST | /interview/sessions/{id}/answers | Evaluate answer/generate follow-up |
| POST | /interview/sessions/{id}/pause, /resume, /end | Session state controls |
| GET | /interview/dashboard | Owned session metrics |
| GET, POST | /resume/, /resume/upload | Resume list and upload |
| POST | /resume/{id}/analyze | AI resume and job match |
| DELETE | /resume/{id}, /auth/practice-data | Delete resume or new practice data |

No legacy user data is dropped by the upgrade. Existing question/answer/resume
ownership is unreliable because of the original guest functionality; legacy data
is retained but quarantined pending manual ownership verification. Rotate the old
secret. Do not merge until deployment and security review are complete.

### Upgrading an existing installation

Stop the old application and make a verified backup of its database. Set
`DATABASE_URL` to the same original database (for example,
`sqlite:///./sql_app.db` if that was your previous local database) before
running `alembic upgrade head`. Do not point to a new database if you intend
to keep existing accounts. New practice records use the isolated tables.

## Render preview (single service + PostgreSQL)

The repository also includes a Render blueprint, `render.yaml`, and
`Dockerfile.render`. This deployment serves the React client and FastAPI
under the **same HTTPS origin**, routing the API under `/api/`; there is no
cross-site browser refresh cookie dependency. The Android client can use
that same public origin with `/api` appended.

1. In Render, create a Blueprint using this repository and the
   `feature/professional-interview-platform` branch. If the repository
   isn't available, update the installed Render GitHub app's repository access.
2. Review the plan before approving. The blueprint creates a **free preview**
   web service and a dedicated free PostgreSQL database in Singapore. Render's
   free database expires after 30 days and does not include managed backups.
   Do not store real candidate data in this short-lived preview; use a durable
   database and a backup policy for production. Free web services can sleep.
3. Enter your Gemini API key as the requested private environment variable
   `GEMINI_API_KEY` directly in Render. The JWT secret is generated by Render
   and the PostgreSQL URL is connected automatically. Never commit either.
4. When the service is live, open its HTTPS URL. Check `/api/healthz` for
   database readiness. `RENDER_EXTERNAL_URL` is automatically allowed for
   browser authentication; the compiled Android app uses `https://localhost`.
5. In the APK, enter the exact trusted service URL plus `/api`. It is also
   possible to rebuild with `VITE_API_URL=https://YOUR_SERVICE.onrender.com/api`
   so this value is prefilled. The public URL is not an API key.

Render uses the same schema migration and models as local development.
For this preview the app intentionally runs one Uvicorn worker because its
in-process limiter does not coordinate across multiple processes. Production
requires a shared limiter, verified backups, a persistent paid database or
another durable managed database, and live model/device testing. The Docker
Compose deployment remains available for self-hosting.
