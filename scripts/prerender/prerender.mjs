import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import http from 'node:http';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const BRAND = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand.config.json'), 'utf-8'));
const SITE_URL = (process.env.SITE_URL || BRAND.defaultSiteUrl).replace(/\/+$/, '');

const PUBLIC_SEO_ROUTES = [
  {
    path: '/',
    title: 'JalRakshak — Intelligent Stormwater Drainage Diagnostics | Aarogya Niriksha',
    description:
      'Active hydraulic diagnostics for stormwater drainage: distinguishing heavy rainfall, inlet grate blockage, and downstream pipe obstructions.',
  },
  {
    path: '/simulator',
    title: 'Interactive Hydraulic Simulator | Aarogya Niriksha',
    description:
      'Interactive cross-section hydraulic simulator demonstrating normal flow, heavy rainfall, inlet blockage, underground blockage, and backwater.',
  },
  {
    path: '/how-it-works',
    title: 'How JalRakshak Works — AHDM & Architecture | Aarogya Niriksha',
    description:
      'Step-by-step Active Hydraulic Diagnostic Mechanism, 5-tier system architecture, diagnostic state machine, and OSI layer mapping.',
  },
  {
    path: '/problem',
    title: 'Problem & Vadodara Case Context | Aarogya Niriksha',
    description:
      'Why passive water-level sensors misclassify urban drain failures, with cited Vadodara desilting and public-health context.',
  },
  {
    path: '/open-data',
    title: 'Open Data & Context | Aarogya Niriksha',
    description:
      'Legally collected rainfall, terrain, and drainage context datasets with source URLs, licences, and retrieval timestamps.',
  },
  {
    path: '/experiments',
    title: 'Experiments & Validation | Aarogya Niriksha',
    description:
      'Experimental test matrix E01-E08 comparing passive water-level sensing against active hydraulic pulse diagnostics.',
  },
  {
    path: '/build-and-cost',
    title: 'Build Guide & Prototype Cost | Aarogya Niriksha',
    description:
      'Estimated bill of materials in INR, model dimensions, expo table layout, wiring notes, and electronics safety cautions.',
  },
  {
    path: '/business',
    title: 'Business Model & Impact | Aarogya Niriksha',
    description:
      'Customer segments, pricing assumptions, SWOT, municipal deployment requirements, and UN SDG alignment.',
  },
  {
    path: '/judges',
    title: 'Judges Mode & Demo Script | Aarogya Niriksha',
    description:
      'Single-screen expo presenter flow, timed demo script, and real vs. future scope summary.',
  },
  {
    path: '/about',
    title: 'About Aarogya Niriksha & JalRakshak | Aarogya Niriksha',
    description: 'Project background, honesty notice, and engineering team principles.',
  },
  {
    path: '/faq',
    title: 'Stormwater Monitoring & AHDM FAQ | Aarogya Niriksha',
    description:
      'Answers on Active Hydraulic Diagnostic Mechanism, safety clearance checks, offline behaviour, and calibration.',
  },
  {
    path: '/glossary',
    title: 'Drainage & Hydraulic Glossary | Aarogya Niriksha',
    description:
      'Definitions of AHDM, backwater, tank-balance discharge, head differential, and grate clogging.',
  },
  {
    path: '/references',
    title: 'Research & Patent Library | Aarogya Niriksha',
    description:
      'Verified peer-reviewed papers, preprints, and prior-art patents on stormwater and sewer monitoring.',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy (Draft) | Aarogya Niriksha',
    description:
      'Draft privacy notice detailing minimal data collection and DPDP Act 2023 awareness.',
  },
  {
    path: '/terms',
    title: 'Terms of Use | Aarogya Niriksha',
    description: 'Scope, simulation disclaimer, and acceptable use.',
  },
  {
    path: '/image-credits',
    title: 'Image Credits & Open Licences | Aarogya Niriksha',
    description:
      'Verified Wikimedia Commons source URLs, authors, licences, and inspection dates for all illustrative field photographs.',
  },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
};

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => server.listen(4179, '127.0.0.1', () => resolve(server)));
}

function buildJsonLd(routePath) {
  const org = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND.siteName,
    url: SITE_URL,
  };
  const site = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND.siteName,
    url: SITE_URL,
  };
  if (routePath === '/simulator') {
    return [
      org,
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: `${BRAND.moduleName} Hydraulic Simulator`,
        applicationCategory: 'EngineeringApplication',
        operatingSystem: 'Web',
      },
    ];
  }
  if (routePath === '/faq') {
    return [
      org,
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does JalRakshak tell heavy rainfall apart from a blocked underground pipe?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'During heavy rainfall both upstream and downstream chambers rise together with rapid pulse recovery, whereas underground blockage causes high upstream depth, low downstream depth, and stalled pulse recovery.',
            },
          },
        ],
      },
    ];
  }
  return [org, site];
}

async function main() {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    throw new Error('Run vite build before prerendering.');
  }

  // Write sitemap.xml & robots.txt
  const sitemapXml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    PUBLIC_SEO_ROUTES.map((r) => `  <url><loc>${SITE_URL}${r.path}</loc></url>`).join('\n') +
    `\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml);
  fs.writeFileSync(
    path.join(DIST_DIR, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  );

  const server = await startStaticServer();
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();
    for (const route of PUBLIC_SEO_ROUTES) {
      await page.goto(`http://127.0.0.1:4179${route.path}`, { waitUntil: 'networkidle' });
      const html = await page.evaluate(
        ({ title, description, canonical, jsonLd }) => {
          document.title = title;
          const desc = document.querySelector('meta[name="description"]');
          if (desc) desc.setAttribute('content', description);
          const can = document.querySelector('link[rel="canonical"]');
          if (can) can.setAttribute('href', canonical);
          document.querySelectorAll('script[data-ssg-ld="true"]').forEach((n) => n.remove());
          const ldScript = document.createElement('script');
          ldScript.type = 'application/ld+json';
          ldScript.setAttribute('data-ssg-ld', 'true');
          ldScript.textContent = JSON.stringify(jsonLd);
          document.head.appendChild(ldScript);
          return '<!doctype html>\n' + document.documentElement.outerHTML;
        },
        {
          title: route.title,
          description: route.description,
          canonical: `${SITE_URL}${route.path}`,
          jsonLd: buildJsonLd(route.path),
        },
      );

      const outFile =
        route.path === '/'
          ? path.join(DIST_DIR, 'index.html')
          : path.join(DIST_DIR, route.path.slice(1), 'index.html');
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      fs.writeFileSync(outFile, html);
    }
    console.log(`Prerendered ${PUBLIC_SEO_ROUTES.length} SEO routes + sitemap.xml + robots.txt.`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
