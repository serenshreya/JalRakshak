import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const VIEWPORTS = [360, 768, 1024, 1440] as const;
const PHASE4_ROUTES = ['/build-and-cost', '/judges'] as const;

test.describe('Phase 4 Expo & Hardware Pages Audit', () => {
  for (const width of VIEWPORTS) {
    test(`checks overflow and axe accessibility on Phase 4 routes at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });

      for (const route of PHASE4_ROUTES) {
        await page.goto(route);
        await page.waitForLoadState('networkidle');

        const overflowLight = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflowLight, `Overflow at ${width}px light on ${route}`).toBe(false);

        const axeLight = await new AxeBuilder({ page }).analyze();
        const seriousLight = axeLight.violations.filter(
          (v) => v.impact === 'serious' || v.impact === 'critical',
        );
        expect(seriousLight, `Axe violations at ${width}px light on ${route}`).toEqual([]);

        await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
        const axeDark = await new AxeBuilder({ page }).analyze();
        const seriousDark = axeDark.violations.filter(
          (v) => v.impact === 'serious' || v.impact === 'critical',
        );
        expect(seriousDark, `Axe violations at ${width}px dark on ${route}`).toEqual([]);

        await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
      }
    });
  }
});
