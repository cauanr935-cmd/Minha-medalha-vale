/**
 * Um modelo por olimpíada com foto de referência: fita e peça. A peça é desenhada com o centro
 * em (0,0) e raio de cerca de 84. Redesenho simplificado, sem patrocinadores.
 * OBB, OBL, OBN e Ibero-americana de Matemática ainda não têm foto.
 */

export type Premiacao = 'ouro' | 'prata' | 'bronze' | 'mencao';
type Fita = { listras?: string[]; degrade?: string[]; texto?: string; corDoTexto?: string };
type Ferramentas = {
  id: string; premio: Premiacao; ano: number;
  claro: string; medio: string; escuro: string; grava: string; metal: string; relevo: string;
  texto: (conteudo: string, y: number, tamanho: number, cor: string, largura: number) => string;
};
export type Modelo = { mencaoEhMedalha?: boolean; fita: (p: Premiacao) => Fita; peca: (f: Ferramentas) => string };

const AZUL = ['#1b2fb0'];
const BRASIL = ['#10803c', '#10803c', '#ffd91f', '#ffd91f'];
const porPremio = (ouro: Fita, prata: Fita, bronze: Fita) => (p: Premiacao): Fita =>
  (p === 'ouro' ? ouro : p === 'bronze' ? bronze : prata);

const disco = (f: Ferramentas, r = 84) =>
  `<circle r="${r}" fill="${f.metal}" stroke="${f.escuro}" stroke-width="2"/><circle r="${r - 9}" fill="${f.relevo}" stroke="${f.claro}" stroke-width="2"/>`;
const forma = (f: Ferramentas, d: string) =>
  `<path d="${d}" fill="${f.metal}" stroke="${f.escuro}" stroke-width="2.5" stroke-linejoin="round"/>`;
const em = (x: number, y: number, conteudo: string, extra = '') => `<g transform="translate(${x} ${y})${extra}">${conteudo}</g>`;

/** Texto acompanhando a borda, por cima ou por baixo. */
function arco(f: Ferramentas, conteudo: string, r: number, embaixo: boolean, cor: string, tamanho = 9) {
  const id = `${f.id}t${embaixo ? 'b' : 'c'}${r}`;
  return `<path id="${id}" d="M${-r} 0A${r} ${r} 0 0 ${embaixo ? 0 : 1} ${r} 0" fill="none"/>
<text font-family="Unbounded, sans-serif" font-weight="700" font-size="${tamanho}" fill="${cor}" text-anchor="middle"><textPath href="#${id}" startOffset="50%" textLength="${Math.min(conteudo.length * tamanho * 0.74, r * 2.8).toFixed(0)}" lengthAdjust="spacingAndGlyphs">${conteudo}</textPath></text>`;
}

/** Contorno ondulado ou denteado. */
function estrela(pontas: number, r1: number, r2: number) {
  return Array.from({ length: pontas * 2 }, (_, i) => {
    const r = i % 2 ? r2 : r1;
    const a = (i / (pontas * 2)) * Math.PI * 2 - Math.PI / 2;
    return `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  }).join('') + 'Z';
}

/** Dois ramos de louro subindo de baixo. */
function louros(r: number, cor: string, folhas = 9, ate = 150) {
  let s = '';
  for (let i = 0; i < folhas; i++) {
    const a = 14 + (i / (folhas - 1)) * (ate - 14);
    for (const lado of [1, -1]) {
      s += `<g transform="rotate(${a * lado}) translate(0 ${r})"><ellipse rx="3" ry="8" transform="rotate(${52 * lado})" cy="-3" fill="${cor}"/><ellipse rx="3" ry="8" transform="rotate(${-118 * lado})" cy="-5" fill="${cor}"/></g>`;
    }
  }
  return s;
}

const aneis = (lista: [number, number, number, string][]) => lista.map(([x, y, r, cor]) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#0006" stroke-width="6.5"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${cor}" stroke-width="4.5"/>`).join('');

const mapa = (f: Ferramentas) =>
  `<path d="M-22-50L-6-55 2-46 18-49 24-38 44-33 55-20 45-6 41 12 28 23 21 40 4 55-6 45 0 31-14 24-17 8-36 5-51-8-55-22-40-27-36-42Z" fill="none" stroke="${f.grava}" stroke-width="2" opacity=".55" stroke-linejoin="round"/>`;

function engrenagem(x: number, y: number, r: number, cor: string) {
  return em(x, y, `<path d="${estrela(8, r * 1.35, r)}" fill="${cor}" stroke="${cor}" stroke-width="2.5" stroke-linejoin="round"/><circle r="${r * 0.4}" fill="#fff"/>`);
}

/** Lâmpada de pontos, com raios. */
function lampada(cor: string) {
  const bulbo = Array.from({ length: 22 }, (_, i) => {
    const a = (-55 - (i / 21) * 290) * (Math.PI / 180) + Math.PI;
    return `<circle cx="${(18 + 25 * Math.sin(a)).toFixed(1)}" cy="${(-24 + 25 * Math.cos(a)).toFixed(1)}" r="2.6"/>`;
  }).join('');
  const raios = Array.from({ length: 11 }, (_, i) =>
    `<path transform="rotate(${-110 + i * 22} 18 -24)" d="M18-54V-65" stroke="${cor}" stroke-width="2.4" stroke-dasharray="2.5 2.5"/>`).join('');
  return `<g fill="${cor}">${bulbo}<path d="M8 2H28V7H8ZM9 10H27V15H9ZM12 18H24V22H12Z"/>${raios}</g>`;
}

const hexagono = (x: number, y: number, r: number) =>
  `M${x} ${y - r}L${x + r * 0.87} ${y - r / 2}V${y + r / 2}L${x} ${y + r}L${x - r * 0.87} ${y + r / 2}V${y - r / 2}Z`;

/** Símbolo da OBMEP, vetorizado da logo oficial (altura 100, centrado na origem). */
const LOGO_OBMEP = 'M-18.8 49.9L-19.2 49.9L-19.5 49.6L-22.5 23.2L-22.6 22.9L-23.2 23.1L-26.5 24.1L-26.9 24.0L-27.2 23.6L-27.1 21.8L-24.8 21.1L-20.3 20.0L-19.8 20.2L-18.4 34.5L-16.3 49.2L-16.6 49.6ZM11.9 42.3L9.2 42.4L8.7 41.7L15.8 12.2L15.5 12.1L9.4 12.9L9.1 12.4L9.7 10.1L10.2 9.6L11.4 9.4L20.4 8.3L20.8 8.7L16.0 28.1L13.2 41.5L12.7 42.2ZM-15.2 32.5L-15.8 32.6L-17.6 31.2L-17.6 30.9L3.1 19.6L3.2 19.5L1.8 18.2L-4.9 12.6L-4.1 11.5L-3.7 11.3L-3.3 11.5L6.3 19.8L6.4 20.2L-8.6 28.6ZM-21.5 17.3L-23.0 17.4L-40.0 16.1L-40.0 15.5L-24.0 0.1L-21.1 -3.6L-19.9 -6.2L-19.7 -8.3L-20.1 -10.5L-21.3 -12.2L-22.8 -13.3L-25.2 -13.8L-27.3 -13.6L-30.1 -12.7L-32.6 -11.1L-32.9 -11.4L-32.6 -12.2L-31.8 -14.5L-30.8 -15.2L-27.5 -16.4L-24.6 -16.6L-22.0 -16.2L-19.5 -15.0L-17.8 -13.4L-16.9 -11.6L-16.3 -9.3L-16.5 -6.5L-17.4 -3.6L-18.9 -1.3L-20.8 1.1L-24.1 4.4L-34.2 13.8L-33.6 14.0L-20.7 14.6L-20.4 15.0ZM23.0 6.7L20.0 6.8L17.2 6.2L13.9 4.8L13.1 4.2L12.9 3.6L14.0 1.5L14.3 1.4L15.9 2.7L18.3 3.8L21.2 4.3L23.3 4.1L24.7 3.6L26.4 2.5L27.8 1.2L28.8 -0.3L29.6 -2.1L30.0 -3.8L30.0 -6.2L29.3 -7.9L28.0 -9.2L26.6 -9.9L25.1 -10.3L22.5 -10.3L22.1 -11.0L34.2 -21.6L34.2 -21.8L33.9 -21.9L28.8 -22.6L23.1 -23.4L22.9 -23.7L23.7 -25.3L24.3 -25.8L39.7 -23.6L40.1 -23.2L27.4 -12.2L27.4 -12.0L30.3 -10.7L32.3 -8.6L33.0 -7.1L33.3 -5.4L33.1 -2.8L31.7 0.9L29.4 3.8L28.4 4.6L26.2 5.9ZM-4.1 1.5L-6.2 1.5L-7.5 0.9L-8.6 -0.7L-9.2 -3.0L-9.2 -6.0L-8.6 -9.1L-7.4 -11.2L-6.6 -11.9L-5.8 -12.1L-3.7 -12.1L-2.5 -11.4L-1.5 -9.9L-0.9 -7.5L-1.1 -3.4L-1.7 -1.1L-2.6 0.5ZM-4.8 0.1L-4.0 -0.5L-3.5 -1.5L-3.0 -4.6L-3.0 -7.5L-3.2 -9.1L-3.6 -10.1L-4.3 -10.7L-5.2 -10.7L-6.0 -10.2L-6.6 -9.1L-7.1 -6.5L-7.1 -3.0L-6.9 -1.5L-6.5 -0.5L-5.6 0.1ZM-12.7 -16.5L-14.0 -16.6L-14.5 -17.7L-14.2 -18.0L-2.7 -19.2L-3.6 -21.2L-3.5 -21.7L-2.4 -21.6L-0.7 -18.1L-0.7 -17.8ZM-25.2 -23.0L-29.1 -23.1L-31.6 -24.0L-34.2 -25.9L-36.0 -28.4L-37.5 -32.3L-38.0 -36.6L-37.5 -41.3L-36.2 -44.7L-35.7 -44.9L-33.4 -45.0L-33.0 -44.7L-34.6 -41.3L-35.3 -38.2L-35.3 -34.9L-34.4 -31.6L-33.3 -29.6L-32.2 -28.3L-30.8 -27.2L-29.1 -26.5L-26.7 -26.1L-25.0 -26.2L-23.6 -26.7L-21.7 -27.9L-20.2 -29.6L-19.4 -31.6L-19.0 -34.3L-19.3 -36.8L-20.3 -40.6L-19.9 -40.7L-14.4 -37.4L-5.6 -32.3L-4.7 -32.0L-6.5 -46.8L-6.0 -47.2L-3.9 -47.0L-1.6 -26.7L-1.9 -26.6L-12.1 -32.8L-16.6 -35.1L-16.5 -31.2L-17.1 -28.8L-18.0 -27.1L-19.4 -25.5L-21.1 -24.3L-23.4 -23.3ZM4.1 -25.3L3.4 -25.2L2.4 -25.8L2.0 -26.5L1.9 -27.3L2.1 -27.9L5.0 -31.6L5.8 -33.3L7.6 -47.4L7.3 -47.7L3.8 -47.7L1.4 -47.1L1.5 -47.6L2.6 -48.8L4.0 -49.7L5.7 -50.0L24.5 -49.9L24.5 -47.8L24.3 -47.6L18.2 -47.7L17.8 -47.4L17.1 -35.7L17.4 -32.0L18.0 -30.4L18.8 -29.3L19.8 -28.6L21.0 -28.1L22.5 -28.2L23.9 -28.6L22.9 -27.1L22.1 -26.3L21.0 -25.6L19.6 -25.4L18.6 -25.6L17.8 -26.3L16.8 -27.7L16.2 -29.0L15.8 -31.2L15.7 -34.1L16.8 -47.6L8.6 -47.6L7.2 -34.3L6.2 -28.6L5.6 -26.5L5.1 -25.9ZM30.5 -27.9L28.8 -27.7L28.7 -28.2L35.2 -45.3L26.8 -45.3L26.8 -46.4L27.2 -46.7L37.2 -46.7L37.4 -46.4L30.8 -28.0Z';

export const MODELOS: Record<string, Modelo> = {
  // 2025: recortada no contorno do símbolo, com plaqueta embaixo; fita em arco-íris.
  obmep: {
    fita: () => ({ degrade: ['#d7262f', '#1565b0', '#1c8a4c', '#c9d92b'], texto: 'OBMEP · IMPA' }),
    peca: (f) => {
      // O traço grosso em volta do símbolo faz o recorte; o miolo liga as partes.
      const simbolo = (traco: string, largura: number) =>
        `<path fill="${traco}" stroke="${traco}" stroke-width="${largura}" stroke-linejoin="round" d="${LOGO_OBMEP}"/>`;
      const miolo = 'M-30-30L-4-38L26-36L30 0L18 34L-8 40L-20 10L-32 2Z';
      const base = 'M-58 56H58L66 84H-66Z';
      return `<g transform="translate(0 -14) scale(1.45)">${simbolo(f.escuro, 17)}<path d="${miolo}" fill="${f.escuro}" stroke="${f.escuro}" stroke-width="9" stroke-linejoin="round"/>
${simbolo(f.metal, 13)}<path d="${miolo}" fill="${f.metal}" stroke="${f.metal}" stroke-width="5" stroke-linejoin="round"/>
<path fill="${f.grava}" fill-rule="evenodd" d="${LOGO_OBMEP}"/></g>
<path d="${base}" fill="${f.metal}" stroke="${f.escuro}" stroke-width="2.5" stroke-linejoin="round"/>
${f.texto(`OBMEP ${f.ano}`, 76, 14, f.grava, 108)}`;
    },
  },
  // Disco com círculos de vários tamanhos; fita azul estampada.
  obm: {
    fita: () => ({ listras: ['#14409a'], texto: '◯ ○ ◯ ○ ◯', corDoTexto: '#ffffffaa' }),
    peca: (f) => `${disco(f)}<g fill="${f.relevo}" stroke="${f.grava}" stroke-width="3" opacity=".85">
${[[-26, -30, 33], [30, -38, 21], [44, 4, 19], [14, 8, 11], [-52, 18, 15], [-20, 28, 22], [26, 42, 27], [-14, 62, 9], [4, -62, 8], [59, -16, 8]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${(r! * 0.62).toFixed(1)}" stroke-width="1.5"/>`).join('')}</g>
<rect x="-33" y="-20" width="66" height="38" rx="8" fill="${f.claro}" stroke="${f.grava}" stroke-width="2"/>${f.texto('OBM', 0, 17, f.grava, 56)}${f.texto(String(f.ano), 14, 11, f.grava, 50)}`,
  },
  // Mapa do Brasil e cinco anéis coloridos entrelaçados; fita verde e amarela.
  obf: {
    fita: () => ({ listras: BRASIL }),
    peca: (f) => `${disco(f)}${mapa(f)}${aneis([[0, -38, 23, '#d32f2f'], [30, -16, 23, '#e88aa6'], [19, 18, 23, '#203a8f'], [-19, 18, 23, '#1d7a43'], [-30, -16, 23, '#e6d44a']])}
<g stroke="${f.claro}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${f.texto('OBF', -1, 20, f.grava, 56)}</g>${f.texto('Olimpíada Brasileira', 57, 8, f.grava, 112)}${f.texto(`de Física · ${f.ano}`, 68, 8, f.grava, 92)}`,
  },
  // Mapa do Brasil, anéis em espiral crescente e o nome na borda; fita verde e amarela.
  obfep: {
    fita: () => ({ listras: [...BRASIL, ...BRASIL] }),
    peca: (f) => `${disco(f)}${mapa(f)}${arco(f, 'OLIMPÍADA BRASILEIRA DE FÍSICA', 68, false, f.grava, 8)}
${aneis([[-2, -20, 27, '#1d8a4a'], [23, 8, 13, '#f2cf1f'], [20, 28, 12, '#d32f2f'], [4, 41, 11, '#c2408a'], [-13, 44, 10, '#6a3fa0'], [-26, 36, 9, '#1c6fc4']])}
${f.texto('OBFEP', -15, 11, f.grava, 40)}${em(-2, 0, f.texto(String(f.ano), 68, 12, f.grava, 60))}`,
  },
  // Hexágonos entrelaçados e o nome em volta; fita branca com bordas escuras.
  obq: {
    fita: () => ({ listras: ['#111827', '#f8f8f4', '#f8f8f4', '#f8f8f4', '#f8f8f4', '#f8f8f4', '#111827'], texto: 'QUÍMICA · BRASIL', corDoTexto: '#1d2c6b' }),
    peca: (f) => `${disco(f)}${arco(f, 'OLIMPÍADA BRASILEIRA', 63, false, f.grava)}${arco(f, 'DE QUÍMICA', 70, true, f.grava, 10)}
<g fill="none" stroke="${f.grava}" stroke-width="4"><path d="${hexagono(-28, -4, 16) + hexagono(0, -4, 16) + hexagono(28, -4, 16) + hexagono(-14, 19, 16) + hexagono(14, 19, 16)}"/></g>${f.texto(String(f.ano), -30, 15, f.grava, 60)}`,
  },
  // Lâmpada formada por pontos; fita azul.
  obi: {
    mencaoEhMedalha: true,
    fita: () => ({ listras: AZUL }),
    peca: (f) => `${disco(f)}${em(0, -2, lampada(f.grava))}${em(-35, 6, f.texto('OBI', 16, 26, f.grava, 60))}
${em(0, 0, f.texto('OLIMPÍADA BRASILEIRA', 45, 8, f.grava, 112))}${f.texto(`DE INFORMÁTICA ${f.ano}`, 57, 8, f.grava, 104)}
${f.premio === 'mencao' ? `<rect x="-60" y="-32" width="52" height="24" rx="4" fill="${f.claro}" stroke="${f.grava}"/>${em(-34, 0, f.texto('MENÇÃO', -21, 7, f.grava, 44) + f.texto('HONROSA', -12, 7, f.grava, 44))}` : ''}`,
  },
  // Perfil de uma cabeça com engrenagens; cada metal tem sua cor de fita.
  onc: {
    fita: porPremio({ listras: ['#ffb81c'] }, { listras: ['#eef0f4'] }, { listras: ['#b3132b'] }),
    peca: (f) => `${disco(f)}<path d="M-14 24C-18 12-30 16-32 8L-30 2-38 0-35-5-46-10-33-27C-36-56-12-70 10-66C36-62 46-40 38-20C32-6 24 0 24 18" fill="none" stroke="${f.grava}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
<g fill="${f.grava}">${[[-6, -42, 9], [17, -37, 11], [5, -18, 8]].map(([x, y, r]) => `<path d="${estrela(9, r! + 4, r!)}" transform="translate(${x} ${y})"/><circle cx="${x}" cy="${y}" r="${r! * 0.4}" fill="${f.claro}"/>`).join('')}</g>
${f.texto('OLIMPÍADA NACIONAL', 41, 9, f.grava, 112)}${f.texto('DE CIÊNCIAS', 53, 9, f.grava, 90)}${f.texto(String(f.ano), 68, 12, f.grava, 60)}`,
  },
  // Coroa de louros com miolo branco e engrenagens coloridas; menção é a roseta de mérito.
  obr: {
    mencaoEhMedalha: true,
    fita: () => ({ listras: AZUL }),
    peca: (f) => (f.premio === 'mencao'
      ? `<path d="M-44 30L-62 86L-38 76L-26 92L-6 44ZM44 30L62 86L38 76L26 92L6 44Z" fill="${f.metal}" stroke="${f.escuro}" stroke-width="2"/>
${forma(f, estrela(30, 66, 60))}<circle r="48" fill="${f.relevo}" stroke="${f.grava}" stroke-width="2"/>${arco(f, 'MERITUM', 32, false, f.grava, 12)}${f.texto('OBR', 16, 26, f.grava, 72)}${f.texto(String(f.ano), 34, 10, f.grava, 50)}`
      : `<circle r="70" fill="${f.metal}" stroke="${f.escuro}" stroke-width="2"/>${louros(75, f.medio, 11, 162)}<path d="M-12 72L12 86M12 72L-12 86" stroke="${f.medio}" stroke-width="5"/>
<circle r="58" fill="#fbfbf8" stroke="${f.escuro}" stroke-width="2"/>${arco(f, 'OLIMPÍADA BRASILEIRA DE ROBÓTICA', 46, false, '#222', 7)}
${engrenagem(-19, -13, 10, '#1d9be0')}${engrenagem(2, -21, 10, '#2aa84a')}${engrenagem(21, -11, 9, '#f4c20d')}${engrenagem(22, 17, 8, '#d93025')}${engrenagem(6, 28, 5, '#8a8f98')}${engrenagem(-5, 37, 4, '#e8772e')}
<g stroke="#fbfbf8" stroke-width="4" paint-order="stroke">${f.texto('OBR', 10, 22, '#222', 56)}</g>${f.texto(String(f.ano), 50, 9, '#222', 44)}`),
  },
  // Placa retangular em mosaico de triângulos, com esmalte preto; fita preta.
  onhb: {
    fita: () => ({ listras: ['#77728f', '#1d1a26', '#1d1a26', '#1d1a26', '#1d1a26', '#1d1a26', '#77728f'] }),
    peca: (f) => `${forma(f, 'M-60-80H-30L-24-92H24L30-80H60V88H-60Z')}
<path d="M-52-72H-18L-35-42ZM-1-42L16-72L33-42ZM33-42L52-72V-42ZM-35-42H-1L-18-12ZM16-12L33-42L52-12Z" fill="#1a1622"/>
<path d="M-52-72H52M-52-42H52M-52-12H52M-52 48H52M-52-72L17 84M-18-72L52 80M16-72L52 8M52-72L-18 84M16-72L-52 80M-18-72L-52 0M-52-72V80M52-72V80" fill="none" stroke="${f.claro}" stroke-width="2"/>
<rect x="-60" y="6" width="120" height="42" fill="${f.relevo}" stroke="${f.escuro}"/>
${f.texto('OLIMPÍADA NACIONAL', 19, 8, f.grava, 110)}${f.texto('EM HISTÓRIA DO BRASIL', 30, 8, f.grava, 110)}${f.texto(String(f.ano), 43, 10, f.grava, 50)}`,
  },
  // Disco de acrílico com louros, estrela na cor da premiação e a órbita.
  oba: {
    fita: porPremio({ listras: ['#ffd51f', '#ffd51f', '#ffd51f', '#ffd51f', '#1f9a4a', '#ffd51f'] },
      { listras: ['#eef0f4', '#eef0f4', '#eef0f4', '#eef0f4', '#f28c28', '#1c9fd9'] },
      { listras: ['#d32f2f', '#d32f2f', '#d32f2f', '#d32f2f', '#fff', '#d32f2f'] }),
    peca: (f) => {
      const [fundo, cor] = f.premio === 'ouro' ? ['#fff3b0', '#e8ac00'] : f.premio === 'bronze' ? ['#ffd9d2', '#d9442f'] : ['#eef1f5', '#9aa4b3'];
      return `<circle r="86" fill="#f4fbff" fill-opacity=".93" stroke="#fff" stroke-width="3"/>${louros(72, cor, 10, 160)}
<path d="${estrela(5, 72, 37)}" fill="${fundo}" stroke="${cor}" stroke-width="2"/>${f.texto('OBA', 8, 30, '#1089c9', 100)}
<ellipse rx="54" ry="13" cy="-4" transform="rotate(-24)" fill="none" stroke="#f29a1f" stroke-width="4" stroke-dasharray="130 40"/>
${f.texto(f.premio === 'mencao' ? 'MENÇÃO' : f.premio.toUpperCase(), -40, 9, '#333', 60)}${f.texto('ASTRONOMIA E', 24, 6.5, '#1089c9', 74)}${f.texto('ASTRONÁUTICA', 33, 6.5, '#1089c9', 74)}${f.texto(String(f.ano), 60, 13, '#333', 60)}`;
    },
  },
  // Aro vazado com o canguru saltando e a placa "Brasil"; fita verde e amarela.
  canguru: {
    mencaoEhMedalha: true,
    fita: () => ({ listras: ['#ffd91f', '#ffd91f', '#10803c', '#10803c'] }),
    peca: (f) => `<circle r="74" fill="none" stroke="${f.metal}" stroke-width="22"/><circle r="85" fill="none" stroke="${f.escuro}" stroke-width="2"/><circle r="63" fill="none" stroke="${f.escuro}" stroke-width="2"/>
${arco(f, 'CANGURU DE MATEMÁTICA', 70, false, f.grava, 9)}
<path d="M-66 56C-40 58-24 40-16 20C-10 0 4-8 20-12C30-16 32-30 40-34L40-48L45-37L52-48L51-32C62-28 66-22 62-17L48-18C46-6 40 4 30 8L44 22L38 26L24 14C16 20 14 26 14 30L30 46L48 44L48 52L24 54L2 32C-10 26-14 32-22 42C-34 56-50 64-66 56Z" fill="${f.metal}" stroke="${f.escuro}" stroke-width="2.5" stroke-linejoin="round"/>
<g transform="translate(30 66) rotate(-24)"><rect x="-29" y="-14" width="58" height="27" rx="3" fill="${f.relevo}" stroke="${f.escuro}"/>${f.texto('BRASIL', -2, 9, f.grava, 48)}${f.texto(String(f.ano), 9, 9, f.grava, 40)}</g>`,
  },
  // Engrenagem com setas e a faixa do nome; fita branca com ondas azul e verde.
  obecon: {
    fita: () => ({ listras: ['#1d3fb5', '#f6f7fb', '#1f9a6a', '#f6f7fb', '#1d3fb5'] }),
    peca: (f) => `${forma(f, estrela(10, 88, 74))}<circle r="62" fill="${f.relevo}" stroke="${f.grava}" stroke-width="3"/><circle r="46" fill="none" stroke="${f.grava}" stroke-width="2"/>
<rect x="-74" y="-16" width="148" height="34" rx="6" fill="${f.metal}" stroke="${f.grava}" stroke-width="2"/>${f.texto('OBECON', 7, 19, f.grava, 128)}${f.texto(String(f.ano), 38, 12, f.grava, 60)}<path d="M-22-28L-6-40L4-32L22-46M12-46H22V-36" fill="none" stroke="${f.grava}" stroke-width="4"/>`,
  },
  // Disco liso com o nome em azul, louros e quatro pontos coloridos.
  obg: {
    fita: porPremio({ listras: ['#142a7a'] }, { listras: ['#1f4fa8'] }, { listras: ['#d9b23a', '#f4dc7a', '#c99a1f'] }),
    peca: (f) => `${disco(f)}${louros(66, f.escuro, 6, 66)}${f.texto('OBG', 2, 28, '#14307a', 96)}${f.texto('OLIMPÍADA BRASILEIRA', 18, 7, '#14307a', 100)}${f.texto('DE GEOGRAFIA', 29, 7, '#14307a', 74)}${f.texto(String(f.ano), 45, 12, '#14307a', 60)}
${f.texto('✦', -30, 22, '#1f9a4a', 30)}${[['#14307a', -18], ['#1c7fd0', -6], ['#f2a81f', 6], ['#1f9a4a', 18]].map(([c, x]) => `<circle cx="${x}" cy="62" r="5" fill="${c}"/>`).join('')}`,
  },
  // Borda rendada com monograma entre louros; fita branca e verde.
  op: {
    fita: () => ({ listras: ['#f4f4ee', '#1f6b45', '#f4f4ee'] }),
    peca: (f) => `${forma(f, estrela(12, 90, 72))}${Array.from({ length: 12 }, (_, i) => `<circle cy="-70" r="7" transform="rotate(${i * 30 + 15})" fill="${f.relevo}" stroke="${f.escuro}"/>`).join('')}
<circle r="57" fill="${f.relevo}" stroke="${f.grava}" stroke-width="2"/>${louros(45, f.grava, 8, 138)}${f.texto('OP', 10, 34, f.grava, 70)}${f.texto(String(f.ano), 30, 10, f.grava, 50)}`,
  },
  // Disco com o traço colorido; cada metal tem sua fita.
  imo: {
    fita: porPremio({ listras: ['#e8742a', '#c8261c', '#c8261c'], texto: 'IMO' }, { listras: ['#8ab82a', '#2f7a1f', '#2f7a1f'], texto: 'IMO' }, { listras: ['#d9c63a', '#1f3fa8', '#1f3fa8'], texto: 'IMO' }),
    peca: (f) => `${disco(f)}${arco(f, 'INTERNATIONAL MATHEMATICAL', 62, false, f.grava, 7.5)}${arco(f, `OLYMPIAD ${f.ano}`, 68, true, f.grava, 9)}
<g fill="none" stroke-width="5" stroke-linecap="round"><path d="M-30-12C-26-40 8-48 26-32" stroke="#d93025"/><path d="M-24-6C-18-30 8-36 22-24" stroke="#f4b400"/><path d="M-18 0C-12-18 6-24 20-16" stroke="#1a8f4c"/><path d="M26-32C40-16 24-2 10-6" stroke="#1d5fc4"/></g>${f.texto('IMO', 30, 28, f.grava, 80)}`,
  },
  // Placa estrelada de oito lados com a montanha; fita verde-escura.
  ipho: {
    fita: () => ({ listras: ['#0f4a35'] }),
    peca: (f) => `${forma(f, estrela(8, 92, 78))}<path d="${estrela(4, 74, 74)}" fill="${f.relevo}" stroke="${f.grava}" stroke-width="2"/><circle r="56" fill="${f.metal}" stroke="${f.grava}"/>
${arco(f, 'INTERNATIONAL PHYSICS', 44, false, f.grava, 6.5)}<path d="M-30 2L-8-26L2-16L10-22L32 2" fill="none" stroke="${f.grava}" stroke-width="3.5" stroke-linejoin="round"/>${f.texto('IPhO', 24, 22, f.grava, 76)}${f.texto(String(f.ano), 40, 9, f.grava, 46)}`,
  },
  // Órbitas concêntricas com planetas; fita laranja.
  ioaa: {
    fita: () => ({ listras: ['#e0662a'] }),
    peca: (f) => `${disco(f)}${arco(f, 'ASTRONOMY AND ASTROPHYSICS', 65, false, f.grava, 7.5)}${arco(f, `IOAA · ${f.ano}`, 70, true, f.grava, 10)}
<g fill="none" stroke="${f.grava}" stroke-width="1.8"><circle r="57"/><circle r="44"/><circle r="31"/></g><g fill="${f.grava}"><circle cx="-40" cy="-18" r="4"/><circle cx="27" cy="-35" r="4"/><circle cx="44" cy="2" r="4"/><circle cx="-22" cy="38" r="4"/><circle cx="31" cy="0" r="3"/></g>
<circle r="20" fill="none" stroke="${f.grava}" stroke-width="3"/><path d="M-11-5Q0-14 11-5M-8 3H8M-8 3V12M8 3V12" fill="none" stroke="${f.grava}" stroke-width="3"/>`,
  },
  // Aro aberto com asas e uma coluna de vidro no meio; fita azul.
  icho: {
    fita: () => ({ listras: ['#1d52c4'], texto: `IChO ${'·'} CHEMISTRY` }),
    peca: (f) => `<circle r="66" fill="none" stroke="${f.metal}" stroke-width="22"/><circle r="77" fill="none" stroke="${f.escuro}" stroke-width="2"/>
<g fill="#dfe8f6" stroke="#7d8db0" stroke-width="1.5">${[0, 1, 2, 3].map((i) => [1, -1].map((l) => `<path transform="scale(${l} 1) rotate(${i * 17} 6 -40)" d="M8-44Q34-72 62-62Q38-52 12-36Z"/>`).join('')).join('')}<rect x="-8" y="-56" width="16" height="132" rx="8"/></g>
<rect x="-40" y="4" width="80" height="34" rx="5" fill="${f.relevo}" stroke="${f.grava}"/>${f.texto('IChO', 21, 15, f.grava, 70)}${f.texto(String(f.ano), 34, 9, f.grava, 46)}`,
  },
  // Estrela de oito pontas com o pássaro; fita branca.
  ioi: {
    fita: () => ({ listras: ['#e9e6dc', '#f8f7f2', '#f8f7f2', '#f8f7f2', '#e9e6dc'] }),
    peca: (f) => `${forma(f, estrela(8, 94, 76))}<circle r="64" fill="${f.relevo}" stroke="${f.grava}" stroke-width="2"/>
<g fill="none" stroke="${f.grava}" stroke-width="3.5" stroke-linecap="round"><path d="M-36-36V10M36-36V10M0-30V8M-6-30L6-34"/><path d="M-4-6C-22-4-28-20-24-34C-18-22-10-20-2-18M4-6C22-4 28-20 24-34C18-22 10-20 2-18"/></g>${f.texto('IOI', 32, 22, f.grava, 60)}${f.texto(String(f.ano), 47, 10, f.grava, 50)}`,
  },
  // Disco chapado com três estrelas e a borda escrita.
  oibf: {
    fita: porPremio({ listras: ['#f2b51f'] }, { listras: ['#cfd5df'] }, { listras: ['#b3132f'] }),
    peca: (f) => `${disco(f)}${arco(f, 'IBERO-AMERICANA DE FÍSICA', 71, true, f.grava, 8)}${f.texto('★ ★ ★', -44, 13, f.grava, 66)}
<path d="M-30-18Q0-46 30-18M-24-12Q0-34 24-12" fill="none" stroke="${f.grava}" stroke-width="2"/>${f.texto('OIbF', 18, 27, '#14509a', 96)}${f.texto(String(f.ano), 37, 11, f.grava, 50)}`,
  },
  // Balão de laboratório e um ramo de louro; fita verde e amarela.
  oiaq: {
    fita: () => ({ listras: BRASIL }),
    peca: (f) => `${disco(f)}${louros(62, f.grava, 7, 90)}<g fill="none" stroke="${f.grava}" stroke-width="3.5" stroke-linejoin="round"><path d="M-33-22H-23M-31-22V-2A17 17 0 1 0-25-2V-22"/></g><g fill="${f.grava}"><circle cx="-32" cy="14" r="2.5"/><circle cx="-24" cy="20" r="2"/><circle cx="-25" cy="9" r="1.5"/></g>
${em(14, 0, f.texto('OIAQ', -22, 17, f.grava, 62))}${em(16, 0, f.texto('IBERO-AMERICANA', -6, 6, f.grava, 58) + f.texto('DE QUÍMICA', 4, 6, f.grava, 44) + f.texto(String(f.ano), 18, 10, f.grava, 40))}`,
  },
  // Contorno em flor; fita azul.
  ibo: {
    fita: () => ({ listras: ['#2f63c9', '#8fb0ea', '#2f63c9'] }),
    peca: (f) => `${[0, 60, 120, 180, 240, 300].map((a) => `<circle cy="-52" r="33" transform="rotate(${a})" fill="${f.metal}" stroke="${f.escuro}" stroke-width="2"/>`).join('')}<circle r="50" fill="${f.relevo}" stroke="${f.grava}" stroke-width="2"/>${f.texto('IBO', 8, 27, f.grava, 74)}${f.texto(String(f.ano), 30, 11, f.grava, 50)}`,
  },
  // Globo com a América Latina; fita verde.
  oiab: {
    fita: () => ({ listras: ['#1fd36a'] }),
    peca: (f) => `${disco(f)}<circle r="52" fill="none" stroke="${f.grava}" stroke-width="2"/><path d="M0-52V52M-52 0H52M-45-26H45M-45 26H45" stroke="${f.grava}" opacity=".45"/>
<path d="M-30-36L-14-30-8-20 6-18 22-8 14 6 8 22-2 40-6 20-12 6-20-2-14-14-28-24Z" fill="#1f7a45"/><g stroke="${f.claro}" stroke-width="3" paint-order="stroke">${f.texto('OIAB', 58, 14, f.grava, 70)}</g>${f.texto(String(f.ano), -58, 10, f.grava, 50)}`,
  },
};
