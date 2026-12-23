/**
 * Desenho das medalhas em SVG, usado na tela e na imagem exportada.
 * Os modelos em `modelos.ts` foram redesenhados e simplificados a partir de fotos das medalhas
 * reais; as olimpíadas sem foto usam um desenho genérico da área. Sem dependência de React.
 */
import type { Olimpiada } from '../motor/esquema';
import type { Medalha } from '../motor/tipos';
import { MODELOS } from './modelos';

type Area = Olimpiada['area'] | 'desconhecida';
type Forma = 'circulo' | 'hexagono' | 'octogono' | 'arco';
type Motivo = 'pi' | 'orbita' | 'atomo' | 'anel' | 'dna' | 'circuito' | 'frasco' | 'coluna' | 'balao' | 'salto' | 'estrela';
type Estilo = { forma: Forma; motivo: Motivo; fita: string; listra: string };

const POR_AREA: Record<Area, Estilo> = {
  matematica: { forma: 'circulo', motivo: 'pi', fita: '#2456c9', listra: '#ffffff' },
  fisica: { forma: 'circulo', motivo: 'atomo', fita: '#6b35b5', listra: '#ffd84d' },
  quimica: { forma: 'hexagono', motivo: 'anel', fita: '#0d7a5c', listra: '#ffffff' },
  biologia: { forma: 'circulo', motivo: 'dna', fita: '#3f7a17', listra: '#e8f7a0' },
  informatica: { forma: 'octogono', motivo: 'circuito', fita: '#0b6e7d', listra: '#7ff0e0' },
  astronomia: { forma: 'circulo', motivo: 'orbita', fita: '#232c78', listra: '#ffd84d' },
  humanas: { forma: 'arco', motivo: 'coluna', fita: '#a83f24', listra: '#ffe2b8' },
  linguagens: { forma: 'arco', motivo: 'balao', fita: '#a82460', listra: '#ffffff' },
  ciencias: { forma: 'circulo', motivo: 'frasco', fita: '#8a5a00', listra: '#ffffff' },
  outra: { forma: 'circulo', motivo: 'estrela', fita: '#4a5270', listra: '#c6ff3d' },
  desconhecida: { forma: 'circulo', motivo: 'estrela', fita: '#4a5270', listra: '#ffffff' },
};

export const estiloDa = (o?: Olimpiada): Estilo => POR_AREA[o?.area ?? 'desconhecida'];

/** claro, médio, escuro e gravação. */
const METAIS = {
  ouro: ['#fff3bd', '#f0bc3f', '#a86f12', '#4a2f00'],
  prata: ['#ffffff', '#c3ccd8', '#76839a', '#202938'],
  bronze: ['#ffd7b0', '#cd854c', '#7c4420', '#361a06'],
} as const;

const FORMAS: Record<Forma, string> = {
  circulo: 'M0-84A84 84 0 1 1 0 84A84 84 0 1 1 0-84Z',
  hexagono: 'M0-90L78-45V45L0 90L-78 45V-45Z',
  octogono: 'M-36-84H36L84-36V36L36 84H-36L-84 36V-36Z',
  arco: 'M-72 84V-12C-72-58-40-86 0-86S72-58 72-12V84Z',
};

/** Traços centrados em (0,0), cabendo em cerca de 64×44. */
const MOTIVOS: Record<Motivo, string> = {
  pi: '<path d="M-24-10Q-19-17-9-17H26M-9-17Q-9 8-21 18M10-17Q8 17 23 16"/>',
  orbita: '<circle r="11"/><ellipse rx="31" ry="11" transform="rotate(-20)"/><path d="M-26-18v9m-4.5-4.5h9M25 12v9m-4.5-4.5h9" stroke-width="3"/>',
  atomo: '<ellipse rx="30" ry="10"/><ellipse rx="30" ry="10" transform="rotate(60)"/><ellipse rx="30" ry="10" transform="rotate(120)"/><circle r="4" stroke-width="7"/>',
  anel: '<path d="M0-18L16-9V9L0 18L-16 9V-9ZM16-9L30-17M-16 9L-30 17"/><circle r="7"/>',
  dna: '<path d="M-30-14C-15-14-15 14 0 14S15-14 30-14M-30 14C-15 14-15-14 0-14S15 14 30 14"/><path d="M-22-8V8M-8-8V8M8-8V8M22-8V8" stroke-width="3"/>',
  circuito: '<rect x="-15" y="-15" width="30" height="30" rx="4"/><path d="M-15-7H-30M-15 7H-30M15-7H30M15 7H30M-7-15V-23M7-15V-23M-7 15V23M7 15V23" stroke-width="3.5"/>',
  frasco: '<path d="M-9-22H9M-6-22V-6L-22 18Q-24 22-19 22H19Q24 22 22 18L6-6V-22M-14 8H14"/><circle cx="3" cy="15" r="1.5"/>',
  coluna: '<path d="M-24-20H24M-19-13H19M-19 15H19M-25 22H25M-12-13V15M0-13V15M12-13V15"/>',
  balao: '<path d="M-28-20H28V12H0L-12 23V12H-28ZM-17-9H17M-17 1H7"/>',
  salto: '<path d="M-31 18Q-5-42 24 6" stroke-dasharray="7 7"/><circle cx="26" cy="12" r="6"/><path d="M-33 24H33"/>',
  estrela: '<path d="M0-24L7-7L25-6L11 5L15 23L0 13L-15 23L-11 5L-25-6L-7-7Z"/>',
};

export const escapar = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Texto centrado que se comprime para caber na largura dada. */
function texto(conteudo: string, y: number, tamanho: number, cor: string, largura: number, extra = '') {
  const aperta = conteudo.length * tamanho * 0.8 > largura;
  return `<text x="0" y="${y}" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="700" font-size="${tamanho}" fill="${cor}"${
    aperta ? ` textLength="${largura}" lengthAdjust="spacingAndGlyphs"` : ''}${extra}>${escapar(conteudo)}</text>`;
}

const tamanhoDaSigla = (s: string) => (s.length <= 4 ? 30 : s.length <= 6 ? 24 : s.length <= 9 ? 19 : 15);

export type OpcoesArte = {
  /** Prefixo único dos gradientes dentro do documento. */
  id: string;
  /** CSS extra (fonte embutida), necessário quando o SVG vira imagem. */
  css?: string;
};

export const nomeDaMedalha = (m: Medalha, o?: Olimpiada) => o?.sigla ?? m.nomeLivre ?? 'Olimpíada';

/** SVG 200×300: fita presa no topo e a peça embaixo. */
export function svgMedalha(m: Medalha, o: Olimpiada | undefined, { id, css }: OpcoesArte): string {
  const e = estiloDa(o);
  const nome = nomeDaMedalha(m, o);
  const sigla = nome.length > 18 ? `${nome.slice(0, 16)}…` : nome;
  const abre = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" width="400" height="600" aria-hidden="true" focusable="false">${css ? `<style>${css}</style>` : ''}`;

  const modelo = o ? MODELOS[o.id] : undefined;
  if (modelo && (m.premio !== 'participacao') && (m.premio !== 'mencao' || modelo.mencaoEhMedalha)) {
    return abre + desenharModelo(modelo, m, id) + '</svg>';
  }

  if (m.premio === 'mencao' || m.premio === 'participacao') {
    return `${abre}<path d="M45 0H155V268L100 236L45 268Z" fill="${e.fita}"/>
<path d="M57 0V250M143 0V250" stroke="${e.listra}" stroke-width="3" stroke-dasharray="6 5" fill="none" opacity=".75"/>
<g transform="translate(100 112)" fill="none" stroke="${e.listra}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${MOTIVOS[e.motivo]}</g>
<g transform="translate(100 0)">${texto(sigla, 173, tamanhoDaSigla(sigla) * 0.8, '#fff', 76)}${texto(String(m.ano), 196, 15, '#fff', 76)}${texto(m.premio === 'mencao' ? 'MENÇÃO' : 'PARTICIPOU', 217, 10, '#fff', 76)}</g></svg>`;
  }

  const [claro, medio, escuro, grava] = METAIS[m.premio];
  const forma = FORMAS[e.forma];
  const fita = (pontos: string, meio: string, giro: number) =>
    `<path d="${pontos}" fill="${e.fita}"/><g transform="translate(${meio}) rotate(${giro})">${
      texto(`${sigla} · ${m.ano}`, 4, 11, e.listra, 100)}</g>`;

  return `${abre}<defs>
<linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${claro}"/><stop offset=".45" stop-color="${medio}"/><stop offset="1" stop-color="${escuro}"/></linearGradient>
<linearGradient id="${id}b" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${claro}"/><stop offset=".5" stop-color="${medio}"/><stop offset="1" stop-color="${escuro}"/></linearGradient>
<clipPath id="${id}c"><path d="${forma}"/></clipPath></defs>
${fita('M36 0H76L112 124H86Z', '78 62', 73)}${fita('M124 0H164L114 124H88Z', '122 62', -73)}
<rect x="86" y="112" width="28" height="22" rx="9" fill="none" stroke="url(#${id}a)" stroke-width="7"/>
<g transform="translate(100 207)">
<path d="${forma}" fill="url(#${id}a)" stroke="${escuro}" stroke-width="2"/>
<path d="${forma}" transform="scale(.86)" fill="url(#${id}b)" stroke="${claro}" stroke-width="2"/>
<g transform="translate(0 -26)" fill="none" stroke="${grava}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${MOTIVOS[e.motivo]}</g>
${texto(sigla, 27, tamanhoDaSigla(sigla), grava, 112)}${texto(String(m.ano), 52, 17, grava, 90)}
<g clip-path="url(#${id}c)"><path d="M-90 30L30-90H62L-90 62Z" fill="#fff" opacity=".22"/></g></g></svg>`;
}

/** Metade da fita em V: da largura 40 no topo à largura 26 na argola, dividida em listras. */
function alca(cores: string[], espelhar: boolean) {
  const n = cores.length;
  return `<g${espelhar ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}>${cores.map((cor, i) =>
    `<path d="M${36 + (40 * i) / n} 0H${36 + (40 * (i + 1)) / n + 0.4}L${86 + (26 * (i + 1)) / n + 0.4} 124H${86 + (26 * i) / n}Z" fill="${cor}"/>`).join('')}</g>`;
}

function desenharModelo(modelo: (typeof MODELOS)[string], m: Medalha, id: string) {
  const premio = m.premio === 'participacao' ? 'mencao' : m.premio;
  const metal = METAIS[premio === 'mencao' ? 'prata' : premio];
  const [claro, medio, escuro, grava] = metal;
  const fita = modelo.fita(premio);
  const degrade = fita.degrade
    ? `<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="124" gradientUnits="userSpaceOnUse">${fita.degrade.map((cor, i, t) =>
      `<stop offset="${i / (t.length - 1)}" stop-color="${cor}"/>`).join('')}</linearGradient>`
    : '';
  const cores = fita.degrade ? [`url(#${id}f)`] : fita.listras!;
  const escrita = fita.texto
    ? [['78 62', 73], ['122 62', -73]].map(([meio, giro]) =>
      `<g transform="translate(${meio}) rotate(${giro})">${texto(fita.texto!, 4, 10, fita.corDoTexto ?? '#fff', 100)}</g>`).join('')
    : '';
  const peca = modelo.peca({
    id, premio, ano: m.ano, claro, medio, escuro, grava, metal: `url(#${id}a)`, relevo: `url(#${id}b)`, texto,
  });
  return `<defs>${degrade}
<linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${claro}"/><stop offset=".45" stop-color="${medio}"/><stop offset="1" stop-color="${escuro}"/></linearGradient>
<linearGradient id="${id}b" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${claro}"/><stop offset=".5" stop-color="${medio}"/><stop offset="1" stop-color="${escuro}"/></linearGradient></defs>
${alca(cores, false)}${alca(cores, true)}${escrita}
<rect x="86" y="112" width="28" height="22" rx="7" fill="none" stroke="url(#${id}a)" stroke-width="7"/>
<g transform="translate(100 207)">${peca}</g>`;
}
