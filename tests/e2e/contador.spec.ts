import { expect, test } from '@playwright/test';

test('cada navegador conta uma vez só e o rodapé mostra o total', async ({ page }) => {
  let contagens = 0;
  await page.route('**/contador/count?**', (r) => { contagens++; return r.fulfill({ status: 200, body: '' }); });
  await page.route('**/contador/counter/TOTAL.json', (r) => r.fulfill({ json: { count: '1,234' } }));

  await page.goto('/');
  await expect(page.getByTestId('acessos')).toHaveText('1.234 aparelhos já acessaram este site.');
  await page.goto('/sobre-os-dados');
  await page.reload();
  await expect(page.getByTestId('acessos')).toBeVisible();
  expect(contagens).toBe(1);
});
