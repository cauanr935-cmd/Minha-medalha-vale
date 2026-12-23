import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pronto = (page: Page) => expect(page.locator('[data-pronto="true"]')).toBeVisible();

async function adicionar(page: Page, busca: string, premio: string, ano = '2025') {
  await page.getByRole('combobox', { name: 'Olimpíada' }).fill(busca);
  await page.getByRole('option').first().click();
  await page.getByLabel('Ano da edição').selectOption(ano);
  await page.getByRole('radio', { name: premio }).check();
  await page.getByRole('button', { name: 'Pendurar no cantinho' }).click();
}

async function tresMedalhas(page: Page) {
  await page.goto('/');
  await pronto(page);
  await page.getByRole('button', { name: 'Adicionar medalha' }).click();
  await adicionar(page, 'obmep', 'Ouro');
  await adicionar(page, 'obf', 'Bronze');
  await adicionar(page, 'canguru', 'Menção honrosa');
}

const medalhas = (page: Page) => page.getByRole('button', { name: /\. Editar$/ });
const semRolagemLateral = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test('adiciona 3 medalhas, vê o resultado, recarrega e mantém', async ({ page }) => {
  await tresMedalhas(page);
  await expect(medalhas(page)).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Ouro, OBMEP, 2025. Editar' })).toBeVisible();
  await semRolagemLateral(page);
  await page.reload();
  await pronto(page);
  await expect(medalhas(page)).toHaveCount(3);

  await page.getByRole('link', { name: 'Ver onde elas entram' }).click();
  await expect(page.getByTestId('resumo')).toHaveText('Você pode se inscrever agora em 2 cursos de 1 universidade.');
  await expect(page.getByText('Chance alta: você soma 340 pontos')).toBeVisible();
  await expect(page.getByTestId('rodape-estimativa')).toBeVisible();
  // Maior chance no topo; sem nota de corte por último, com a explicação.
  const grupos = await page.getByRole('heading', { level: 2 }).allInnerTexts();
  expect(grupos.filter((t) => /^(Inscrições|Abrem|Ainda sem)/.test(t))).toEqual(['Inscrições abertas agora', 'Ainda sem data publicada']);
  const titulos = await page.getByRole('region', { name: 'Inscrições abertas agora' }).getByRole('heading', { level: 3 }).allInnerTexts();
  const secoes = titulos.filter((t) => /^(Chance|Pode concorrer)/.test(t));
  expect(secoes[0]).toBe('Chance alta');
  expect(secoes.at(-1)).toBe('Pode concorrer');
  await expect(page.getByText('não quer dizer que você não tem chance').first()).toBeVisible();
  await semRolagemLateral(page);
  await page.getByText('Ver a conta').first().click();
  await expect(page.getByText('Medalhas na conta')).toBeVisible();
  await page.getByText(/por que não outros cursos\? \(1\)/).click();
  await expect(page.getByText(/faltam 700 pontos/)).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('resumo')).toContainText('2 cursos');
});

test('medalha idêntica pede confirmação; editar, remover e apagar tudo', async ({ page }) => {
  await page.goto('/');
  await pronto(page);
  await page.getByRole('button', { name: 'Adicionar medalha' }).click();
  await adicionar(page, 'obmpe', 'Ouro');
  await adicionar(page, 'obmep', 'Ouro');
  await expect(page.getByText('Você já tem essa medalha')).toBeVisible();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(medalhas(page)).toHaveCount(1);
  await medalhas(page).first().click();
  await page.getByRole('radio', { name: 'Prata' }).check();
  await page.getByRole('button', { name: 'Salvar' }).click();
  await medalhas(page).first().click();
  await page.getByRole('button', { name: 'Remover' }).click();
  await expect(medalhas(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Adicionar medalha' }).click();
  await adicionar(page, 'obf', 'Ouro');
  await page.getByRole('button', { name: 'Apagar tudo' }).click();
  await page.getByRole('button', { name: 'Sim, apagar' }).click();
  await page.reload();
  await pronto(page);
  await expect(medalhas(page)).toHaveCount(0);
});

test('link compartilhado não apaga as medalhas salvas e sai da URL', async ({ page }) => {
  await tresMedalhas(page);
  await page.goto('/resultado#m=obf.2024.o.1');
  await expect(page.getByText('medalhas de um link compartilhado')).toBeVisible();
  await expect(page.getByTestId('resumo')).toContainText('2 cursos de 1 universidade');
  expect(page.url()).not.toContain('#');
  await page.reload();
  await expect(page.getByText('medalhas de um link compartilhado')).toBeVisible();
  await page.getByRole('button', { name: 'Ver o meu resultado' }).click();
  await expect(page.getByTestId('resumo')).toContainText('2 cursos de 1 universidade');
});

test('medalha não reconhecida e não aceita aparecem no quadro e em "não contaram"', async ({ page }) => {
  await page.goto('/');
  await pronto(page);
  await page.getByRole('button', { name: 'Adicionar medalha' }).click();
  await page.getByRole('combobox', { name: 'Olimpíada' }).fill('Olimpiada do Bairro');
  await page.getByRole('option', { name: 'Não achei a minha' }).click();
  await page.getByRole('radio', { name: 'Ouro' }).check();
  await page.getByRole('button', { name: 'Pendurar no cantinho' }).click();
  await adicionar(page, 'mandacaru', 'Prata');
  await expect(medalhas(page)).toHaveCount(2);
  await page.getByRole('link', { name: 'Ver onde elas entram' }).click();
  const secao = page.getByRole('region', { name: 'Medalhas que não contaram' });
  await expect(secao).toContainText('Olimpiada do Bairro');
  await expect(secao).toContainText('A Mandacaru não aparece em nenhum edital que conferimos até agora.');
  await expect(secao.getByRole('link', { name: 'Sugerir a inclusão' })).toBeVisible();
});

test('aviso de edital antigo, sem data projetada', async ({ page }) => {
  await page.goto('/resultado#m=obmep.2025.o.1');
  await expect(page.getByText('Estimativa baseada no edital de 2026.').first()).toBeVisible();
  const antiga = page.getByRole('region', { name: 'UAX' });
  await expect(antiga).toContainText('Data de inscrição ainda não publicada');
  await expect(antiga).toContainText('No ano passado foi de 06/01/2026 a 12/01/2026.');
  await antiga.getByText('Ver a conta').click();
  await expect(antiga.getByText('Estimativa baseada no edital de 2026.')).toHaveCount(2);
  await page.getByLabel('Só inscrições abertas').check();
  await expect(antiga).toHaveCount(0);
});

test('fluxo completo só com o teclado', async ({ page }) => {
  await page.goto('/');
  await pronto(page);
  const tabAte = async (nome: string | RegExp, papel: 'button' | 'link' | 'radio') => {
    const alvo = page.getByRole(papel, { name: nome });
    for (let i = 0; i < 40; i++) {
      if (await alvo.evaluate((e) => e === document.activeElement)) return;
      await page.keyboard.press('Tab');
    }
    throw new Error(`não alcançou ${nome} com Tab`);
  };
  await tabAte('Adicionar medalha', 'button');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('combobox', { name: 'Olimpíada' })).toBeFocused();
  await page.keyboard.type('obmep');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab'); // ano
  await page.keyboard.press('Tab'); // grupo de prêmios (primeiro: Ouro)
  await page.keyboard.press('Space');
  await tabAte('Pendurar no cantinho', 'button');
  await page.keyboard.press('Enter');
  await expect(medalhas(page)).toHaveCount(1);
  await expect(page.getByRole('combobox', { name: 'Olimpíada' })).toBeFocused();
  await tabAte('Ver onde ela entra', 'link');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('resumo')).toContainText('1 curso de 1 universidade');
  await page.getByText('Ver a conta').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Medalhas na conta')).toBeVisible();
});

test('nenhuma requisição de rede leva dados das medalhas', async ({ page }) => {
  const pedidos: string[] = [];
  page.on('request', (r) => pedidos.push(`${r.method()} ${r.url()} ${r.postData() ?? ''} ${r.headers()['referer'] ?? ''}`));
  await tresMedalhas(page);
  await page.getByRole('link', { name: 'Ver onde elas entram' }).click();
  await expect(page.getByTestId('resumo')).toBeVisible();
  await page.goto('/resultado#m=obf.2024.o.1');
  await expect(page.getByTestId('resumo')).toBeVisible();
  expect(pedidos.length).toBeGreaterThan(3);
  for (const p of pedidos) {
    expect(p.startsWith('GET http://localhost:4329') || p.startsWith('GET blob:') || p.startsWith('GET data:'), p).toBe(true);
    expect(p).not.toMatch(/obmep|obf|canguru|ouro|bronze|[#?]m=/i);
  }
});

test('gera a imagem 1080×1920', async ({ page }) => {
  await page.addInitScript(() => Object.assign(navigator, { canShare: undefined }));
  await tresMedalhas(page);
  await page.getByRole('link', { name: 'Ver onde elas entram' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Compartilhar imagem' }).click(),
  ]);
  const caminho = test.info().outputPath('medalhas.png');
  await download.saveAs(caminho);
  const { readFileSync } = await import('node:fs');
  const png = readFileSync(caminho);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1920]);
});

test('acessibilidade: sem violações WCAG AA', async ({ page }) => {
  const conferir = async (onde: string) => {
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(r.violations.map((v) => `${onde}: ${v.id} ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  };
  await tresMedalhas(page);
  await page.getByRole('combobox', { name: 'Olimpíada' }).fill('ob');
  await conferir('início com formulário');
  await page.goto('/resultado');
  await expect(page.getByTestId('resumo')).toBeVisible();
  await page.getByText('Ver a conta').first().click();
  await page.getByText(/por que não outros cursos/).click();
  await conferir('resultado');
});
