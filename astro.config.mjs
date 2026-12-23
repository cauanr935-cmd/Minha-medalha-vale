import { existsSync } from 'node:fs';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

if (existsSync('.env')) process.loadEnvFile('.env');

// "Achou um erro?" na publicação oficial funciona sem configurar nada. Cópias definem o próprio REPO_URL.
if (!process.env.REPO_URL && process.env.VERCEL_PROJECT_PRODUCTION_URL === 'minha-medalha-vale.vercel.app') {
  process.env.REPO_URL = 'https://github.com/cauanr935-cmd/Minha-medalha-vale';
}

export default defineConfig({
  // Endereço de produção: único lugar. SITE_URL substitui (outro domínio ou cópia do projeto).
  site: process.env.SITE_URL || 'https://minha-medalha-vale.vercel.app',
  outDir: process.env.OUT_DIR || 'dist',
  integrations: [react(), sitemap()],
  vite: { plugins: [tailwindcss()] },
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
