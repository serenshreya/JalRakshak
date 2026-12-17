import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Phase 6 Admin & Expo QR Verification', () => {
  test('renders Admin Console auth gate without overflow or axe violations', async ({ page }) => {
    for (const width of [360, 1440] as const) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/admin');
      await page.waitForLoadState('networkidle');

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `Overflow at ${width}px on /admin`).toBe(false);

      const axe = await new AxeBuilder({ page }).analyze();
      const serious = axe.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(serious, `Axe violations at ${width}px on /admin`).toEqual([]);
    }
  });

  test('serves printable Expo QR handout with valid SVG', async ({ page, request }) => {
    const res = await request.get('/expo-qr.html');
    expect(res.status()).toBe(200);
    await page.goto('/expo-qr.html');
    await expect(page.locator('svg')).toBeVisible();
    await expect(page.getByRole('heading', { name: /JalRakshak/i })).toBeVisible();
  });
});
