import { defineConfig, devices } from '@playwright/test';

/** Constrói o site com dados fictícios e testa a versão estática. */
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4329', channel: 'chrome' },
  projects: [
    { name: 'celular-360', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 360, height: 740 }, hasTouch: true } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
  ],
  webServer: {
    command: 'npx astro build && npx astro preview --port 4329',
    url: 'http://localhost:4329',
    timeout: 180_000,
    reuseExistingServer: false,
    env: {
      ASTRO_PREVIEW_BACKGROUND: '0', // o Playwright precisa do servidor em primeiro plano
      DADOS_DIR: 'tests/fixtures/dados', OUT_DIR: 'dist-e2e', INCLUIR_RASCUNHOS: '0',
      REPO_URL: 'https://github.com/exemplo/repo', CONTATO_URL: '', CF_ANALYTICS_TOKEN: '',
      GOATCOUNTER_URL: 'http://localhost:4329/contador', // simulado nos testes
    },
  },
});
