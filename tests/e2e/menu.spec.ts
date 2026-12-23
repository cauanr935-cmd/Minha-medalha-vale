import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('o menu começa fechado, abre, leva às páginas e fecha com Esc', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('navigation', { name: 'Principal' });
  const botao = page.getByRole('button', { name: 'Menu' });
  await expect(menu).toBeHidden();
  await botao.click();
  await expect(menu.getByRole('link')).toHaveCount(7);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await botao.press('Enter');
  await menu.getByRole('link', { name: 'Calendário' }).click();
  await expect(page).toHaveURL(/\/calendario/);
  await botao.click();
  await expect(menu.getByRole('link', { name: 'Calendário' })).toHaveAttribute('aria-current', 'page');
});
