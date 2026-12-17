# Deployment, Network Resilience & Backup Guide

## 1. Expo Offline LAN Mode (Default for Tech Expo)

1. **Local network**: Connect the laptop and ESP32 to a dedicated phone hotspot or portable Wi-Fi router (no public internet required).
2. **Backend startup** (`backend/`):
   ```powershell
   uv sync
   uv run alembic upgrade head
   uv run python -m app.cli create-user --email op@local.expo --password "<16+ char passphrase>" --role admin
   uv run python -m app.cli create-device --id JR-01 --name "Expo Benchtop Rig" --location "Vadodara Booth" --demo
   uv run uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```
3. **Frontend startup**:
   - Build static bundle (`npm run build`) and serve via `npx vite preview --host 0.0.0.0 --port 5173` (or `npm run dev -- --host 0.0.0.0`).
   - Point `firmware/include/secrets.h` (`JR_INGEST_URL`) to the laptop's hotspot IP (`http://<laptop-ip>:8000/api/ingest`) and the one-time `JR_DEVICE_API_KEY`.
4. **Scoped HTTP LAN Risk**: Because TLS certificate provisioning on an offline hotspot LAN ESP32 is impractical at an expo table, `EXPO_MODE=true` permits HTTP + `SameSite=Lax` cookies strictly on the private LAN. **Never deploy `EXPO_MODE=true` on the public internet.**

---

## 2. Online Production Mode

- Serve the prerendered static `dist/` bundle behind HTTPS with strict CSP, HSTS, and `SITE_URL` set to the canonical `https://` origin.
- Run FastAPI inside a non-root container (`ENV=production`, `EXPO_MODE=false`) backed by PostgreSQL or a regularly snapshotted SQLite volume, behind TLS termination.
- Store `SESSION_SECRET`, `ADMIN_INITIAL_PASSWORD`, and open-data API keys strictly in runtime environment secrets—never committed to Git.

---

## 3. Network Failure Behavior (Graceful Degradation)

| Failure Scenario            | What Continues Working                                                                                    | What Degrades & How It Appears                                                                                                                      |
| :-------------------------- | :-------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Internet outage at Expo** | ESP32 local safety rules, LED/buzzer, LAN ingest, Live Dashboard, Simulator, Replay                       | External open-data collectors serve last cached snapshot marked `STALE`.                                                                            |
| **Wi-Fi / Hotspot drop**    | ESP32 keeps sampling, enforces safety lock, drives LEDs/buzzer, queues up to 60 frames in RAM ring buffer | Dashboard marks data `STALE` after 15 s and raises `DEVICE_OFFLINE` after `device_offline_seconds`; queued frames flush automatically on reconnect. |
| **Backend server down**     | Interactive Simulator and client-side Replay mode remain fully usable                                     | Alerts triage transitions and `LIVE` ingest pause with a plain-English offline notice.                                                              |

---

## 4. Backup & Recovery (Tested)

- **Hot backup** (safe while FastAPI is running, uses SQLite's online backup API):
  ```powershell
  cd backend
  uv run python -m app.cli backup-db --db jalrakshak.db --out backups
  ```
- **Restore**:
  ```powershell
  cd backend
  uv run python -m app.cli restore-db --backup backups/jalrakshak-YYYYMMDDTHHMMSSZ.db --db jalrakshak.db
  ```
- **Verification**: Automated round-trip backup + restore + row-count verification passes in `backend/tests/test_api_and_security.py::test_sqlite_backup_and_restore`.
