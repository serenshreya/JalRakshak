import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const ROOT = process.cwd();
const BRAND = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand.config.json'), 'utf-8'));
const targetUrl = process.env.SITE_URL || BRAND.repositoryUrl;

async function main() {
  const svgQr = await QRCode.toString(targetUrl, {
    type: 'svg',
    color: { dark: BRAND.colors.navy, light: '#FFFFFF' },
    margin: 2,
    width: 280,
  });

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Expo QR Handout — ${BRAND.moduleName}</title>
    <style>
      body { font-family: system-ui, sans-serif; background: ${BRAND.colors.paper}; color: ${BRAND.colors.ink}; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 24px; }
      .card { background: #fff; border: 2px solid ${BRAND.colors.navy}; border-radius: 4px; padding: 32px; max-width: 420px; text-align: center; }
      h1 { margin: 0 0 6px; color: ${BRAND.colors.navy}; }
      .tag { color: ${BRAND.colors.teal}; font-weight: 600; margin-bottom: 20px; }
      .url { font-family: monospace; font-size: 13px; word-break: break-all; margin-top: 16px; color: ${BRAND.colors.ink}; }
      @media print { body { background: #fff; } .no-print { display: none; } }
    </style>
  </head>
  <body>
    <main class="card">
      <h1>${BRAND.moduleName}</h1>
      <div class="tag">${BRAND.moduleTagline}</div>
      ${svgQr}
      <div class="url">${targetUrl}</div>
      <p style="font-size: 13px; color: #475569;">Scan to open the interactive hydraulic simulator, architecture diagrams, and source repository (${BRAND.siteName}).</p>
      <button class="no-print" onclick="window.print()" style="margin-top: 8px; padding: 10px 18px; background: ${BRAND.colors.navy}; color: #fff; border: 0; border-radius: 4px; cursor: pointer;">Print QR Card</button>
    </main>
  </body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'public', 'expo-qr.html'), html);
  console.log(`Generated public/expo-qr.html for ${targetUrl}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
