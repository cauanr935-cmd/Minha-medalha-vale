import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function imaginar(page: Page, sigla: string, premio: string) {
  const form = page.getByRole('form', { name: 'Imaginar uma medalha' });
  await form.getByRole('combobox').fill(sigla);
  await page.getByRole('option', { name: new RegExp(`^${sigla}\\b`) }).first().click();
  await form.getByLabel(premio, { exact: true }).check();
  await form.getByRole('button', { name: 'Imaginar esta medalha' }).click();
}

test('quem não tem medalha simula uma, e nada é gravado', async ({ page }) => {
  await page.goto('/e-se');
  await expect(page.locator('[data-pronto="true"]')).toBeVisible();
  await imaginar(page, 'OBF', 'Ouro');
  await expect(page.getByText(/cursos? novos? e 0 cursos mudam de faixa/)).toBeVisible();
  await expect(page.getByRole('button', { name: /^E se: Ouro, OBF.*Tirar da simulação/ })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('minha-medalha-vale:v1'))).toBeNull();

  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  await page.reload();
  await expect(page.getByRole('button', { name: /^E se:/ })).toHaveCount(0);
});

test('com medalha real, não aceita imaginar uma pior da mesma edição', async ({ page }) => {
  const real = JSON.stringify({ medalhas: [{ id: 'a', olimpiadaId: 'obf', ano: 2026, premio: 'ouro', ensinoMedio: true }], escolaPublica: 'nao-dizer' });
  await page.goto('/e-se');
  await page.evaluate((v) => localStorage.setItem('minha-medalha-vale:v1', v), real);
  await page.reload();
  await expect(page.locator('[data-pronto="true"]')).toBeVisible();
  await imaginar(page, 'OBF', 'Bronze');
  await expect(page.getByRole('alert')).toContainText('Você já tem Ouro');
  expect(await page.evaluate(() => localStorage.getItem('minha-medalha-vale:v1'))).toBe(real);
});

test('a busca inversa lista o que vale para o curso', async ({ page }) => {
  await page.goto('/e-se');
  await page.getByLabel('Nome do curso').fill('física');
  await expect(page.getByRole('article', { name: /o que vale mais/ }).first()).toContainText('OBF');
});
