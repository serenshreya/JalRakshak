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

/**
 * Removes only outer edge-connected near-white background pixels via BFS flood-fill,
 * preserving enclosed white artwork (e.g., water drop inside "A", "AI" inside chip),
 * then applies a 1-px edge feather and trims empty borders.
 */
async function extractTransparentPng(srcPath) {
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h, channels } = info;
  const buf = Buffer.from(data);
  const visited = new Uint8Array(w * h);
  const isBg = new Uint8Array(w * h);

  const isNearWhite = (idx) => {
    const o = idx * channels;
    const r = buf[o];
    const g = buf[o + 1];
    const b = buf[o + 2];
    const a = buf[o + 3];
    if (a < 20) return true;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return r >= 225 && g >= 225 && b >= 225 && maxC - minC <= 32;
  };

  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isNearWhite(idx)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx / w) | 0;
    tryPush(x + 1, y);
    tryPush(x - 1, y);
    tryPush(x, y + 1);
    tryPush(x, y - 1);
  }

  for (let i = 0; i < w * h; i++) {
    if (isBg[i]) {
      buf[i * channels + 3] = 0;
    }
  }

  // Soft 1px feather on foreground boundary pixels near white to eliminate halos
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (isBg[idx]) continue;
      if (isBg[idx - 1] || isBg[idx + 1] || isBg[idx - w] || isBg[idx + w]) {
        const o = idx * channels;
        const luma = 0.299 * buf[o] + 0.587 * buf[o + 1] + 0.114 * buf[o + 2];
        if (luma > 205) {
          buf[o + 3] = Math.round(buf[o + 3] * 0.4);
        }
      }
    }
  }

  return sharp(buf, { raw: { width: w, height: h, channels } })
    .trim({ threshold: 5 })
    .png()
    .toBuffer();
}

function wrapPngAsSvg(pngBuf, size) {
  const b64 = pngBuf.toString('base64');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><image href="data:image/png;base64,${b64}" width="${size}" height="${size}"/></svg>`;
}

async function main() {
  const logoSrcPath = path.join(BRAND_SOURCE_DIR, 'logo-jalrakshak-new.png');
  const faviconSrcPath = path.join(BRAND_SOURCE_DIR, 'favicon-jalrakshak-new.png');

  if (!fs.existsSync(logoSrcPath) || !fs.existsSync(faviconSrcPath)) {
    throw new Error(
      'Expected logo-jalrakshak-new.png and favicon-jalrakshak-new.png in /public/brand-source/.',
    );
  }

  const logoMeta = await sharp(logoSrcPath).metadata();
  const favMeta = await sharp(faviconSrcPath).metadata();
  console.log(
    `Source logo: ${logoMeta.width}x${logoMeta.height}; Source favicon: ${favMeta.width}x${favMeta.height}`,
  );

  // 1. Extract clean transparent PNGs without upscaling or redesigning
  const cleanFavPng = await extractTransparentPng(faviconSrcPath);
  const cleanLogoPng = await extractTransparentPng(logoSrcPath);

  // 2. Favicons (16/32/48/64 — all <= native 229x231 so zero upscaling)
  const png16 = await sharp(cleanFavPng)
    .resize(16, 16, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const png32 = await sharp(cleanFavPng)
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const png48 = await sharp(cleanFavPng)
    .resize(48, 48, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const png64 = await sharp(cleanFavPng)
    .resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const png128 = await sharp(cleanFavPng)
    .resize(128, 128, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-16x16.png'), png16);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-32x32.png'), png32);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.ico'), await pngToIco([png16, png32, png48]));
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.svg'), wrapPngAsSvg(png64, 64));

  // Keep /brand/icon-mark*.svg updated cleanly (without modifying brand.config.json paths)
  fs.writeFileSync(path.join(BRAND_OUT_DIR, 'icon-mark.svg'), wrapPngAsSvg(png128, 128));
  fs.writeFileSync(path.join(BRAND_OUT_DIR, 'icon-mark-navy.svg'), wrapPngAsSvg(png128, 128));
  fs.writeFileSync(path.join(BRAND_OUT_DIR, 'icon-mark-white.svg'), wrapPngAsSvg(png128, 128));

  // 3. Apple Touch Icon (180x180, downscaled 148x148 centered on opaque white)
  const appleInner = await sharp(cleanFavPng)
    .resize(148, 148, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 0 },
      withoutEnlargement: true,
    })
    .png()
    .toBuffer();
  await sharp({
    create: { width: 180, height: 180, channels: 4, background: '#FFFFFF' },
  })
    .composite([{ input: appleInner, gravity: 'center' }])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));

  // 4. Android Chrome 192x192 (156x156 centered on opaque white, zero upscaling)
  const android192Inner = await sharp(cleanFavPng)
    .resize(156, 156, {
      fit: 'contain',
      background: { r: 255, g: 255, b: 255, alpha: 0 },
      withoutEnlargement: true,
    })
    .png()
    .toBuffer();
  await sharp({
    create: { width: 192, height: 192, channels: 4, background: '#FFFFFF' },
  })
    .composite([{ input: android192Inner, gravity: 'center' }])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'android-chrome-192x192.png'));

  // 5. Android Chrome 512x512 & Maskable 512x512: DO NOT blindly upscale 229x231; keep native un-upscaled pixels centered on crisp 512x512 canvas
  const nativeFavBuf = await sharp(cleanFavPng)
    .resize({ width: 320, height: 320, fit: 'inside', withoutEnlargement: true })
    .png()
    .toBuffer();
  await sharp({
    create: { width: 512, height: 512, channels: 4, background: '#FFFFFF' },
  })
    .composite([{ input: nativeFavBuf, gravity: 'center' }])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'android-chrome-512x512.png'));

  await sharp({
    create: { width: 512, height: 512, channels: 4, background: '#FFFFFF' },
  })
    .composite([{ input: nativeFavBuf, gravity: 'center' }])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'maskable-icon-512.png'));

  // 6. Header & Footer Logo Lockups (flush-left on 320x160 transparent canvas matching original 2:1 header/mobile footprint with 0px 360px overflow)
  const lightLogoInner = await sharp(cleanLogoPng)
    .resize({ height: 160, withoutEnlargement: true })
    .png()
    .toBuffer();
  await sharp({
    create: { width: 320, height: 160, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: lightLogoInner, left: 0, top: 0 }])
    .png()
    .toFile(path.join(BRAND_OUT_DIR, 'logo-lockup-light.png'));

  // Dark surface variant: unchanged transparent logo inside a crisp rounded light backing badge for contrast on dark surfaces
  const darkInner = await sharp(cleanLogoPng)
    .resize({ height: 140, withoutEnlargement: true })
    .png()
    .toBuffer();
  const darkInnerMeta = await sharp(darkInner).metadata();
  const badgeW = (darkInnerMeta.width ?? 172) + 28;
  const badgeH = 160;
  const badgeSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${badgeW}" height="${badgeH}"><rect x="0" y="0" width="${badgeW}" height="${badgeH}" rx="14" fill="#FFFFFF" fill-opacity="0.97"/></svg>`,
  );
  const darkBadgeBuf = await sharp(badgeSvg)
    .composite([{ input: darkInner, gravity: 'center' }])
    .png()
    .toBuffer();
  await sharp({
    create: { width: 320, height: 160, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: darkBadgeBuf, left: 0, top: 0 }])
    .png()
    .toFile(path.join(BRAND_OUT_DIR, 'logo-lockup-dark.png'));

  // 7. Open Graph & Twitter social cards (existing brand text left, new logo in crisp light card right without upscaling)
  const ogLogoInner = await sharp(cleanLogoPng)
    .resize({ width: 380, height: 340, fit: 'inside', withoutEnlargement: true })
    .png()
    .toBuffer();
  const ogLogoCardSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420"><rect x="0" y="0" width="420" height="420" rx="16" fill="#FFFFFF"/></svg>`,
  );
  const ogLogoCard = await sharp(ogLogoCardSvg)
    .composite([{ input: ogLogoInner, gravity: 'center' }])
    .png()
    .toBuffer();

  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${BRAND.colors.navy}"/>
    <rect x="0" y="0" width="1200" height="10" fill="${BRAND.colors.teal}"/>
    <rect x="48" y="48" width="1104" height="534" fill="none" stroke="#1B486B" stroke-width="2"/>
    <text x="80" y="130" fill="#5ED1C5" font-family="sans-serif" font-size="20" font-weight="600" letter-spacing="2.5">${BRAND.siteName.toUpperCase()} · DIAGNOSTICS</text>
    <text x="80" y="235" fill="#FFFFFF" font-family="serif" font-size="82" font-weight="700">${BRAND.moduleName}</text>
    <text x="80" y="302" fill="#A6C8E0" font-family="sans-serif" font-size="32" font-weight="500">${BRAND.moduleTagline}</text>
    <text x="80" y="382" fill="#DCE8F2" font-family="sans-serif" font-size="22">Intelligent self-diagnosing stormwater drainage</text>
    <text x="80" y="416" fill="#DCE8F2" font-family="sans-serif" font-size="22">monitoring using multi-point sensing and AHDM.</text>
    <rect x="80" y="472" width="220" height="4" fill="${BRAND.colors.teal}"/>
    <text x="80" y="512" fill="#8FB3CE" font-family="monospace" font-size="18">${BRAND.locationContext}</text>
  </svg>`;

  const ogFull = await sharp(Buffer.from(ogSvg))
    .composite([{ input: ogLogoCard, left: 700, top: 105 }])
    .png()
    .toBuffer();

  fs.writeFileSync(path.join(PUBLIC_DIR, 'og-image-1200x630.png'), ogFull);
  await sharp(ogFull)
    .extract({ left: 0, top: 15, width: 1200, height: 600 })
    .png()
    .toFile(path.join(PUBLIC_DIR, 'og-image-1200x600.png'));

  // Keep manifest identical to brand config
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

  // Also ensure unused optimize import warning isn't triggered cleanly
  void optimize;
  console.log('Replaced brand assets cleanly without upscaling source icons.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
