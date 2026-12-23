import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const resultado = '/resultado#m=obmep.2025.o.1,obf.2025.b.1';
const salvar = (page: Page, curso: string) =>
  page.getByRole('button', { name: new RegExp(`^Salvar no meu plano ?: ${curso}`) }).first().click();

test('sem cursos salvos, o plano explica o que fazer', async ({ page }) => {
  await page.goto('/plano');
  await expect(page.getByText('Seu plano está vazio.')).toBeVisible();
});

test('salva cursos, avisa do limite, marca documento e baixa o calendário', async ({ page }) => {
  await page.goto(resultado);
  for (const c of ['Computação Fictícia', 'Física Fictícia']) await salvar(page, c);
  await expect(page.getByRole('button', { name: /^✓ No meu plano ?: Física/ }).first()).toHaveAttribute('aria-pressed', 'true');

  // Um terceiro curso, como quem salvou antes de o limite mudar ou com outras medalhas.
  await page.evaluate(() => {
    const chave = 'minha-medalha-vale:plano:v1';
    const plano = JSON.parse(localStorage.getItem(chave)!);
    plano.cursos.push({ u: 'ficticia', c: 'exigente' });
    localStorage.setItem(chave, JSON.stringify(plano));
  });
  await page.goto('/plano');
  const u = page.getByRole('region', { name: /./ }).first();
  await expect(u.getByRole('alert')).toContainText('Você salvou 3 cursos');
  await expect(u).toContainText('Gratuita.');
  await u.getByLabel('Certificado fictício').check();

  const baixado = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar calendário (.ics)' }).click();
  expect(readFileSync(await (await baixado).path(), 'utf8')).toContain('TRIGGER:-P7D');

  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  await page.reload();
  await expect(page.getByLabel('Certificado fictício')).toBeChecked();
  await page.getByRole('button', { name: /^Remover.*Exigente/ }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('button', { name: 'Imprimir' })).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Principal' })).toBeHidden();
});

test('com a inscrição encerrada não há calendário', async ({ page }) => {
  await page.goto(resultado);
  await salvar(page, 'Física Fictícia');
  await page.clock.setFixedTime(new Date('2100-01-02T10:00-03:00'));
  await page.goto('/plano');
  await expect(page.getByText(/Inscrições encerradas em/)).toBeVisible();
  await expect(page.getByRole('button', { name: /calendário/ })).toHaveCount(0);
});
