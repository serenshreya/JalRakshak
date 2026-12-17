# SEO Strategy — Aarogya Niriksha / JalRakshak

## 1. Search Intent & Judgement-Based Keywords

> **Honesty note**: No search volume, traffic, or ranking figures are invented here. Keyword groupings below are engineering-judgement targets to be validated post-launch with free tools.

- **Problem / Civic Context**: `urban stormwater drain blockage detection`, `roadside drain monitoring vadodara`, `waterlogging early warning system`
- **Mechanism / Research**: `active hydraulic drain diagnostics`, `smart culvert blockage detection iot`, `heavy rainfall vs drain blockage sensor`
- **Brand**: `Aarogya Niriksha`, `JalRakshak stormwater monitoring`
- **Free Validation Tools**: Google Search Console (post-indexing queries & CTR), Google Trends (regional monsoon seasonality in Gujarat/India), Bing Webmaster Tools.

---

## 2. Technical SEO & Prerendering Architecture

- **Why static prerendering (`scripts/prerender/prerender.mjs`) instead of `vite-plugin-ssg`?** `vite-plugin-ssg` targets Vue; for a React + React Router SPA with client-side Leaflet maps and WebSockets, a build-time Chromium prerender (`npm run build:ssg`) emits real HTML snapshots into `dist/<route>/index.html` with zero SSR hydration conflicts.
- **Per-route metadata**: Unique `<title>` (`Page name | Aarogya Niriksha`), `<meta name="description">`, `<link rel="canonical">`, Open Graph / Twitter cards, `sitemap.xml`, `robots.txt` (blocking `/admin` and `/login`), and JSON-LD (`Organization`, `WebSite`, `SoftwareApplication` on `/simulator`, `FAQPage` on `/faq`).
- **Core Web Vitals**: Self-hosted WOFF2 fonts with zero external font CDNs, SVG schematics, restrained JS bundle, and explicit image dimensions.

---

## 3. Original Content Assets

- `/faq` — Stormwater Monitoring & AHDM FAQ
- `/problem` — Heavy rainfall vs. inlet blockage vs. underground blockage + Vadodara context
- `/glossary` — Hydraulic & drainage terminology
- `/references` — Peer-reviewed papers & prior-art patent bibliography

---

## 4. Post-Deployment Verification Checklist (For Maintainer)

1. Set `SITE_URL=https://<your-domain>` and run `npm run build:ssg`.
2. Verify ownership in **Google Search Console** and **Bing Webmaster Tools**.
3. Submit `${SITE_URL}/sitemap.xml` and verify `robots.txt` allows public routes and disallows `/admin`, `/login`.
4. Run URL Inspection & Rich Results Test on `/`, `/simulator`, and `/faq` (verify `FAQPage` & `SoftwareApplication` JSON-LD).
5. Confirm canonical URLs and enforce 301 redirects (`http -> https`, `www <-> apex`).
