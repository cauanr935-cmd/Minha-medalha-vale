import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const paginas = ['/universidades', '/olimpiadas', '/universidades/ficticia', '/universidades/antiga', '/olimpiadas/obmep', '/olimpiadas/mandacaru', '/sobre-os-dados'];

for (const rota of paginas) {
  test(`${rota}: título, metadados, sem rolagem lateral e sem violações`, async ({ page, request }) => {
    await page.goto(rota);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.title()).toContain('Minha Medalha Vale');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{30,}/);
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    const imagem = await request.get(new URL(og!).pathname);
    expect(imagem.headers()['content-type']).toBe('image/png');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    if (page.viewportSize()!.width < 640) { // tabelas de pontos empilhadas, sem rolagem própria
      expect(await page.evaluate(() => [...document.querySelectorAll('table')].filter((t) => t.scrollWidth > t.parentElement!.clientWidth).length)).toBe(0);
    }
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}

test('sitemap lista as páginas de conteúdo', async ({ request }) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  for (const p of ['/universidades/ficticia', '/olimpiadas/obmep', '/sobre-os-dados']) expect(xml).toContain(p);
});

test('nada de Be My Mentor, promessa ou porcentagem', async ({ page }) => {
  for (const rota of ['/', '/resultado#m=obmep.2025.o.1', ...paginas]) {
    await page.goto(rota);
    await page.waitForLoadState('networkidle');
    const html = await page.content();
    expect(html).not.toMatch(/be\s*my\s*mentor|bemymentor|vaga garantida|você vai passar|\d+\s*% de chance/i);
  }
});
