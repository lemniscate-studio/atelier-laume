import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ROUTES } from './routes';

for (const route of ROUTES) {
  test.describe(route, () => {
    test('noindex en meta et en en-tête (SEO-002)', async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow',
      );
    });

    test('axe : 0 violation serious ou critical (A11Y-003)', async ({ page }) => {
      await page.goto(route);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual(
        [],
      );
    });

    test('aucune violation de CSP (SEC-001)', async ({ page }) => {
      const violations: string[] = [];
      page.on(
        'console',
        (m) => /Content.Security.Policy/i.test(m.text()) && violations.push(m.text()),
      );
      await page.goto(route, { waitUntil: 'networkidle' });
      expect(violations).toEqual([]);
    });

    test('contenu lisible sans JavaScript (ERR-001)', async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(route);
      await expect(page.locator('h1')).toBeVisible();
      await context.close();
    });
  });
}

test('robots.txt autorise l’exploration, aucun sitemap (ADR-003)', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain('Allow: /');
  expect((await request.get('/sitemap-index.xml')).status()).toBe(404);
});
