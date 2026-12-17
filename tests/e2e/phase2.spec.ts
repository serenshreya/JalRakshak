import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const VIEWPORTS = [360, 768, 1024, 1440] as const;
const ROUTES = ['/', '/simulator', '/how-it-works'] as const;
const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/screenshots');

fs.mkdirSync('docs/screenshots', { recursive: true });

test.describe('Phase 2 E2E, Accessibility & Responsive Audit', () => {
  test('validates webmanifest, favicons, and social OG image', async ({ request }) => {
    const manifestRes = await request.get('/site.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.name).toContain('Aarogya Niriksha');
    expect(manifest.description).toBeTruthy();
    expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);

    for (const asset of [
      '/favicon.ico',
      '/favicon.svg',
      '/favicon-16x16.png',
      '/og-image-1200x630.png',
    ]) {
      const res = await request.get(asset);
      expect(res.status(), `Expected 200 for ${asset}`).toBe(200);
    }
  });

  for (const width of VIEWPORTS) {
    test(`checks layout overflow and axe accessibility at ${width}px (light & dark)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });

      for (const route of ROUTES) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');

        // Verify no horizontal scroll overflow in light mode
        const overflowLight = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflowLight, `Horizontal overflow at ${width}px light on ${route}`).toBe(false);

        const axeLight = await new AxeBuilder({ page }).analyze();
        const seriousLight = axeLight.violations.filter(
          (v) => v.impact === 'serious' || v.impact === 'critical',
        );
        expect(
          seriousLight,
          `Axe serious/critical violations at ${width}px light on ${route}: ${JSON.stringify(seriousLight)}`,
        ).toEqual([]);

        if (route === '/simulator' && (width === 360 || width === 768 || width === 1440)) {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `simulator-${width}-light.png`),
            fullPage: false,
          });
        }
        if (route === '/' && width === 1440) {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `home-1440-light.png`),
            fullPage: false,
          });
        }

        // Toggle dark theme and verify contrast + overflow
        await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
        const overflowDark = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflowDark, `Horizontal overflow at ${width}px dark on ${route}`).toBe(false);

        const axeDark = await new AxeBuilder({ page }).analyze();
        const seriousDark = axeDark.violations.filter(
          (v) => v.impact === 'serious' || v.impact === 'critical',
        );
        expect(
          seriousDark,
          `Axe serious/critical violations at ${width}px dark on ${route}: ${JSON.stringify(seriousDark)}`,
        ).toEqual([]);

        if (route === '/simulator' && width === 1440) {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `simulator-1440-dark.png`),
            fullPage: false,
          });
        }

        await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
      }
    });
  }

  test('runs interactive simulator scenario switching and AHDM diagnostic pulse', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/simulator');

    await page.getByRole('button', { name: /Partial underground blockage/i }).click();
    await expect(
      page.getByRole('heading', { name: /UNDERGROUND BLOCKAGE SUSPECTED/i }),
    ).toBeVisible();

    await page.getByRole('button', { name: /Run diagnostic test/i }).click();
    await expect(page.getByText(/FLAP OPEN — PULSE INJECTED/i)).toBeVisible();
  });
});
