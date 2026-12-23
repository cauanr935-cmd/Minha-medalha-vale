import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const acessivel = async (page: import('@playwright/test').Page) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
};

test('o calendário identifica a edição anterior e filtra', async ({ page }) => {
  await page.goto('/calendario');
  await expect(page.getByText(/Datas da edição de 2026/)).toHaveCount(1);
  await expect(page.getByText('Datas ainda não conferidas neste site.')).toHaveCount(1);
  await acessivel(page);
  await page.getByLabel('Área').selectOption('fisica');
  await expect(page.getByRole('status')).toHaveText('1 olimpíada.');
  await expect(page.getByRole('link', { name: 'Site oficial da OBF' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Site oficial da OBMEP' })).toBeHidden();
});

test('a página da olimpíada mostra o guia conferido e só links no não conferido', async ({ page }) => {
  await page.goto('/olimpiadas/obf');
  await expect(page.getByRole('region', { name: 'Guia da OBF' })).toContainText('Público fictício.');
  await expect(page.getByRole('heading', { name: 'Onde é aceita' })).toBeVisible();
  await acessivel(page);
  await page.goto('/olimpiadas/obmep');
  const guia = page.getByRole('region', { name: 'Guia da OBMEP' });
  await expect(guia).toContainText('ainda não conferidas');
  await expect(guia).not.toContainText('Público fictício.');
  await expect(guia.getByRole('link', { name: 'Site oficial' })).toBeVisible();
});
