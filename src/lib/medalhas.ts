/** Medalhas no aparelho (localStorage) e no fragmento da URL. Nada vai para servidor. */
import { PREMIOS } from '../motor/esquema';
import type { Medalha } from '../motor/tipos';

export type EscolaPublica = 'sim' | 'nao' | 'nao-dizer';
export type Quadro = { medalhas: Medalha[]; escolaPublica: EscolaPublica };

const CHAVE = 'minha-medalha-vale:v1';
export const QUADRO_VAZIO: Quadro = { medalhas: [], escolaPublica: 'nao-dizer' };
const MAX_MEDALHAS = 60;
const MAX_NOME = 80;

export const novoId = () => Math.random().toString(36).slice(2, 10);

export function armazenamentoDisponivel(): boolean {
  try {
    localStorage.setItem(`${CHAVE}:teste`, '1');
    localStorage.removeItem(`${CHAVE}:teste`);
    return true;
  } catch {
    return false;
  }
}

const valida = (m: unknown): m is Medalha => {
  const x = m as Medalha;
  return !!x && typeof x.id === 'string' && (x.olimpiadaId === null || typeof x.olimpiadaId === 'string')
    && Number.isInteger(x.ano) && PREMIOS.includes(x.premio) && typeof x.ensinoMedio === 'boolean';
};

export function carregarQuadro(): Quadro {
  try {
    const q = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Quadro | null;
    if (!q || !Array.isArray(q.medalhas)) return QUADRO_VAZIO;
    return { medalhas: q.medalhas.filter(valida), escolaPublica: q.escolaPublica ?? 'nao-dizer' };
  } catch {
    return QUADRO_VAZIO;
  }
}

export function salvarQuadro(q: Quadro): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(q));
  } catch {
    // Sem armazenamento (modo privado, cota): o site segue em memória.
  }
}

export function apagarQuadro(): void {
  try {
    localStorage.removeItem(CHAVE);
  } catch { /* idem */ }
}

export const mesmaMedalha = (a: Medalha, b: Medalha) =>
  a.olimpiadaId === b.olimpiadaId && a.ano === b.ano && a.premio === b.premio
  && (a.olimpiadaId !== null || a.nomeLivre === b.nomeLivre);

const COD = { ouro: 'o', prata: 'p', bronze: 'b', mencao: 'h', participacao: 'x' } as const;

/** `#m=obmep.2025.o.1,_.2024.p.1.Nome%20livre` */
export function codificar(medalhas: Medalha[]): string {
  return '#m=' + medalhas.map((m) => {
    const base = `${m.olimpiadaId ?? '_'}.${m.ano}.${COD[m.premio]}.${m.ensinoMedio ? 1 : 0}`;
    return m.olimpiadaId ? base : `${base}.${encodeURIComponent(m.nomeLivre ?? '')}`;
  }).join(',');
}

export function decodificar(fragmento: string): Medalha[] | null {
  if (!fragmento.startsWith('#m=')) return null;
  const saida: Medalha[] = [];
  for (const parte of fragmento.slice(3).split(',').slice(0, MAX_MEDALHAS)) {
    const [olimpiada, ano, cod, em, ...resto] = parte.split('.');
    const premio = PREMIOS.find((p) => COD[p] === cod);
    if (!olimpiada || !premio || !/^\d{4}$/.test(ano ?? '') || !/^(_|[a-z0-9-]+)$/.test(olimpiada)) continue;
    let nomeLivre: string | undefined;
    if (olimpiada === '_') {
      try {
        nomeLivre = decodeURIComponent(resto.join('.')).slice(0, MAX_NOME);
      } catch {
        continue;
      }
    }
    saida.push({
      id: `l${saida.length}`, olimpiadaId: olimpiada === '_' ? null : olimpiada,
      nomeLivre, ano: Number(ano), premio, ensinoMedio: em !== '0',
    });
  }
  return saida.length ? saida : null;
}
