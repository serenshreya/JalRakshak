# Design System — Municipal Control Room Meets Field Notebook

## 1. Visual Philosophy

JalRakshak rejects generic SaaS templates (no purple gradients, no glassmorphism, no decorative counters, no uniform rounded card grids). Information density, plain-English telemetry labels, technical-drawing schematics, and explicit uncertainty markers prioritize clarity for civil engineers and expo judges.

## 2. Layout & Spacing Grid

- **Columns**: 12 columns desktop (`>= 1024 px`), 8 columns tablet (`>= 768 px`), 4 columns mobile (`< 768 px`).
- **Max width**: `1200 px` editorial pages; `1440 px` operator dashboard.
- **Spacing scale (4 px base)**: `4, 8, 12, 16, 24, 32, 48, 64, 96 px` (`--space-1` to `--space-24`).
- **Radii**: Restrained `2 px` (`--radius-sm`) for badges/tags and `4 px` (`--radius-md`) for panels and buttons. Borders (`1 px solid var(--color-border)`) define hierarchy instead of drop shadows; shadows are reserved strictly for overlays (dropdowns, drawers, modals).

## 3. Typography (Self-Hosted WOFF2 Only)

All fonts are bundled locally via `@fontsource/*` (SIL Open Font License) with zero external font CDNs so strict CSP and offline Expo Mode work out of the box:

- **Display / H1–H2**: `Source Serif 4` — editorial, field-notebook authority.
- **UI & Body**: `IBM Plex Sans` + `IBM Plex Sans Devanagari` (supports Hindi & Devanagari brand script cleanly). Body measure capped at `60–70 ch` (`66ch`).
- **Readouts, IDs & Code**: `IBM Plex Mono` with `font-variant-numeric: tabular-nums` so sensor values never jitter horizontally when updating.

## 4. Accessible Status System

Every status indicator uses **Colour + Custom SVG Icon + Explicit Text Label** (never colour alone):

- `NORMAL`: Ok green (`#1E7F4F` light / `#3FC380` dark) + check icon
- `SUSPECTED_BLOCKAGE` / `STALE`: Amber (`#944D00` text / `#C76A00` accent) + alert/clock icon
- `HIGH_INFLOW` / `OVERFLOW_RISK`: Alert red (`#B42318` light / `#F47B72` dark) + alert icon
- `SIMULATED` / `INCONCLUSIVE`: Info blue (`#1F5F8B` light / `#6CB8E6` dark)

## 5. Custom Iconography (`src/components/icons/Icon.tsx`)

24 custom line icons drawn on a uniform `24×24` viewBox with `1.75 px` stroke weight (`sensor`, `pump`, `servo`, `grate`, `pipe`, `chamber`, `tank`, `debris`, `alert`, `wrench`, `clock`, `signal`, `offline`, `data-source`, `download`, `filter`, `search`, plus shell UI controls).

## 6. Motion & Print

- **Motion tokens**: `120 ms` (fast), `200 ms` (base), `400 ms` (slow) using `cubic-bezier(0.16, 1, 0.3, 1)` on `transform`/`opacity` only. `@media (prefers-reduced-motion: reduce)` collapses transitions and provides static step controls in the simulator.
- **Print (`src/styles/print.css`)**: Black-on-white A4 stylesheet hiding navigation, mode banner, and mobile tab bar for printable handouts on Judges Mode, Build & Cost, and How It Works.
