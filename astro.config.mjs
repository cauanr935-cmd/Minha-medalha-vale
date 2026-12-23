import { existsSync } from 'node:fs';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  // Endereço de produção: único lugar. SITE_URL substitui (outro domínio ou cópia do projeto).
  site: process.env.SITE_URL || 'https://minha-medalha-vale.vercel.app',
  outDir: process.env.OUT_DIR || 'dist',
  integrations: [react(), sitemap()],
  vite: { plugins: [tailwindcss()] },
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
