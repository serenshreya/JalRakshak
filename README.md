# JalRakshak — Intelligent Self-Diagnosing Stormwater Drainage System

> **Tagline:** _Detect before disaster._  
> **Platform:** Hosted under **Aarogya Niriksha** (centralized in `brand.config.json` & `src/config/brand.ts`).  
> **Context:** Tech Expo project — _Young Innovators for Viksit Bharat_ (primary) & _Green Tech & Sustainable Futures_ (Vadodara, Gujarat).

JalRakshak separates **heavy rainfall in a clear drain** from **surface grate/inlet blockage** and **underground pipe obstruction / backwater** by pairing multi-point water-level sensing with an **Active Hydraulic Diagnostic Mechanism (AHDM)**—a servo-actuated ~100 ml fluid test pulse guarded by local overflow-clearance safety rules on the ESP32.

---

## Honest Project Status (What Is Real vs. Simulated)

| Layer                             | Current Status                                                                                                                                                       |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Web Platform & Simulator**      | Working Vite + React + TypeScript app, 6-scenario hydraulic simulator, static SEO prerendering (`15` routes), responsive `360–1440 px` light/dark UI.                |
| **Backend & Security**            | Working FastAPI + SQLAlchemy + Alembic API, Argon2id RBAC, `HttpOnly` sessions, hashed device API keys, replay rejection, WebSockets, SQLite hot-backup/restore.     |
| **Open-Data Context**             | Working legal collector with SSRF domain allow-list, TTL cache, and provenance log (`docs/LEGAL_DATA_LOG.md`).                                                       |
| **ESP32 Firmware**                | Written in `firmware/src/main.cpp` (sequential HC-SR04 median filter, local safety gate, 60-frame offline ring buffer); **not compiled locally** (`pio` CLI absent). |
| **Benchtop Accuracy (`E01–E08`)** | **Not yet measured** — thresholds are `UNCALIBRATED_DEFAULT` until ≥ 40 physical runs are recorded.                                                                  |

---

## Quick Start

### Frontend (Vite + React + TypeScript)

```bash
npm install
npm run dev          # http://localhost:5173
npm run build:ssg    # Production build + static SEO prerendering + sitemap.xml
npm test             # Vitest unit & component tests
npx playwright test  # Multi-viewport E2E + axe-core accessibility audits
```

### Backend (FastAPI + `uv`)

```bash
cd backend
uv sync --extra dev
uv run alembic upgrade head
uv run uvicorn app.main:app --reload --port 8000
uv run pytest -v
```

---

## Key Documentation (`/docs`)

- [PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md) · [ARCHITECTURE.md](docs/ARCHITECTURE.md) · [TECH_STACK.md](docs/TECH_STACK.md)
- [HARDWARE_BUILD_GUIDE.md](docs/HARDWARE_BUILD_GUIDE.md) · [EXPERIMENT_PROTOCOL.md](docs/EXPERIMENT_PROTOCOL.md) · [DEPLOYMENT.md](docs/DEPLOYMENT.md)
- [DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) · [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) · [SECURITY.md](docs/SECURITY.md)
- [DATA_SOURCES.md](docs/DATA_SOURCES.md) · [LEGAL_DATA_LOG.md](docs/LEGAL_DATA_LOG.md) · [SEO_STRATEGY.md](docs/SEO_STRATEGY.md)
- [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) · [BRAND_GUIDE.md](docs/BRAND_GUIDE.md) · [DESIGN_REVIEW.md](docs/DESIGN_REVIEW.md)
- [BUSINESS_MODEL.md](docs/BUSINESS_MODEL.md) · [MARKET_RESEARCH.md](docs/MARKET_RESEARCH.md) · [FEASIBILITY_REPORT.md](docs/FEASIBILITY_REPORT.md) · [FUTURE_ROADMAP.md](docs/FUTURE_ROADMAP.md)
- [JUDGES_PITCH.md](docs/JUDGES_PITCH.md) · [PITCH_DECK_OUTLINE.md](docs/PITCH_DECK_OUTLINE.md) · [A1_POSTER_AND_QR.md](docs/A1_POSTER_AND_QR.md) · [MODEL_CARD.md](docs/MODEL_CARD.md) · [TESTING.md](docs/TESTING.md)

---

## License

Released under the [MIT License](LICENSE).
