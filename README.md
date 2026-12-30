# InterviewCoach — AI Interview Coach

A full-stack AI interview preparation platform built on the existing
React/Vite and Python/FastAPI application, with responsive web and Capacitor
Android clients. Practice role-specific interviews, voice or text answers,
adaptive follow-ups, PDF/DOCX resume analysis, reports and learning recommendations.

## Quick start (local web)

**Requirements:** Python 3.12 and Node 24. A Gemini API key is optional on the dual-engine feature branch.

```bash
git clone https://github.com/Aditya2108cse/AI-Interview-Coach.git
cd AI-Interview-Coach
git switch feature/ui-ai-upgrade
cd backend
python -m venv .venv
# Linux/macOS: source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Put the generated value in `SECRET_KEY` inside backend/.env. Optionally set your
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
PostgreSQL deployments share atomic request limits across workers. Production
requires verified backups and live model/device testing. The Docker
Compose deployment remains available for self-hosting.

## Vercel Hobby + Neon Free (personal portfolio deployment)

This is the recommended no-cost hosted option for personal, noncommercial
practice and portfolio demos. Stay on Vercel **Hobby**, Neon **Free**, and a
Gemini API project with billing disabled. Free quotas can pause the service;
this configuration does not promise unlimited uptime or enterprise SLAs.

1. Create a fresh **Free** Neon PostgreSQL project (Singapore when available).
   Copy its pooled connection URL (including `sslmode=require`) and, optionally,
   the direct connection URL for migrations. Do not use production or legacy
   databases until you have reviewed and backed them up.
2. In Vercel, import this GitHub repo into a personal Hobby project. Use the
   repository root, FastAPI framework preset, Node.js 24 and Python 3.12.
   Select `feature/professional-interview-platform` as its deployment/production
   branch for the isolated preview; leave GitHub `main` untouched.
3. In Vercel's project Environment Variables, set these for the target deployment:

   | Variable | Configuration |
   |---|---|
   | `APP_ENV` | `production` |
   | `DATABASE_URL` | Neon pooled PostgreSQL URL |
   | `MIGRATION_DATABASE_URL` | Optional Neon direct URL (same database) |
   | `SECRET_KEY` | Random 32+ character secret, e.g. `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
   | `GEMINI_API_KEY` | Your private key from a billing-disabled Gemini API project |
   | `GEMINI_MODEL` | A currently supported Gemini model with free API quota |
   | `AI_DAILY_LIMIT` | Shared global AI-call limit, default 30/day; lower to your provider allowance |
   | `CORS_ORIGINS` | `https://localhost` (add exact origins for any custom domains) |

   Never place secrets in repository files or `VITE_*` variables. Vercel injects
   its project, deployment and branch hostnames automatically; the app allows
   those exact HTTPS origins. The Android app uses `https://localhost`.
   Enable Vercel's system environment variables in Project Settings.
4. Deploy. The FastAPI build script runs `npm ci`, builds React with relative
   `/api`, and runs Alembic upgrades with a PostgreSQL advisory lock. If database
   setup fails, the build fails rather than serving an empty database.
5. Verify `https://YOUR_PROJECT.vercel.app/api/healthz`, register and sign in,
   then test a real interview and report. Resume uploads are limited to 4 MiB
   to fit Vercel's request-body limit. Free-tier Gemini can process submitted
   data under its applicable terms; obtain consent and avoid sensitive resumes
   or personal information when testing. If AI is unavailable or quota is
   reached, the application returns an explicit error and never invents scores.
6. Enter `https://YOUR_PROJECT.vercel.app/api` in the Android APK's server
   settings. A debug APK can be rebuilt with the URL prefilled, but release
   signing still requires your own signing credentials.

The single FastAPI deployment and CDN-served React assets share an HTTPS origin.
The Neon pooler handles connections; PostgreSQL stores users and sessions and
enforces shared request quotas. Vercel Hobby does not provide a long-lived
WebSocket server: device-native and browser speech APIs with HTTP requests
provide voice interaction without persistent streaming connections. Free plan
limits and provider quotas are subject to change. No credit card or paid
add-on should be enabled for this deployment.

### Dual-engine preview (feature/ui-ai-upgrade)

Smart predefined practice is the default: no Gemini key or model download needed. Select subjects, use an optional resume and job description, and choose practice or simulation. Curated feedback is a **concept-coverage estimate**, not a correctness or hiring prediction. Gemini remains opt-in; automatic fallback saves an AI question's answer without a score if no curated rubric exists. The curated question bank is English only.

Open `/placement` for five curated study tracks and `/offline` for 119 questions spanning 30 subjects. Filter by subject, difficulty or review status; reveal reference answers, bookmark flashcards and mark questions reviewed. Marks and bookmarks are stored only on the current device and are not account-specific. Use profile settings to clear them. The dashboard and report separate curated and Gemini scores; mixed-method sessions have no combined score. In a production build, install the PWA from a compatible browser or visit it online once to cache the public app assets. Account features still require the backend. Offline answers are not synced or saved.

For dev and preview migration setup, test commands, limitations and rollback, see [UI and dual-engine audit](docs/ui-ai-upgrade-audit.md). Do not deploy this feature branch to production until reviewed.


### Camera and speech (free, no additional AI API)

1. In the setup wizard, select practice or simulation. On the review step, test the microphone level and camera before starting the timer.
2. In the interview room, choose **System speech** (browser/Android provider) or **Device transcription** (English, local Whisper Tiny). System speech may use a provider's network; browser network errors have a direct fallback button. Device transcription does not upload audio.
3. Choose **Prepare device transcription** on Wi-Fi before recording. The pinned public quantized model from [Xenova/whisper-tiny.en](https://huggingface.co/Xenova/whisper-tiny.en) (Apache-2.0) is about 42 MB and is downloaded only on request. The ONNX WebAssembly runtime is served from this app (approximately 21 MB uncompressed, bundled in Android); the public PWA does not precache it. Where supported, cached weights/runtime can be reused. The model is not bundled into the APK.
4. Tap **Speak answer**, record up to 60 seconds per clip, then stop and review/edit the transcript before submitting. Local mode runs in a Web Worker, using CPU/WASM rather than requiring a GPU. On a low-memory or unsupported device, use system speech or text. No raw audio or video is persisted. Browser speech outside local mode may send audio to the device provider.
5. **Turn camera on** displays a mirrored local, silent live preview. Pause/end, navigation and hidden tabs stop media tracks. This is realistic practice, not remote proctoring or facial/behavioral assessment. Camera is optional.
6. To reclaim speech model storage, use Settings → **Remove downloaded speech model**. No database migration was required.

For fresh frontend installs on Linux, use `ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm ci` (PowerShell: `$env:ONNXRUNTIME_NODE_INSTALL_CUDA="skip"; npm ci`). Browser inference uses WASM; the Node CUDA backend is unnecessary. The standard CI and Vercel build already set this flag.

Browser/media regression tests: `bash scripts/test-e2e.sh`. Optional real-model smoke test: build the frontend, obtain the pinned public model files (config.json, tokenizer.json, tokenizer_config.json, generation_config.json, preprocessor_config.json, onnx/encoder_model_quantized.onnx and onnx/decoder_model_merged_quantized.onnx, revision `79fb389fc764e7c395bd330e9531d9d32ada7049`), generate a 16 kHz mono spoken WAV containing "microphone test", then run `COACH_ASR_MODEL_DIR=/path/to/model COACH_ASR_WAV=/path/to/fixture.wav node scripts/test-asr.mjs` in frontend. This test serves authentic model bytes through the browser and runs real inference without audio upload.

### Password recovery and read-aloud controls

- All password fields support an accessible Show/Hide control; values remain hidden initially.
- Under **Settings → Account recovery**, verify your current password to generate a one-time recovery key. Save the key privately (ideally in a password manager). A new key replaces the old one. To recover, choose **Forgot password? → Use a saved recovery key**. A successful reset invalidates existing sessions and all outstanding recovery credentials; create a new key after signing in. Keys cannot be retrieved after leaving settings.
- Optional email recovery uses the Brevo transactional email HTTPS API. No email account is automatically provisioned. On a free-plan account, verify your sender and set backend-only `RESET_EMAIL_API_KEY` and `RESET_EMAIL_FROM` in your deployment's environment settings. Set `RESET_PUBLIC_ORIGIN` to a trusted HTTPS frontend origin present in `CORS_ORIGINS`, or leave it empty on Vercel to use that deployment's `VERCEL_URL`. Redeploy and test delivery with a test account; do not enable paid usage. The endpoint returns a generic response, and the link expires after 30 minutes. Without these settings, the UI accurately indicates email recovery is unavailable. If you have no saved recovery key and email recovery is not configured, self-service recovery is unavailable.
- The additive migration `0004_password_recovery` preserves existing accounts and tokens. Older deployments must not be used for authenticated access after upgrading: they do not check access-token versions, and their previously issued access tokens can remain valid until their short expiry.
- In an active interview, expand **Voice settings** to select an available system voice, adjust speech speed and volume, and preview the current question. Common technical terms are expanded for English speech only; the displayed text is unchanged. Settings are saved on the device. Voice availability, network requirements and sound quality depend on the browser or Android TTS engine; no paid TTS service is required.
