# Deployment and release guide

Return to the [README](../README.md).

## Current hosted environments

The latest application was verified in a separate Vercel Hobby preview using a
Neon Free development database. Keep the development branch
`feature/ui-ai-upgrade` isolated from production, which is on
`feature/professional-interview-platform`. GitHub `main` remains unchanged.

| Environment | Purpose |
| --- | --- |
| [Public mobile demo](https://ai-interview-coach-mobile.vercel.app) | Separate, publicly reachable demo with a fresh database; predefined practice. |
| [Review preview](https://ai-interview-coach-preview-mu1k0rw2o-aditya2108cses-projects.vercel.app) | Protected review of the updated app; separate preview accounts and data. |
| `ai-interview-coach-preview.vercel.app` | Existing production deployment; unchanged. |

Do not expose a deployment-protection bypass, publish credentials or assume
accounts on one environment exist on another. Avoid storing sensitive candidate
data in demonstrations.

## Vercel + Neon (free-tier preview)

Use a personal Hobby project and Free Neon PostgreSQL resources, subject to
current provider eligibility and quotas. Check provider terms before deploying.
No paid service or billing upgrade is necessary for predefined practice.

1. Connect the GitHub repository to your Vercel project (root, FastAPI framework,
   Node 24, Python 3.12). Enable Vercel system environment variables.
2. Use a dedicated Neon test database called `coach_preview` with a scoped
   runtime database role and a separate migration owner. Both DSN paths must
   end in `/coach_preview`; the build rejects other preview database names.
   Use a pooled runtime URL and a direct migration URL, including TLS.
3. Set these **preview-only** Vercel environment variables:

   | Variable | Value / purpose |
   | --- | --- |
   | `APP_ENV` | `production` |
   | `DATABASE_URL` | Preview pooled PostgreSQL URL |
   | `MIGRATION_DATABASE_URL` | Preview direct URL, same database |
   | `SECRET_KEY` | Private random 32+ character secret |
   | `GEMINI_ENABLED` | `false` for no-key mode |
   | `GEMINI_API_KEY` | Optional private key, with billing disabled |
   | `GEMINI_MODEL` | A currently available model with suitable quota |
   | `AI_DAILY_LIMIT` | Default 30; limit to provider allowance |
   | `CORS_ORIGINS` | `https://localhost` plus exact custom HTTPS origins |

   Generate a secret locally using `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
   Enter secrets only in the hosting environment settings; never in Git or the
   APK. Vercel deployment and branch hostnames are automatically allowlisted
   from the platform's system environment.
4. Deploy the reviewed development commit as a **preview** (not production).
   [Build script](../scripts/vercel_build.py) builds React with relative `/api`,
   copies public assets, and applies versioned Alembic migrations. It fails
   rather than migrating an incorrectly named preview database.
5. Verify `/api/healthz`, registration/login, private-data isolation, interview
   and reports, resume upload, password recovery and voice controls. The latest
   preview database uses revision `0004_password_recovery`. Production has not
   been migrated. Resume uploads are limited to 4 MiB.
6. For mobile testing, use a compatible, publicly reachable trusted HTTPS API
   with `/api` appended. Use `VITE_NATIVE_API_URL` at Android build time to preconfigure it. A protected Vercel preview may require browser login;
   do not disable protection to work around the native client's limitations.

The architecture uses REST and device speech rather than long-lived
WebSocket/audio streaming. Free-tier limitations, uptime and AI quotas may
change. Do not enable paid usage without approval.

## Separate public mobile demo (free tier)

The official Android debug artifact defaults to
`https://ai-interview-coach-mobile.vercel.app/api`. This is a new Vercel Hobby
project with its own Neon Free PostgreSQL project, not a protection bypass.
Use the stable production domain **of the mobile demo only**. The review
preview and original production project retain their existing configuration.

- Neon: a fresh database named `coach_mobile`, with a dedicated migration owner
  and limited runtime role. No records, accounts, or credentials are copied from
  the earlier deployment. Grant the runtime role only DML on application
  tables (`users`, `coach_refresh_tokens`, `coach_resumes`, `coach_sessions`,
  `coach_turns`, `coach_rate_limits`) and usage of their ID sequences.
  Review grants after introducing new application tables.
- Vercel: set the seven production-only variables
  `APP_ENV=production`, `COACH_DEPLOYMENT_PROFILE=mobile-demo`,
  `GEMINI_ENABLED=false`, `CORS_ORIGINS=https://localhost,https://ai-interview-coach-mobile.vercel.app`,
  and distinct private `DATABASE_URL` (pooled runtime), `MIGRATION_DATABASE_URL`
  (direct owner), and `SECRET_KEY`. All secrets stay server-side. Do not copy
  the original project's environment variables.
- Deploy a reviewed feature-branch commit to this project's production target.
  The build verifies the profile, database names and compute identity before
  running migrations. Do not link this project to automatic main-branch deployment.
- The free no-key engine works without Gemini credentials. Password recovery
  uses saved one-time keys; email delivery requires separate sender configuration.
- The Android CI job sets only the public URL. Users may select another trusted
  compatible server manually. Free services can sleep or throttle at their
  provider limits; retry on cold starts. Keep the demo for non-commercial
  practice, and avoid uploading sensitive personal documents to it.

## Optional email recovery

Recovery keys generated while authenticated work without any email provider.
For email-based recovery, use a verified sender and a free transactional-email
account at [Brevo](https://www.brevo.com/). Verify eligibility and quotas before
enabling it.

Set backend-only environment variables:
- `RESET_EMAIL_API_KEY` — private transactional email API key.
- `RESET_EMAIL_FROM` — verified sender address.
- `RESET_PUBLIC_ORIGIN` — trusted HTTPS frontend origin in `CORS_ORIGINS`.
  On Vercel, leave empty to use the platform's `VERCEL_URL`.

Redeploy the intended environment, then test delivery and expiry using a
throwaway account. The API returns a generic response and creates a one-time
30-minute link; it does not reveal whether the account exists. No actual email
sender is configured automatically. Without those settings, the UI reports
email recovery as unavailable.

## Docker Compose / self-hosting

The existing [Compose configuration](../docker-compose.yml) includes
PostgreSQL, FastAPI and nginx. It currently requires a non-empty Gemini API
key; use the local no-key setup or Vercel no-key profile if you don't have one.

Create a private root `.env` with `POSTGRES_PASSWORD`, `DATABASE_URL`
(`postgresql+psycopg://coach:URL_ENCODED_PASSWORD@database:5432/coach`),
`SECRET_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, and
`CORS_ORIGINS=https://YOUR_DOMAIN,https://localhost`. Use real, random secrets;
the placeholders above are not credentials.

```bash
docker compose up --build -d
```

nginx maps `/api` to FastAPI. Expose loopback port 8080 through an HTTPS
reverse proxy, preserving host and forwarding headers. Back up PostgreSQL
before upgrades and configure operational monitoring.

## Render alternative

[`render.yaml`](../render.yaml) and [`Dockerfile.render`](../Dockerfile.render)
describe a single same-origin React/FastAPI service with a PostgreSQL database.
The checked-in blueprint points to the older production branch: review and
select the intended feature commit before using it. Verify the free database's
retention, resource limits and backup availability; ephemeral free databases
are unsuitable for real candidate records.

Review the free resource plan before creating services. Set any optional
provider credentials privately. Check `/api/healthz` and test a separate demo
account. Do not create a second hosting service if the existing Vercel/Neon
deployment already meets your needs.

## Release checklist

- [ ] Review the feature branch diff and all automated checks.
- [ ] Test preview with disposable accounts; test real Android hardware.
- [ ] If enabling email, verify delivery and reset-link expiry.
- [ ] Back up production and verify restore.
- [ ] Review legacy data ownership before importing any historic practice rows.
- [ ] Stage and verify the additive database migration.
- [ ] Obtain explicit approval before changing production or merging to main.
- [ ] Sign the release APK/AAB with a privately held release keystore.

Use Git commits to roll back code only after considering compatibility with
the latest migration. Older builds do not check the new access-token version;
do not use them for authenticated access after upgrading. Do not downgrade or
delete database tables without an approved backup and recovery plan.
