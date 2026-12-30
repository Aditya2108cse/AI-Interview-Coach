# Local development and Android

Return to the [project README](../README.md).

## Prerequisites

- Python 3.12 with pip
- Node.js 24 with npm
- Git (only required for cloning/pulling updates)
- A modern browser; microphone/camera are optional

The built-in practice engine works without a Gemini key. Dependency installation
requires internet access; the native system speech service may also use a network.

## Obtain the project

```bash
git clone --branch feature/ui-ai-upgrade https://github.com/Aditya2108cse/AI-Interview-Coach.git
cd AI-Interview-Coach
```

Alternatively, extract the project ZIP. A ZIP is a source snapshot, not a Git
checkout; clone the branch if you want to receive changes with `git pull`.

## Local web app

Windows setup is in the [README](../README.md#run-locally-on-windows).
The commands below are for Linux/macOS.

Terminal 1, from the project root:

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -c "from pathlib import Path; import secrets; p=Path('.env'); p.exists() or p.write_text(Path('.env.example').read_text().replace('SECRET_KEY=', 'SECRET_KEY='+secrets.token_urlsafe(48), 1))"
python -m alembic upgrade head
python -m uvicorn app.main:app --reload --port 8000
```

Terminal 2, from the project root:

```bash
cd frontend
ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm ci
npm run dev
```

Visit http://localhost:5173. The Vite development proxy sends `/api` to
http://127.0.0.1:8000; FastAPI provides OpenAPI documentation at
http://127.0.0.1:8000/docs. To stop development servers, press Ctrl+C in both
terminals.

The first launch creates a local SQLite database at `backend/coach.db`. Local
accounts are separate from hosted accounts. Keep `backend/.env` and the database
private. To update an existing installation, back up its database, keep its
existing `DATABASE_URL` and secret, and run Alembic upgrades before launching.
Do not overwrite an existing `.env` or delete a database to resolve setup issues.

### Optional configuration

Edit `backend/.env` (not committed) and restart the backend. The local template
is [backend/.env.example](../backend/.env.example).

| Variable | Purpose |
| --- | --- |
| `SECRET_KEY` | Random 32+ character secret; required. |
| `DATABASE_URL` | SQLite by default; PostgreSQL SQLAlchemy connection URL for hosted use. |
| `APP_ENV` | `development` locally, `production` for HTTPS/PostgreSQL deployments. |
| `GEMINI_API_KEY` | Optional private Gemini key. Leave empty for curated practice. |
| `GEMINI_ENABLED` / `GEMINI_MODEL` | Provider toggle and model identifier. |
| `AI_DAILY_LIMIT` | Shared daily Gemini call limit (default 30). |
| `CORS_ORIGINS` | Exact allowed frontend origins, including `https://localhost` for Android. |
| `RESET_EMAIL_API_KEY` / `RESET_EMAIL_FROM` | Optional Brevo transactional email credentials and verified sender. |
| `RESET_PUBLIC_ORIGIN` | Trusted HTTPS origin for reset links; must also be allowed by CORS. |

Only public frontend settings such as `VITE_API_URL` and `VITE_NATIVE_API_URL` belong in frontend
configuration. API keys, database connections and secrets belong on the backend.

### Password recovery

All password fields start hidden and include a visibility toggle. While signed
in, go to **Settings → Account recovery**, verify your current password and
generate a one-time key. Store it privately; a replacement invalidates the
previous key. Recover using **Forgot password? → Use a saved recovery key**.

Email reset is disabled until a verified sender and API key are configured.
Reset links expire after 30 minutes. A successful reset revokes current
sessions and outstanding recovery credentials; generate a new recovery key
after signing in. A key cannot be retrieved after leaving settings. Without
a saved key or configured email, self-service recovery is unavailable. See
[deployment](deployment.md#optional-email-recovery).

### Voice, video and offline practice

- Test the camera and microphone before the interview. Camera is optional and
  provides a silent, mirrored local preview; pause, end, navigation and hidden
  tabs stop media tracks.
- Choose system speech for browser/Android recognition; it may depend on the
  device provider and network. Choose **Device transcription** for local English
  recognition without sending audio to an API. Text entry is always available.
- The pinned, quantized [Whisper Tiny model](https://huggingface.co/Xenova/whisper-tiny.en)
  (Apache-2.0) is about 42 MB; it downloads only when requested. The WASM runtime
  is served by the app (about 21 MB uncompressed). The model isn't bundled into
  the APK. First initialization needs network and storage.
- Record up to 60 seconds per clip, review/edit the transcript, then submit.
  CPU/memory performance and accuracy depend on the device. Remove the cached
  model via **Settings → Remove downloaded speech model**.
- Expand **Voice settings** in an active interview to select a system voice,
  adjust speed and volume, and preview a question. The app expands common
  English technical acronyms for audio without changing the question.
- Install the production PWA in a compatible browser, or load the public
  question bank once online. Offline bookmarks and reviewed-question IDs stay
  on the device, not the account; private history and uploads require a backend.

### Troubleshooting

| Problem | What to check |
| --- | --- |
| Backend cannot start | Ensure Python 3.12, a valid private `SECRET_KEY`, requirements installed, and `alembic upgrade head` completed. |
| Browser cannot reach API | Check that the backend listens on port 8000 and the frontend on 5173; use the Vite URL. |
| Sign-in fails | Verify the selected server and account; local, preview and production databases are independent. Use recovery if previously configured. |
| Speech recognition network error | Allow microphone permission, try device transcription or type the answer. |
| Voice sounds unnatural | Try an available local voice and lower the speed in Voice settings. |
| Gemini unavailable | Choose predefined mode, or configure a valid backend key and suitable quota. |
| Android cannot connect | Use your trusted reachable HTTPS deployment plus `/api`; a phone cannot use the laptop's `localhost`. Protected previews may require browser sign-in. |

## Android build

Install JDK 21, Android Studio, SDK Platform 37.0, and Build Tools 36.0.0/37.0.0.
Minimum supported Android version is API 26. The app uses native secure
credential storage; do not embed backend credentials into a mobile build.

Windows (PowerShell), from the project root:

```powershell
cd frontend
$env:ONNXRUNTIME_NODE_INSTALL_CUDA="skip"
$env:VITE_NATIVE_API_URL="https://ai-interview-coach-mobile.vercel.app/api"
npm ci
npm run android:sync
cd android
.\gradlew.bat assembleDebug
.\gradlew.bat testDebugUnitTest
```

Linux/macOS:

```bash
cd frontend
ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm ci
VITE_NATIVE_API_URL=https://ai-interview-coach-mobile.vercel.app/api npm run android:debug
cd android
./gradlew testDebugUnitTest
```

APK: `frontend/android/app/build/outputs/apk/debug/app-debug.apk`.

Install the debug APK on a compatible phone. The CI artifact has a preconfigured
public demo API: `https://ai-interview-coach-mobile.vercel.app/api`. Register a
new demo account; hosted and offline environments do not share their data.
If an earlier installation retained a different server, select **Change API
server → Connect to default server**. A debug build from another signing key
may require a fresh installation; back up local study progress before removing
an older app. A configured public HTTPS default
server opens the app directly; otherwise enter the trusted backend URL ending
in `/api`. The setup screen checks database readiness and the current account
recovery endpoint before storing the URL, without sending login credentials. The backend needs to allow the Android
origin `https://localhost`. To configure the default, set public `VITE_NATIVE_API_URL` during
`android:sync`; keep all AI/database credentials server-side.

To switch servers, open **Change API server** on the sign-in screen or in
account settings. This signs out the current session and opens connection setup.
A server may be reachable but use an older API. The older production domain
does not support the latest password recovery endpoint; do not connect the
new app to it for testing updated features.

For a release APK or AAB, use Android Studio's Generate Signed Bundle/APK
workflow with your own private signing keystore. Never commit the keystore
or share signing passwords. Debug builds are not signed releases; verify them
on actual hardware, including camera/microphone permission flows.

## Testing

Backend (in its virtual environment):

```bash
cd backend
python -m pip install -r requirements-dev.txt
python -m pytest -q tests
```

Frontend (from the repository root):

```bash
cd frontend
ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm ci
npm run lint
npm run build
npx playwright install chromium
cd ..
bash scripts/test-e2e.sh
bash scripts/test-pwa.sh
```

The shell scripts require Bash (Linux/macOS or WSL on Windows), Python dev
dependencies and Node installed in the same environment. The E2E server uses
a disposable SQLite database and deterministic AI fixtures; it does not call
paid model APIs. CI also tests real PostgreSQL migrations and Android unit tests.
The actual model/device quality must still be tested with a real microphone and
phone.

Advanced local ASR smoke test: build the frontend and obtain the pinned public
model files (config.json, tokenizer.json, tokenizer_config.json,
generation_config.json, preprocessor_config.json, `onnx/encoder_model_quantized.onnx`,
`onnx/decoder_model_merged_quantized.onnx`, revision
`79fb389fc764e7c395bd330e9531d9d32ada7049`). Create a 16 kHz mono WAV with spoken
test audio, then run from `frontend`:

```bash
COACH_ASR_MODEL_DIR=/path/to/model COACH_ASR_WAV=/path/to/fixture.wav node scripts/test-asr.mjs
```

This test serves authentic model bytes and runs real browser inference without
uploading audio.
