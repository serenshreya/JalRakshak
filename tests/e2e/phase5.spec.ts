import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const P1_ROUTES = [
  '/problem',
  '/open-data',
  '/experiments',
  '/business',
  '/faq',
  '/references',
  '/privacy',
] as const;

test.describe('Phase 5 P1 Pages Accessibility & Responsive Audit', () => {
  for (const width of [360, 1440] as const) {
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
});
