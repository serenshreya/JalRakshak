import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';
import { optimize } from 'svgo';

const ROOT = path.resolve(process.cwd());
const PUBLIC_DIR = path.join(ROOT, 'public');
const BRAND_SOURCE_DIR = path.join(PUBLIC_DIR, 'brand-source');
const BRAND_OUT_DIR = path.join(PUBLIC_DIR, 'brand');
const BRAND = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand.config.json'), 'utf-8'));

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.mkdirSync(BRAND_OUT_DIR, { recursive: true });

function makeFaviconSvg({ adaptive = true, monoColor = null } = {}) {
  const bracketColor = monoColor ?? BRAND.colors.navy;
  const ringColor = monoColor ?? BRAND.colors.teal;
  const styleBlock = adaptive
    ? `<style>
      .br { stroke: ${BRAND.colors.navy}; }
      .rg { stroke: ${BRAND.colors.teal}; }
      .dt { fill: ${BRAND.colors.teal}; }
      @media (prefers-color-scheme: dark) {
        .br { stroke: #E2EDF7; }
        .rg { stroke: #2FB5A8; }
        .dt { fill: #2FB5A8; }
      }
    </style>`
    : '';

  const brCls = adaptive ? 'class="br"' : `stroke="${bracketColor}"`;
  const rgCls = adaptive ? 'class="rg"' : `stroke="${ringColor}"`;
  const dtCls = adaptive ? 'class="dt"' : `fill="${ringColor}"`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  ${styleBlock}
  <path ${brCls} fill="none" stroke-width="5.5" stroke-linecap="square" d="M10 22V10h12M42 10h12v12M54 42v12H42M22 54H10V42"/>
  <circle ${rgCls} fill="none" stroke-width="5" cx="32" cy="32" r="11"/>
  <circle ${dtCls} cx="32" cy="32" r="4.2"/>
</svg>`;
}

async function main() {
  const rawFaviconSvg = makeFaviconSvg({ adaptive: true });
  const staticNavySvg = makeFaviconSvg({ adaptive: false, monoColor: BRAND.colors.navy });
  const staticWhiteSvg = makeFaviconSvg({ adaptive: false, monoColor: '#FFFFFF' });
  const staticColorSvg = makeFaviconSvg({ adaptive: false });

  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.svg'), optimize(rawFaviconSvg).data);
  fs.writeFileSync(path.join(BRAND_OUT_DIR, 'icon-mark.svg'), optimize(staticColorSvg).data);
  fs.writeFileSync(path.join(BRAND_OUT_DIR, 'icon-mark-navy.svg'), optimize(staticNavySvg).data);
  fs.writeFileSync(path.join(BRAND_OUT_DIR, 'icon-mark-white.svg'), optimize(staticWhiteSvg).data);

  // Raster favicons rendered from the exact same mark
  const png16 = await sharp(Buffer.from(staticColorSvg)).resize(16, 16).png().toBuffer();
  const png32 = await sharp(Buffer.from(staticColorSvg)).resize(32, 32).png().toBuffer();
  const png48 = await sharp(Buffer.from(staticColorSvg)).resize(48, 48).png().toBuffer();

  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-16x16.png'), png16);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-32x32.png'), png32);

  const icoBuf = await pngToIco([png16, png32, png48]);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.ico'), icoBuf);

  // Apple touch icon (180x180, opaque light paper background, safe padding)
  const mark120 = await sharp(Buffer.from(staticColorSvg)).resize(120, 120).png().toBuffer();
  await sharp({
    create: { width: 180, height: 180, channels: 4, background: BRAND.colors.paper },
  })
    .composite([{ input: mark120, gravity: 'center' }])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));

  // Android Chrome 192 & 512
  const mark144 = await sharp(Buffer.from(staticColorSvg)).resize(144, 144).png().toBuffer();
  await sharp({
    create: { width: 192, height: 192, channels: 4, background: BRAND.colors.paper },
  })
    .composite([{ input: mark144, gravity: 'center' }])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'android-chrome-192x192.png'));

  const mark384 = await sharp(Buffer.from(staticColorSvg)).resize(384, 384).png().toBuffer();
  await sharp({
    create: { width: 512, height: 512, channels: 4, background: BRAND.colors.paper },
  })
    .composite([{ input: mark384, gravity: 'center' }])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'android-chrome-512x512.png'));

  // Maskable 512x512 (mark strictly within central 80% safe zone = <= 320px on 512px navy canvas)
  const markWhite288 = await sharp(Buffer.from(staticWhiteSvg)).resize(288, 288).png().toBuffer();
  await sharp({
    create: { width: 512, height: 512, channels: 4, background: BRAND.colors.navy },
  })
    .composite([{ input: markWhite288, gravity: 'center' }])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'maskable-icon-512.png'));

  // Supplied logo handling (preserve original raster; never redraw/recolour)
  const candidateTransparent = path.join(BRAND_SOURCE_DIR, 'logo-full-transparent.png');
  const candidatePng = path.join(BRAND_SOURCE_DIR, 'logo-full.png');
  const candidateJpg = path.join(BRAND_SOURCE_DIR, 'logo-uploaded-source.jpg');
  const sourceLogo = [candidateTransparent, candidatePng, candidateJpg].find((p) =>
    fs.existsSync(p),
  );

  if (sourceLogo) {
    await sharp(sourceLogo)
      .resize({ height: 160, withoutEnlargement: true })
      .png()
      .toFile(path.join(BRAND_OUT_DIR, 'logo-lockup-light.png'));

    // Dark surface variant: keep supplied artwork untouched inside a clean subtle light badge if source is opaque JPEG
    if (sourceLogo === candidateTransparent) {
      await sharp(sourceLogo)
        .resize({ height: 160, withoutEnlargement: true })
        .png()
        .toFile(path.join(BRAND_OUT_DIR, 'logo-lockup-dark.png'));
    } else {
      const inner = await sharp(sourceLogo)
        .resize({ height: 136, withoutEnlargement: true })
        .png()
        .toBuffer();
      const meta = await sharp(inner).metadata();
      const w = (meta.width ?? 280) + 24;
      const h = (meta.height ?? 136) + 16;
      await sharp({
        create: { width: w, height: h, channels: 4, background: '#FFFFFF' },
      })
        .composite([{ input: inner, gravity: 'center' }])
        .png()
        .toFile(path.join(BRAND_OUT_DIR, 'logo-lockup-dark.png'));
    }
  }

  // Open Graph & Twitter social images (no "Breathe Better" text; accurate JalRakshak drainage card)
  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${BRAND.colors.navy}"/>
    <rect x="0" y="0" width="1200" height="10" fill="${BRAND.colors.teal}"/>
    <rect x="64" y="64" width="1072" height="502" fill="none" stroke="#1B486B" stroke-width="2"/>
    <text x="96" y="130" fill="#5ED1C5" font-family="sans-serif" font-size="22" font-weight="600" letter-spacing="3">${BRAND.siteName.toUpperCase()} · URBAN INFRASTRUCTURE DIAGNOSTICS</text>
    <text x="96" y="250" fill="#FFFFFF" font-family="serif" font-size="88" font-weight="700">${BRAND.moduleName}</text>
    <text x="96" y="320" fill="#A6C8E0" font-family="sans-serif" font-size="36" font-weight="500">${BRAND.moduleTagline}</text>
    <text x="96" y="405" fill="#DCE8F2" font-family="sans-serif" font-size="26">Intelligent self-diagnosing stormwater drainage monitoring using</text>
    <text x="96" y="445" fill="#DCE8F2" font-family="sans-serif" font-size="26">multi-point level sensing and an Active Hydraulic Diagnostic Mechanism.</text>
    <rect x="96" y="495" width="240" height="4" fill="${BRAND.colors.teal}"/>
    <text x="96" y="532" fill="#8FB3CE" font-family="monospace" font-size="20">${BRAND.locationContext} · Active Hydraulic Diagnostics</text>
  </svg>`;

  await sharp(Buffer.from(ogSvg)).png().toFile(path.join(PUBLIC_DIR, 'og-image-1200x630.png'));
  await sharp(Buffer.from(ogSvg))
    .extract({ left: 0, top: 0, width: 1200, height: 600 })
    .png()
    .toFile(path.join(PUBLIC_DIR, 'og-image-1200x600.png'));

  // Site Webmanifest
  const manifest = {
    name: `${BRAND.siteName} — ${BRAND.moduleName}`,
    short_name: BRAND.shortName,
    description: BRAND.siteDescription,
    theme_color: BRAND.themeColorLight,
    background_color: BRAND.backgroundColorLight,
    display: 'standalone',
    start_url: '/',
    scope: '/',
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/maskable-icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
  fs.writeFileSync(
    path.join(PUBLIC_DIR, 'site.webmanifest'),
    JSON.stringify(manifest, null, 2) + '\n',
  );

  console.log('Brand assets generated successfully in /public and /public/brand.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
