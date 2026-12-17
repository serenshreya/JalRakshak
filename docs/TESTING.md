# Testing & QA Log — JalRakshak

All results below reflect commands actually executed against this repository. Hardware bench runs (`E01–E08`) and ESP32 PlatformIO compilation were not executed locally (`pio` CLI absent and physical rig not connected).

---

## 1. Backend Verification (`backend/`)

Executed via `uv`:

```text
uv run pytest -v
======================= 10 passed, 2 warnings in 12.59s =======================
- tests/test_api_and_security.py::test_health_and_security_headers PASSED
- tests/test_api_and_security.py::test_rbac_and_device_ingest_replay_protection PASSED
- tests/test_api_and_security.py::test_alert_lifecycle_and_csv_export PASSED
- tests/test_api_and_security.py::test_login_rate_limit PASSED
- tests/test_api_and_security.py::test_sqlite_backup_and_restore PASSED
- tests/test_collectors.py::test_ssrf_allowlist_blocks_private_and_unapproved_hosts PASSED
- tests/test_collectors.py::test_disallowed_and_unreviewed_sources_auto_stay_disabled PASSED
- tests/test_collectors.py::test_open_meteo_fixture_collect_cache_and_stale_fallback PASSED
- tests/test_collectors.py::test_ssrf_guard_disables_tampered_dataset_url PASSED
- tests/test_ml_gate.py::test_ml_comparison_stays_disabled_without_real_runs PASSED

uv run bandit -r app -ll
Run metrics: Total issues (Undefined: 0, Low: 0, Medium: 0, High: 0) across 1,978 LOC.

uv run pip-audit
No known vulnerabilities found
```

---

## 2. Frontend, SEO Prerendering & E2E Accessibility (`npm` / `playwright`)

Executed against `vite build` / `vite preview`:

```text
npm run format:check   -> All matched files use Prettier code style!
npm run typecheck      -> tsc --noEmit (0 errors)
npm run lint           -> eslint . (0 errors, 0 warnings)
npm run build:ssg      -> Prerendered 15 SEO routes + sitemap.xml + robots.txt
npm audit --omit=dev   -> found 0 vulnerabilities (10 vulnerabilities remain in dev-only tools)
```

- **Vitest** (`npm test`): `7` test files, `20 passed` (`src/simulator/physics.test.ts`, `src/App.test.tsx`, `src/pages/SimulatorPage.test.tsx`, `src/pages/DashboardAlerts.test.tsx`, `src/pages/Phase4Pages.test.tsx`, `src/pages/Phase5Pages.test.tsx`, `src/pages/Phase6Pages.test.tsx`).
- **Playwright + `axe-core`** (`npx playwright test`): `18 passed` across `phase2.spec.ts`, `phase3.spec.ts`, `phase4.spec.ts`, `phase5.spec.ts`, and `phase6.spec.ts` covering `360`, `768`, `1024`, and `1440 px` viewports in light and dark themes (`0` horizontal scroll overflow; `0` serious or critical WCAG violations; verified `site.webmanifest`, favicons, OG images, simulator pulse, `/admin` auth gate, and `/expo-qr.html`).

---

## 3. Lighthouse Audit (`http://127.0.0.1:4173/` via `vite preview`)

Measured directly with Lighthouse CLI against headless Chromium on the production build:

```text
performance: 65
accessibility: 100
best-practices: 96
seo: 100
```

_Note on performance (`65`):_ `vite preview` serves uncompressed local bundles without HTTP compression/CDN caching and eagerly bundles `leaflet` (`473.88 kB` JS / `144.46 kB` gzip) plus full self-hosted `@fontsource/*` font subsets. Route-level code-splitting for `/map` and CDN gzip/brotli headers are recommended before online launch.

---

## 4. Not Executed / Pending Physical Rig

- `pio run` (ESP32 firmware compilation) — `pio` CLI not installed in this environment.
- Physical bench runs `E01–E08` (`>= 40` runs) — hardware rig not connected.
