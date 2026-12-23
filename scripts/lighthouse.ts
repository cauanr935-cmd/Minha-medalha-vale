/**
 * Lighthouse mobile (meta: 95 ou mais em desempenho e acessibilidade).
 * Mede a versão com os rascunhos, que é a mais pesada, servida com gzip como na hospedagem.
 */
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const pasta = resolve('dist-lighthouse');
execSync('npx astro build', { stdio: 'ignore', env: { ...process.env, INCLUIR_RASCUNHOS: '1', OUT_DIR: 'dist-lighthouse' } });

const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.xml': 'application/xml',
};
const servidor = createServer((req, res) => {
  let arquivo = join(pasta, decodeURIComponent(new URL(req.url!, 'http://x').pathname));
  if (!arquivo.startsWith(pasta)) return void res.writeHead(403).end();
  if (existsSync(arquivo) && statSync(arquivo).isDirectory()) arquivo = join(arquivo, 'index.html');
  if (!existsSync(arquivo)) return void res.writeHead(404).end();
  res.writeHead(200, {
    'content-type': TIPOS[extname(arquivo)] ?? 'application/octet-stream',
    'content-encoding': 'gzip',
    'cache-control': 'public, max-age=3600',
  });
  res.end(gzipSync(readFileSync(arquivo)));
});
await new Promise<void>((ok) => servidor.listen(4331, ok));

const chrome = await launch({ chromeFlags: ['--headless=new'] });
let falhou = false;
try {
  const rotas = ['/', '/resultado#m=obmep.2025.o.1,obf.2024.b.1,obq.2025.p.1', '/universidades/unesp', '/olimpiadas/obmep', '/plano', '/e-se', '/calendario'];
  for (const rota of rotas) {
    const r = await lighthouse(`http://localhost:4331${rota}`, {
      port: chrome.port, onlyCategories: ['performance', 'accessibility'], output: 'json', logLevel: 'error',
    });
    const c = r!.lhr.categories;
    const notas = [c.performance!.score!, c.accessibility!.score!].map((n) => Math.round(n * 100));
    console.log(`${rota.split('#')[0]}: desempenho ${notas[0]}, acessibilidade ${notas[1]}`);
    if (notas.some((n) => n < 95)) {
      falhou = true;
      for (const a of Object.values(r!.lhr.audits)) {
        if (a.score !== null && a.score < 0.9) console.log(`   ${a.id}: ${a.displayValue ?? a.title}`);
      }
    }
  }
} finally {
  chrome.kill();
  servidor.close();
}
process.exit(falhou ? 1 : 0);
