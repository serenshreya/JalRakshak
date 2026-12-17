# Changelog — JalRakshak (Aarogya Niriksha)

## [v0.2-expo] — 2026-12-18

### Added

- Phase 6 documentation suite (`PROJECT_OVERVIEW.md`, `BUSINESS_MODEL.md`, `MARKET_RESEARCH.md`, `FEASIBILITY_REPORT.md`, `FUTURE_ROADMAP.md`, `PITCH_DECK_OUTLINE.md`, `A1_POSTER_AND_QR.md`, `MODEL_CARD.md`, `TESTING.md`).
- Printable Expo QR page (`public/expo-qr.html`).
- Gated ML vs. Rules comparison script (`backend/scripts/compare_rules_vs_ml.py`, inactive until >= 40 real `E01–E08` runs).
- Admin Console view (`/admin`) for calibration baselines, audit log, and data-source toggles.

## [v0.1-mvp] — 2026-12-18

### Added

- **Phase 1**: Centralized brand config (`brand.config.json`, `src/config/brand.ts`), reproducible asset pipeline (`scripts/generate-brand-assets`), self-hosted WOFF2 typography, light/dark tokens, custom 24-icon SVG set, responsive shell, CI pipeline.
- **Phase 2**: Shared hydraulic orifice/mass-balance simulator (`src/simulator/`), interactive SVG Simulator page, Home Before/After storytelling, How It Works diagrams, and `ARCHITECTURE.md` (9 Mermaid diagrams + OSI mapping).
- **Phase 3**: FastAPI + SQLAlchemy + Alembic backend, Argon2id RBAC, hashed per-device API keys, calibration-table classifier, `SENSOR_FAULT` & time-to-overflow estimator, alert lifecycle + CSV export, WebSocket hub, Live Dashboard, Maintenance Alerts, and Login UI.
- **Phase 4**: ESP32 PlatformIO C++ firmware (`firmware/src/main.cpp`), Build & Cost page (~₹2,129 BOM), Judges Mode, `HARDWARE_BUILD_GUIDE.md`, `EXPERIMENT_PROTOCOL.md`, `DEPLOYMENT.md`, and `JUDGES_PITCH.md`.
- **Phase 5**: Legal open-data collector with SSRF domain allow-list (`DATA_SOURCES.md`, `LEGAL_DATA_LOG.md`), P1 pages (`Problem`, `Drain Map`, `Open Data`, `Experiments`, `Business`, `FAQ`, `Glossary`, `References`, `Privacy`, `Terms`, `Feedback`), static SEO prerendering (`build:ssg`), and `SECURITY.md`.
