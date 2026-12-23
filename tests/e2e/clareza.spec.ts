import { expect, test } from '@playwright/test';

const resultado = '/resultado#m=obmep.2025.o.1,obf.2025.b.1';

test('filtros ficam na URL e voltam depois de recarregar', async ({ page }) => {
  await page.goto(resultado);
  await page.getByLabel('Buscar curso').fill('computação');
  await expect(page).toHaveURL(/\?busca=computa/);
  await expect(page.getByRole('heading', { name: 'Por onde começar' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel('Buscar curso')).toHaveValue('computação');
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Computação Fictícia']);
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(page.getByRole('heading', { name: 'Por onde começar' })).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
});

test('o aviso de edital anterior aparece uma vez só no topo', async ({ page }) => {
  await page.goto(resultado);
  await expect(page.getByText(/estimativa baseada no edital de 2026/)).toHaveCount(1);
});

test('o formulário não oferece a edição que ainda não tem resultado', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-pronto="true"]')).toBeVisible();
  await page.getByRole('button', { name: 'Adicionar medalha' }).click();
  const anos = await page.getByLabel('Ano da edição').locator('option').allInnerTexts();
  expect(anos[0]).toBe('2026');
  expect(anos).not.toContain('2027');
});

test('página inexistente leva aos caminhos principais', async ({ page }) => {
  const r = await page.goto('/nao-existe');
  expect(r!.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página não existe');
  await expect(page.getByRole('main').getByRole('link', { name: 'Universidades' })).toBeVisible();
});

test('a lista de olimpíadas tem busca', async ({ page }) => {
  await page.goto('/olimpiadas');
  await page.getByLabel('Buscar por sigla ou nome').fill('canguru');
  await expect(page.getByRole('link', { name: 'Canguru', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'OBMEP', exact: true })).toBeHidden();
});
