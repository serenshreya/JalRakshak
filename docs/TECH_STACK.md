# Technology Stack & Dependency Justifications

Every external dependency in this repository requires a one-line engineering justification.

## Frontend Runtime (`package.json`)

- `react` & `react-dom`: Component UI runtime for multi-page public, simulator, and operator workflows.
- `react-router-dom`: Client-side routing across public, operator, and admin views with clean URLs.
- `leaflet`: Lightweight interactive map rendering OpenStreetMap tiles with explicit ODbL attribution on the Drain Map page.
- `@fontsource/ibm-plex-sans`: Self-hosted SIL OFL UI/body font avoiding third-party font CDNs.
- `@fontsource/ibm-plex-sans-devanagari`: Self-hosted SIL OFL Devanagari script matching the Aarogya Niriksha wordmark.
- `@fontsource/ibm-plex-mono`: Self-hosted SIL OFL tabular monospace font for sensor readouts and IDs.
- `@fontsource/source-serif-4`: Self-hosted SIL OFL serif display font for headings.
- _(Phase 3/5 additions planned)_: `leaflet` + OSM tiles for Drain Map; `uplot` (or `recharts`) for time-series depth charts.

## Frontend Tooling & Brand Pipeline (`devDependencies`)

- `vite` & `@vitejs/plugin-react`: Fast ES-module bundler with build-time HTML metadata injection (`SITE_URL`).
- `typescript` & `@types/react*`: Strict static type checking for shared hydraulic physics and API contracts.
- `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-plugin-security`: Code quality and static security linting.
- `prettier`: Deterministic code formatting across TypeScript, JSON, and Markdown.
- `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`: Fast unit and component integration testing.
- `@playwright/test` & `@axe-core/playwright`: Multi-viewport E2E browser testing and automated WCAG accessibility audits.
- `sharp`: Reproducible raster resizing, maskable icon padding, and OG social image generation.
- `png-to-ico`: Generates a single multi-resolution `favicon.ico` (`16/32/48 px`).
- `svgo`: Optimizes custom SVG icons and favicon vector output.
- `qrcode`: Generates a scannable vector SVG QR code for the printable `public/expo-qr.html` booth handout.

## Backend (`backend/pyproject.toml`, managed via `uv` — Phase 3+)

- `fastapi` & `uvicorn`: Async Python REST + WebSocket backend matching Pydantic validation and scientific Python tooling.
- `sqlalchemy` & `alembic`: Portable ORM and versioned schema migrations (SQLite for Expo MVP, PostgreSQL-ready).
- `psycopg`: PostgreSQL 3.x driver enabling managed PostgreSQL connections (`DATABASE_URL`) in online Render deployments.
- `argon2-cffi`: Memory-hard password hashing (`argon2id`) for operator/admin accounts.
- `httpx`: Async HTTP client with strict timeout and domain allow-list checks for legal open-data collectors.
- `pytest`, `pip-audit`, `bandit`: Automated API/security tests, dependency vulnerability audits, and Python SAST.

## Embedded (`firmware/`, PlatformIO — Phase 4)

- Arduino framework for ESP32: Rapid, reproducible driver support for HC-SR04 timing, SG90 PWM (`ESP32Servo`), Wi-Fi, HTTPClient, and NTP time sync.
