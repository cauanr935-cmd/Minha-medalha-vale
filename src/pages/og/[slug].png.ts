/** Imagem de compartilhamento de cada página, gerada no build. */
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { carregarSite } from '../../dados/carregar';

export function getStaticPaths() {
  const s = carregarSite();
  const paginas: [string, string][] = [
    ['inicio', 'Descubra onde suas medalhas entram'],
    ['resultado', 'Onde suas medalhas entram'],
    ['sobre-os-dados', 'Como a estimativa funciona'],
    ...s.universidades.map((d): [string, string] => [`universidades-${d.universidade.id}`, `Vagas olímpicas na ${d.universidade.sigla}`]),
    ...s.olimpiadas.map((o): [string, string] => [`olimpiadas-${o.id}`, `Onde a ${o.sigla} é aceita`]),
  ];
  return paginas.map(([slug, titulo]) => ({ params: { slug }, props: { titulo } }));
}

const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function quebrar(texto: string, max = 24): string[] {
  const linhas: string[] = [''];
  for (const p of texto.split(' ')) {
    const atual = linhas.at(-1)!;
    if (atual && atual.length + p.length >= max) linhas.push(p);
    else linhas[linhas.length - 1] = atual ? `${atual} ${p}` : p;
  }
  return linhas.slice(0, 4);
}

export const GET: APIRoute<{ titulo: string }> = async ({ props }) => {
  const linhas = quebrar(props.titulo)
    .map((l, i) => `<text x="80" y="${230 + i * 84}" font-size="68" fill="#fff">${escapar(l)}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="sans-serif" font-weight="700">
<rect width="1200" height="630" fill="#0b0d18"/><rect x="860" y="54" width="300" height="14" rx="7" fill="#c3ccd8"/>
<path d="M925 62h55l55 230h-35zM1040 62h55l-55 230h-35z" fill="#11798c"/><circle cx="1010" cy="375" r="112" fill="#f0bc3f" stroke="#fff3bd" stroke-width="12"/>
${linhas}<text x="80" y="560" font-size="34" fill="#c6ff3d">Minha Medalha Vale</text></svg>`;
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};
