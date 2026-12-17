# One-Page A1 Poster Layout & Expo QR Handout

## 1. A1 Poster Grid Specification (`594 × 841 mm`, Portrait, 3 Columns)

- **Colours**: Brand Navy `#01294A` header band, Brand Teal `#01857A` callout rules, Warm Paper `#F6F4EF` background, `#12202F` body text (matches `docs/DESIGN_SYSTEM.md`).
- **Fonts**: Source Serif 4 (title & section headings), IBM Plex Sans (body), IBM Plex Mono (metrics & equations). _Note: request original vector `.svg`/`.ai` logo source before A1 print._

### Top Banner (`100% width`)

- **Title**: **JALRAKSHAK** — _Intelligent Self-Diagnosing Stormwater Drainage System_
- **Tagline**: `Detect before disaster.` | Theme: _Young Innovators for Viksit Bharat_ | Aarogya Niriksha

### Column 1 — Problem & Before/After

- **Before**: Drain blockages found only after road flooding.
- **After**: Early pulse diagnosis flags grate vs. underground obstruction.
- **3 Failure Modes Diagram**: Heavy Rain vs. Grate Blockage vs. Pipe Blockage.
- **Vadodara Context**: VMC/VUDA desilting (Feb 2025 link-only citation) & WHO/NVBDCP stagnant water health link.

### Column 2 — Active Hydraulic Diagnostic Mechanism (AHDM)

- Annotated cross-section schematic (`10×10×15 cm` chambers, `36 mm` pipe, `100 ml` servo chamber, `3× HC-SR04`, roadside ponding probe).
- 7-step AHDM loop + local ESP32 overflow clearance safety gate (`<= 10.5 cm`).
- Tank-balance discharge equation: `Q_out = A_tank · (dh/dt) + Q_pump` (1 decimal place, calibrated pump).

### Column 3 — Cost, Honesty & Validation

- **Benchtop BOM**: ~₹2,129 (`₹399` ESP32 retail listing; rest estimates).
- **Status**: Platform & physics simulator live; benchtop accuracy **Not yet measured** (`E01–E08`, ≥40 runs pending).
- **QR Code Box**: Points to `public/expo-qr.html` (`https://github.com/serenshreya/JalRakshak` / deployed site URL).
