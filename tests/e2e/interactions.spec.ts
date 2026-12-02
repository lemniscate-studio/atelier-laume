import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const serious = (violations: { impact?: string | null }[]) =>
  violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');

test('menu mobile : ouverture, Échap, focus rendu (spec §8.3)', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'menu affiché seulement sur petit écran');
  await page.goto('/');
  const toggle = page.locator('.site-header__toggle');
  await toggle.click();
  const menu = page.locator('#menu');
  await expect(menu).toBeVisible();
  expect(serious((await new AxeBuilder({ page }).include('#menu').analyze()).violations)).toEqual(
    [],
  );
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();
});

test('coordonnées : un clic ouvre le message du prototype, Échap le ferme (ADR-005)', async ({
  page,
}) => {
  await page.goto('/contact/');
  const trigger = page.locator('main .study-button').first();
  await trigger.click();
  const dialog = page.locator('#study-dialog');
  await expect(dialog).toBeVisible();
  expect(
    serious((await new AxeBuilder({ page }).include('#study-dialog').analyze()).violations),
  ).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('filtres : lien courant marqué, liste filtrée (ADR-006)', async ({ page }) => {
  await page.goto('/projets/maisons/');
  const current = page.locator('.filter-nav [aria-current="page"]');
  await expect(current).toHaveAttribute('href', '/projets/maisons/');
  await expect(page.locator('.project-card')).not.toHaveCount(0);
});

test('carte cliquable seulement si le projet a une fiche (FE-005)', async ({ page }) => {
  await page.goto('/projets/');
  const links = page.locator('.project-card a');
  await expect(links).toHaveCount(6);
  await expect(page.locator('.project-card a[href="/projets/maison-sur-le-coteau/"]')).toHaveCount(
    1,
  );
});

test('aucun lien mailto: ni tel: (ADR-005)', async ({ page }) => {
  await page.goto('/contact/');
  await expect(page.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
});
