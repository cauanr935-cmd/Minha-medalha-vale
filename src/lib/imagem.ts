/** Imagem 1080×1920 para compartilhar: o cantinho e os totais. Sem nome e sem faixas (spec, seção 3.3). */
import fonteTitulo from '@fontsource/unbounded/files/unbounded-latin-700-normal.woff2?url';
import type { Olimpiada } from '../motor/esquema';
import type { Medalha } from '../motor/tipos';
import { svgMedalha } from './arte';

const L = 1080;
const A = 1920;
const TITULO = 'Unbounded, system-ui, sans-serif';
const LIMA = '#c6ff3d';

/** SVG usado como imagem não enxerga as fontes da página: a fonte vai embutida. */
async function cssDaFonte(): Promise<string> {
  const bytes = new Uint8Array(await (await fetch(fonteTitulo)).arrayBuffer());
  let binario = '';
  for (const b of bytes) binario += String.fromCharCode(b);
  return `@font-face{font-family:Unbounded;font-weight:700;src:url(data:font/woff2;base64,${btoa(binario)}) format("woff2")}`;
}

async function carregar(svg: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  return img;
}

function brilho(c: CanvasRenderingContext2D, x: number, y: number, raio: number, cor: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, raio);
  g.addColorStop(0, cor);
  g.addColorStop(1, 'transparent');
  c.fillStyle = g;
  c.fillRect(0, 0, L, A);
}

export async function gerarImagem(
  medalhas: Medalha[], porId: Map<string, Olimpiada>, totais: { universidades: number; cursos: number },
): Promise<Blob> {
  await document.fonts.load(`700 40px ${TITULO}`);
  const css = await cssDaFonte();
  const artes = await Promise.all(medalhas.map((m, i) =>
    carregar(svgMedalha(m, m.olimpiadaId ? porId.get(m.olimpiadaId) : undefined, { id: `m${i}`, css }))));

  const tela = document.createElement('canvas');
  tela.width = L;
  tela.height = A;
  const c = tela.getContext('2d')!;
  c.fillStyle = '#0b0d18';
  c.fillRect(0, 0, L, A);
  brilho(c, L / 2, 700, 900, '#2b3466');
  brilho(c, 0, 0, 700, '#3a2a6b80');
  brilho(c, L, A, 800, '#1f5a4a80');

  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.fillStyle = LIMA;
  c.font = `700 40px ${TITULO}`;
  c.fillText('MEU CANTINHO', L / 2, 150);
  c.fillStyle = '#fff';
  c.font = `700 96px ${TITULO}`;
  c.fillText('de medalhas', L / 2, 260, L - 100);

  const n = medalhas.length;
  const colunas = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : n <= 20 ? 4 : n <= 35 ? 5 : 6;
  const linhas = Math.ceil(n / colunas);
  const topo = 330;
  const alto = 1130;
  const celulaL = 1000 / colunas;
  const altura = Math.min(celulaL * 1.45, alto / linhas - 24, 660);
  const largura = altura / 1.5;
  const passo = altura + 24;
  const inicio = topo + (alto - passo * linhas) / 2;

  for (let linha = 0; linha < linhas; linha++) {
    const y = inicio + passo * linha;
    const trilho = c.createLinearGradient(0, y - 8, 0, y + 8);
    trilho.addColorStop(0, '#f4f6ff');
    trilho.addColorStop(1, '#5a628a');
    c.fillStyle = trilho;
    c.beginPath();
    c.roundRect(40, y - 8, L - 80, 14, 7);
    c.fill();

    const daLinha = artes.slice(linha * colunas, (linha + 1) * colunas);
    daLinha.forEach((arte, i) => {
      const x = L / 2 + (i - (daLinha.length - 1) / 2) * celulaL - largura / 2;
      c.save();
      c.shadowColor = '#000c';
      c.shadowBlur = 36;
      c.shadowOffsetY = 18;
      c.drawImage(arte, x, y, largura, altura);
      c.restore();
    });
  }

  const numero = (valor: number, rotulo: string, x: number) => {
    c.fillStyle = LIMA;
    c.font = `700 150px ${TITULO}`;
    c.fillText(String(valor), x, 1640, 460);
    c.fillStyle = '#fff';
    c.font = `700 36px ${TITULO}`;
    c.fillText(rotulo, x, 1700, 460);
  };
  numero(totais.universidades, totais.universidades === 1 ? 'universidade' : 'universidades', L * 0.27);
  numero(totais.cursos, totais.cursos === 1 ? 'curso' : 'cursos', L * 0.73);
  c.fillStyle = '#b4b9d6';
  c.font = `700 30px ${TITULO}`;
  c.fillText('onde posso concorrer a vagas olímpicas', L / 2, 1780, L - 100);
  c.fillStyle = '#fff';
  c.font = `700 32px ${TITULO}`;
  c.fillText(`Minha Medalha Vale · ${location.host}`, L / 2, 1860, L - 100);
  return new Promise((ok, falha) => tela.toBlob((b) => (b ? ok(b) : falha(new Error('sem imagem'))), 'image/png'));
}
