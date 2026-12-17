# Design Self-Review (Section 5A.8)

## Scope & Methodology

Reviewed rendered builds of Home (`/`), Interactive Simulator (`/simulator`), and How It Works (`/how-it-works`) in headless Chromium via Playwright across `360`, `768`, `1024`, and `1440 px` viewports in both light and dark themes, paired with automated `axe-core` accessibility audits.

## Anti-Template Audit (Section 5A.1)

- **No gradient hero / glassmorphism / blurred navbar**: Solid `#FFFFFF` / `#102030` header on warm `#F6F4EF` / deep `#0A1520` canvas with 1 px borders.
- **No fake KPI counters, testimonials, or SaaS feature grids**: Home uses an asymmetric editorial grid, annotated SVG cross-section, Before/After panels, numbered failure scenarios, and a 3-row tabular comparison.
- **Restrained typography & radii**: `Source Serif 4` headings, `IBM Plex Sans` + `Devanagari` UI copy, `IBM Plex Mono` tabular readouts, `2–4 px` corners.

## Issues Found & Fixed During Phase 2 Review

1. **Scrollable table keyboard accessibility at 360 px (`axe-core` catch)**: `scrollable-region-focusable` flagged `.table-scroll` on narrow mobile screens. Fixed by adding `tabIndex={0}`, `role="region"`, and descriptive `aria-label` attributes to scrollable table containers in `HomePage.tsx` and `DiagnosisPanel.tsx`.
2. **SVG label collision in `SimulatorScene.tsx` (visual catch)**: `"Crest 13.5 cm"` crossed the dashed ultrasonic cone lines, and `"UNDERGROUND PIPE (Ø36 mm) — DEBRIS 0%"` clipped near the downstream chamber wall. Repositioned `"Crest 13.5"` to `x=218` clear of the acoustic cone and shortened the pipe label to `"PIPE Ø36 mm · DEBRIS X%"` centered cleanly over the pipe span.
3. **Header logo on dark theme (`logo-lockup-dark.png`)**: Because only a JPEG lockup was supplied at Phase 1/2, the dark-theme header renders the supplied lockup inside a crisp white badge rather than altering the supplied artwork. Once `logo-full-transparent.png` is added to `/public/brand-source/`, `npm run brand:generate` will produce a transparent dark-surface lockup.

## Screenshots & Automated Audit Status

- Saved views in `docs/screenshots/`: `home-1440-light.png`, `simulator-1440-light.png`, `simulator-1440-dark.png`, `simulator-768-light.png`, `simulator-360-light.png`.
- **Overflow check**: `0` horizontal overflow across `360`, `768`, `1024`, and `1440 px` (light & dark).
- **Axe accessibility check**: `0` serious or critical violations across all 4 viewports and both themes.

## Phases 3–6 Responsive & Accessibility Follow-up Audit

- **Operator & Hardware Routes (`phase3.spec.ts`, `phase4.spec.ts`)**: Audited `/dashboard`, `/alerts`, `/login`, `/build-and-cost`, and `/judges` across `360`, `768`, `1024`, and `1440 px` viewports in both light and dark themes (`0` horizontal overflow; `0` serious or critical `axe-core` violations).
- **P1 & Admin Routes (`phase5.spec.ts`, `phase6.spec.ts`)**: Audited `/problem`, `/open-data`, `/experiments`, `/business`, `/faq`, `/references`, `/privacy`, `/admin`, and `/expo-qr.html` at `360` and `1440 px` (`0` horizontal overflow; `0` serious or critical `axe-core` violations).
- **Remaining Visual Notes**: `/map` (`DrainMapPage.tsx`) was verified in Vitest unit tests (`Phase5Pages.test.tsx`); external OpenStreetMap tile rendering requires live internet access or an explicit local tile cache and was omitted from the offline Chromium E2E loop. Real hardware photography and physical `E01–E08` calibration charts remain empty-state/diagrammatic until the bench rig is assembled.
