# Image Credits & Attribution Log

Every photographic asset served on this site is stored locally under `/assets-src/images` (originals) and compiled at build time via `scripts/generate-images/generate.mjs` (`sharp`) into responsive **AVIF**, **WebP**, and **JPEG** derivatives under `/public/images`.

## Sourcing Policy

- **Allowed sources only**: Wikimedia Commons, Unsplash, Pexels, or Pixabay under explicit open licences.
- **Disallowed**: Google Images, copyrighted news-site photographs, external image hotlinking, and AI-generated depictions of people.
- **Labelling**: Every external photograph must carry the visible caption **"Illustrative photo, not our data."**
- **Hardware prototype photography**: Until physical benchtop photographs are taken, hardware slots render a designed **"Prototype photo coming"** placeholder.

---

## Verified Photographs (Checked 2026-12-18)

| Asset ID (`assets-src/images`)              | Scene Category               | Author                       | Licence          | Licence Page                                    | Source Page                                                                           | Date Checked | Generated Widths |
| :------------------------------------------ | :--------------------------- | :--------------------------- | :--------------- | :---------------------------------------------- | :------------------------------------------------------------------------------------ | :----------- | :--------------- |
| `blocked-drain-bengaluru.jpg` (`1600×1063`) | Blocked drain / debris       | Jay Bergesen                 | **CC BY 2.0**    | https://creativecommons.org/licenses/by/2.0     | https://commons.wikimedia.org/wiki/File:Open_Sewer,_Bangalore,_India_(1628819564).jpg | `2026-12-18` | `480, 800, 1200` |
| `waterlogged-street-mumbai.jpg` (`989×742`) | Waterlogged street           | PlaneMad (Wikimedia Commons) | **CC BY-SA 3.0** | https://creativecommons.org/licenses/by-sa/3.0/ | https://commons.wikimedia.org/wiki/File:Mumbai_monsoon.jpg                            | `2026-12-18` | `480, 800, 989`  |
| `monsoon-rain-kolkata.jpg` (`3504×2336`)    | Monsoon rain on city street  | Jorge Royan                  | **CC BY-SA 3.0** | https://creativecommons.org/licenses/by-sa/3.0  | https://commons.wikimedia.org/wiki/File:India_-_Kolkata_rainy_street_-_3811.jpg       | `2026-12-18` | `480, 800, 1200` |
| `urban-road-vadodara.jpg` (`5184×3456`)     | Indian urban road (Vadodara) | Snehrashmi                   | **CC BY-SA 4.0** | https://creativecommons.org/licenses/by-sa/4.0  | https://commons.wikimedia.org/wiki/File:Lockdown_Vadodara_01.jpg                      | `2026-12-18` | `480, 800, 1200` |

> Each Wikimedia Commons `File:` description page (`HTTP 200`) and Creative Commons licence page (`HTTP 200`) was directly read and verified on `2026-12-18`.

---

## Reserved Physical Prototype Photo Slots (`Prototype photo coming`)

- **Problem & Case Context (`/problem`)**: Physical benchtop clogged-grate & downstream pipe-obstruction demonstration rig.
- **Build & Cost (`/build-and-cost`)**: 90 × 45 cm city model & ESP32 waterproofed electronics housing photograph.
- **Experiments & Validation (`/experiments`)**: `E01–E08` perforated pipe insert & grate blockage test bench photographs.
