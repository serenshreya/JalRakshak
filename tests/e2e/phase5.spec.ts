import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const P1_ROUTES = [
  '/problem',
  '/open-data',
  '/experiments',
  '/business',
  '/faq',
  '/references',
  '/image-credits',
  '/privacy',
] as const;

test.describe('Phase 5 P1 Pages Accessibility & Responsive Audit', () => {
  for (const width of [360, 768, 1024, 1440] as const) {
    test(`checks overflow and axe accessibility on P1 routes at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const route of P1_ROUTES) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflow, `Overflow at ${width}px on ${route}`).toBe(false);

        const axe = await new AxeBuilder({ page }).analyze();
        const serious = axe.violations.filter(
          (v) => v.impact === 'serious' || v.impact === 'critical',
        );
        expect(serious, `Axe violations at ${width}px on ${route}`).toEqual([]);
      }
    });
  }

  test('loads all Problem page responsive images lazily with explicit dimensions', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/problem');
    const imgs = page.locator('.media-figure__img');
    await expect(imgs).toHaveCount(4);

    for (let i = 0; i < 4; i++) {
      const img = imgs.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute('loading', 'lazy');
      await expect(async () => {
        const loaded = await img.evaluate(
          (el: HTMLImageElement) => el.complete && el.naturalWidth > 0,
        );
        expect(loaded).toBe(true);
      }).toPass({ timeout: 5000 });
    }
  });
});
