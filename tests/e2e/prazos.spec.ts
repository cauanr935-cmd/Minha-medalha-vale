import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Dados fictícios: a "ficticia" fica aberta de 01/01/2026 a 31/12/2099.
test('a página inicial mostra as inscrições abertas, com dias, horário e link oficial', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2099-12-30T10:00-03:00'));
  await page.goto('/');
  const abertas = page.getByRole('region', { name: 'Inscrições abertas agora' });
  await expect(abertas).toContainText('Termina amanhã, 31/12, às 23h59');
  await expect(abertas.getByRole('link', { name: /Inscrição oficial/ })).toHaveAttribute('href', 'https://exemplo.invalid/inscricao');
  await expect(page.getByRole('region', { name: 'Abrem em breve' })).toHaveCount(0);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});

test('antes de abrir, a universidade aparece em "Abrem em breve"', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2025-12-31T10:00-03:00'));
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Abrem em breve' })).toContainText('Abre em 01/01');
  await expect(page.getByText('Nenhuma inscrição aberta agora')).toBeVisible();
});

test('inscrição encerrada sai do destaque e fica recolhida', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2100-01-02T10:00-03:00'));
  await page.goto('/resultado#m=obmep.2025.o.1');
  await expect(page.getByTestId('resumo')).toHaveText('Nenhuma inscrição está aberta agora para as suas medalhas.');
  await expect(page.getByTestId('depois')).toContainText('Já encerrados:');
  await expect(page.getByRole('heading', { name: 'Inscrições abertas agora' })).toHaveCount(0);
  const encerradas = page.locator('details', { has: page.getByText(/^Inscrições encerradas \(/) }).first();
  await expect(encerradas.getByRole('heading', { level: 3 })).toHaveCount(0);
  await encerradas.locator('summary').first().click();
  await expect(encerradas.getByRole('heading', { level: 3 }).first()).toBeVisible();
});
