# Deployment, Network Resilience & Backup Guide

JalRakshak supports two deployment modes: an **offline-capable Expo LAN mode** for booth demonstrations and an **online production split** (**Vercel** static frontend + **Render** Dockerized FastAPI backend & managed PostgreSQL).

---

## 1. Environment Variables (`.env.example`)

All required and optional variable names are documented in `.env.example` **by name only** (never commit real secrets):

| Variable                                      | Target          | Purpose                                                                                                                                                                                        |
| :-------------------------------------------- | :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SECRET_KEY` (alias `SESSION_SECRET`)         | Render Backend  | Cryptographically random session-signing secret (`generateValue: true` in `render.yaml`).                                                                                                      |
| `DATABASE_URL`                                | Render Backend  | SQLite (`sqlite:///./jalrakshak.db`) locally or managed PostgreSQL (`postgres://...` / `postgresql://...`) on Render.                                                                          |
| `CORS_ORIGINS` (alias `BACKEND_CORS_ORIGINS`) | Render Backend  | Comma-separated allowed frontend origins (for example your exact `https://...vercel.app` URL).                                                                                                 |
| `SITE_URL`                                    | Render + Vercel | Canonical public `https://` site URL used in canonical links, Open Graph tags, and sitemap generation.                                                                                         |
| `CONTACT_EMAIL`                               | Render Backend  | Optional polite-pool `mailto:` contact appended to scholarly collector `User-Agent` headers.                                                                                                   |
| `OPENALEX_API_KEY`                            | Render Backend  | Optional free OpenAlex API key passed strictly on `api.openalex.org` requests.                                                                                                                 |
| `ADMIN_EMAIL` & `ADMIN_INITIAL_PASSWORD`      | Render Backend  | Initial administrator bootstrap credentials (`>= 12` chars; seeded only if unset/absent).                                                                                                      |
| `COOKIE_SAMESITE`                             | Render Backend  | Session cookie policy (`lax` locally/same-domain; `none` when frontend on `*.vercel.app` and backend on `*.onrender.com` use separate domains over HTTPS).                                     |
| `VITE_API_BASE_URL`                           | Vercel Frontend | Public HTTPS origin of the Render backend (e.g. `https://jalrakshak-api.onrender.com`).                                                                                                        |
| `VITE_WS_BASE_URL`                            | Vercel Frontend | Optional explicit `wss://` origin; omitted cleanly because `getLiveWsUrl()` derives `wss://` automatically from `https://` `VITE_API_BASE_URL` and upgrades `ws://` -> `wss://` in production. |

---

## 2. Backend Deployment on Render (Docker + Managed PostgreSQL)

The repository root includes [`render.yaml`](../render.yaml) and [`backend/Dockerfile`](../backend/Dockerfile):

1. **Create Blueprint or Web Service on Render** pointing to this repository (`render.yaml` auto-configures the `jalrakshak-api` Docker Web Service and `jalrakshak-db` managed PostgreSQL database).
2. **Dockerfile & Runtime**:
   - Base image: pinned `python:3.11.11-slim-bookworm` + pinned `uv:0.5.14`, running strictly as non-root `appuser` (UID `10001`).
   - Production start command:
     ```bash
     alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'
     ```
   - Health check path: **`/api/health`** (`healthCheckPath: /api/health` in `render.yaml` and `HEALTHCHECK` in `backend/Dockerfile`).
3. **Set Required Secrets in Render Dashboard** (only set values in Render, never in Git):
   - `CORS_ORIGINS`: exact Vercel frontend origin (for example `https://jalrakshak.vercel.app`, no trailing slash).
   - `SITE_URL`: exact frontend origin.
   - `ADMIN_EMAIL` & `ADMIN_INITIAL_PASSWORD`: strong initial admin credentials.
   - Optional: `CONTACT_EMAIL`, `OPENALEX_API_KEY`.
   - `SECRET_KEY` and `DATABASE_URL` are wired automatically by `render.yaml`.
4. **Verify after deploy**: Open `https://<your-render-service>.onrender.com/api/health` and confirm `"status": "ok"` and `"expo_mode": false`.

_(Honest note: `docker` CLI is not installed in the build environment here, so `backend/Dockerfile` has not been container-built locally; Python app tests, Alembic migrations, and Bandit security checks ran cleanly via `uv`.)_

---

## 3. Frontend Deployment on Vercel

The repository root includes [`vercel.json`](../vercel.json):

1. **Import the GitHub repository in Vercel** (leave Root Directory as `.` — repo root).
2. **Confirm Build & Output Settings** (pre-configured in `vercel.json`):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build` (`tsc -b && vite build`)
   - **Output Directory**: `dist`
   - _(Note: `npm run build:ssg` uses headless Playwright Chromium to prerender HTML snapshots; use `npm run build` on standard Vercel containers where OS browser shared libraries are unavailable, or run `npm run build:ssg` inside CI before pushing `dist/`.)_
3. **Configure Vercel Environment Variables** before triggering the build (`VITE_*` variables are compiled into the static bundle at build time):
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com` (no trailing slash)
   - `SITE_URL` = `https://<your-vercel-site>.vercel.app`
   - _(Optional)_ `VITE_WS_BASE_URL` = `wss://<your-render-service>.onrender.com` (derived automatically as `wss://` if omitted).
4. **Verify Security Headers & WebSockets**:
   - `vercel.json` configures SPA rewrites (`/(.*) -> /index.html`) plus `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.
   - Open the deployed Dashboard (`/dashboard`) and confirm WebSocket connections in browser DevTools Network tab use `wss://` (never `ws://`).

---

## 4. Expo Offline LAN Mode (Default for Tech Expo)

1. **Local network**: Connect the laptop and ESP32 to a dedicated phone hotspot or portable Wi-Fi router (no public internet required).
2. **Backend startup** (`backend/`):
   ```powershell
   uv sync
   uv run alembic upgrade head
   uv run python -m app.cli create-user --email admin@jalrakshak.local --password "<16+ char passphrase>" --role admin
   uv run python -m app.cli create-device --id JR-01 --name "Expo Benchtop Rig" --location "Vadodara Booth" --demo
   uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```
3. **Frontend startup**:
   - Build static bundle (`npm run build`) and serve via `npx vite preview --host 0.0.0.0 --port 5173` (or `npm run dev -- --host 0.0.0.0`).
   - Point `firmware/include/secrets.h` (`JR_INGEST_URL`) to the laptop's hotspot IP (`http://<laptop-ip>:8000/api/ingest`) and the one-time `JR_DEVICE_API_KEY`.
4. **Scoped HTTP LAN Risk**: `EXPO_MODE=true` permits HTTP + `SameSite=Lax` cookies strictly on the private LAN. **Never deploy `EXPO_MODE=true` on the public internet.**

---

## 5. Network Failure Behavior (Graceful Degradation)

| Failure Scenario            | What Continues Working                                                                                    | What Degrades & How It Appears                                                                                                                      |
| :-------------------------- | :-------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Internet outage at Expo** | ESP32 local safety rules, LED/buzzer, LAN ingest, Live Dashboard, Simulator, Replay                       | External open-data collectors serve last cached snapshot marked `STALE`.                                                                            |
| **Wi-Fi / Hotspot drop**    | ESP32 keeps sampling, enforces safety lock, drives LEDs/buzzer, queues up to 60 frames in RAM ring buffer | Dashboard marks data `STALE` after 15 s and raises `DEVICE_OFFLINE` after `device_offline_seconds`; queued frames flush automatically on reconnect. |
| **Backend server down**     | Interactive Simulator and client-side Replay mode remain fully usable                                     | Alerts triage transitions and `LIVE` ingest pause with a plain-English offline notice.                                                              |

---

## 6. Backup & Recovery (Tested)

- **Hot backup** (safe while FastAPI is running locally with SQLite):
  ```powershell
  cd backend
  uv run python -m app.cli backup-db --db jalrakshak.db --out backups
  ```
- **Restore**:
  ```powershell
  cd backend
  uv run python -m app.cli restore-db --backup backups/jalrakshak-YYYYMMDDTHHMMSSZ.db --db jalrakshak.db
  ```
- **Verification**: Automated round-trip backup + restore + row-count verification passes in `backend/tests/test_api_and_security.py::test_sqlite_backup_and_restore`. On Render managed PostgreSQL, enable automated daily snapshots in the Render PostgreSQL dashboard.
