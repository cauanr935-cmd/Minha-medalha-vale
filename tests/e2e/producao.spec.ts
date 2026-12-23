import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// O build destes testes usa o endereço padrão (SITE_URL vazio), como a publicação.
test('o build não aponta para localhost', () => {
  const arquivos = readdirSync('dist-e2e', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(html|xml|txt|json)$/.test(f));
  expect(arquivos.length).toBeGreaterThan(5);
  expect(arquivos.filter((f) => /localhost|127\.0\.0\.1/.test(readFileSync(join('dist-e2e', f), 'utf8')))).toEqual([]);
});

test('robots.txt aponta para o sitemap de produção', async ({ request }) => {
  const txt = await (await request.get('/robots.txt')).text();
  expect(txt).toContain('Sitemap: https://minha-medalha-vale.vercel.app/sitemap-index.xml');
});
