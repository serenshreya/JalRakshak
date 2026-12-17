# Brand Guide — Aarogya Niriksha & JalRakshak

## 1. Pending Brand Decision (Documented Open Item)

- **Active Interim Setup (Option A)**: `Aarogya Niriksha` serves as the umbrella public-health and environmental monitoring platform, hosting `JalRakshak` (`"Detect before disaster."`) as its stormwater drainage diagnostic module.
- **Alternative (Option B)**: Rename the web property to `JalRakshak` and commission a drainage-specific mark prior to commercial/municipal rollout so municipal engineers do not encounter lung imagery on a stormwater platform.
- **Single-Source Configuration**: All brand names, taglines, colors, logo paths, and descriptions live in `brand.config.json` and `src/config/brand.ts`. Switching between Option A and Option B requires editing only that configuration and regenerating assets.
- **Tagline Separation Rule**: `"Detect. Diagnose. Breathe Better."` belongs solely to the supplied umbrella logo artwork and is **never** repeated in drainage page copy; all JalRakshak drainage pages use `"Detect before disaster."`.

---

## 2. Supplied Asset Audit (`/public/brand-source/`)

| Asset / Check                       | Finding                                                                 | Action Taken / Status                                                                                                                                                                                                                               |
| :---------------------------------- | :---------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Aarogya_Niriksha_brand_assets.zip` | Not yet placed in `/public/brand-source/` at Phase 1 initialization     | Pipeline built to auto-ingest `logo-full-transparent.png` / `logo-full.png` when added; interim reference uses uploaded `1024×512` JPEG (`logo-uploaded-source.jpg`).                                                                               |
| `favicon.ico`                       | Single-resolution 64 px asset noted in specification                    | Rebuilt as multi-size ICO (`16×16`, `32×32`, `48×48`).                                                                                                                                                                                              |
| Favicon mark consistency            | `favicon.svg` vs PNG favicons had mismatched marks                      | Unified on the **scan-bracket + diagnostic ring** mark across `favicon.svg` (light/dark adaptive), `favicon-16x16.png`, `favicon-32x32.png`, `favicon.ico`, `apple-touch-icon.png`, and `android-chrome` icons; verified crisp legibility at 16 px. |
| Vector SVG lockup                   | Supplied artwork is raster (`1024×512` JPEG; `1774×887` raster in pack) | **Honest note**: faithful auto-vectorization of the fine lung bronchi, Devanagari `"आरोग्य"`, and ECG rule from raster produces jagged curves. High-resolution original vector source (`.svg`/`.ai`/`.pdf`) is requested for A1 poster printing.     |
| `site.webmanifest`                  | Missing `description` and `maskable` icon                               | Added `description`, `start_url`, `scope`, and `maskable-icon-512.png` (mark contained inside central 80% safe zone).                                                                                                                               |
| `head-snippet.html` / `SITE_URL`    | Hardcoded `YOUR-DOMAIN` placeholder                                     | Replaced with build-time `SITE_URL` injection in `vite.config.ts`.                                                                                                                                                                                  |
| `og-image-1200x630.png`             | Prior OG image showed respiratory tagline                               | Regenerated `og-image-1200x630.png` and `og-image-1200x600.png` for the JalRakshak stormwater module (`"Detect before disaster."`).                                                                                                                 |

---

## 3. Colour System & Verified Contrast

Sampled from the supplied logo JPEG (`1024×512`):

- **Brand Navy**: `#01294A` (sampled cluster `#002B4D`–`#012A4A`)
- **Brand Teal**: `#01857A` (sampled cluster `#01857A` / `#00857A`)

| Pair                                   | Ratio (approx.) | Usage                         |
| :------------------------------------- | :-------------- | :---------------------------- |
| `#12202F` ink on `#F6F4EF` paper       | ~14.7 : 1 (AAA) | Primary body text (light)     |
| `#01294A` navy on `#FFFFFF` surface    | ~14.6 : 1 (AAA) | Headings, primary buttons     |
| `#016B62` teal-text on `#F6F4EF` paper | ~5.6 : 1 (AA)   | Links, eyebrows on warm paper |
| `#01857A` brand teal on `#FFFFFF`      | ~4.5 : 1 (AA)   | Brand accents, large headings |
| `#EDF2F7` ink on `#0A1520` dark paper  | ~15.8 : 1 (AAA) | Primary body text (dark)      |

---

## 4. Lockup & Usage Rules

- **Minimum width**: Keep horizontal lockup ≥ 140 px wide on web (`height: 40px` in header). Below 140 px, switch to the square `icon-mark.svg` (no tagline).
- **Clear space**: Maintain at least `0.5×` icon-mark height around all sides of the lockup.
- **Do not**: Redraw, recolor, stretch, apply drop shadows, or separate the Devanagari wordmark from `"Niriksha"`.
