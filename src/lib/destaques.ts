/** Poucos cursos para começar: maior chance, prazo mais próximo, variando a universidade. */
import type { Faixa } from '../motor/tipos';

export const MAXIMO_DE_DESTAQUES = 8;
const MINIMO = 5;
const POR_UNIVERSIDADE = 2;
const ORDEM: Faixa[] = ['alta', 'media', 'baixa', 'pode-concorrer'];

export type Candidato = { universidade: string; nome: string; faixa: Faixa; prazo: number };

export function escolherDestaques<T extends Candidato>(candidatos: T[]): T[] {
  const ordenados = [...candidatos].sort(
    (a, b) => ORDEM.indexOf(a.faixa) - ORDEM.indexOf(b.faixa) || a.prazo - b.prazo || a.nome.localeCompare(b.nome, 'pt-BR'),
  );
  const usados = new Map<string, number>();
  const escolhidos = ordenados.filter((c) => {
    const n = usados.get(c.universidade) ?? 0;
    usados.set(c.universidade, n + 1);
    return n < POR_UNIVERSIDADE;
  }).slice(0, MAXIMO_DE_DESTAQUES);
  // Poucas universidades: completa até o mínimo.
  for (const c of ordenados) {
    if (escolhidos.length >= MINIMO) break;
    if (!escolhidos.includes(c)) escolhidos.push(c);
  }
  return escolhidos;
}
