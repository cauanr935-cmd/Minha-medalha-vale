/** Dados FICTÍCIOS para testes. Não representam nenhum edital. */
import type { Corte, Curso, Premio, Processo } from '../../src/motor/esquema';
import type { Medalha } from '../../src/motor/tipos';

export const TABELA_NACIONAL = { ouro: 200, prata: 170, bronze: 140, mencao: 60 };

export function curso(extra: Partial<Curso> = {}): Curso {
  return {
    id: 'curso-a', nome: 'Curso A', campus: 'Campus X', cidade: 'Cidade X', turno: 'Integral',
    area: 'exatas', vagas: 2,
    aceitas: [{ olimpiadaId: 'oma', tabela: 'nacional' }, { olimpiadaId: 'ofa', tabela: 'nacional' }],
    ...extra,
  };
}

export function processo(extra: Partial<Processo> = {}): Processo {
  return {
    universidadeId: 'uft', ingresso: 2027, estrategia: 'melhor',
    anosAceitos: { de: 2023, ate: 2026 }, exigeEnsinoMedio: false, exigeMedalha: false,
    maxCursos: 2, inscricao: { url: 'https://exemplo.invalid/inscricao' },
    tabelas: { nacional: TABELA_NACIONAL }, desempate: ['maior idade'],
    cursos: [curso()], fontes: [{ url: 'https://exemplo.invalid/edital', oficial: true }],
    status: 'publicado', ...extra,
  };
}

let n = 0;
export function medalha(premio: Premio, extra: Partial<Medalha> = {}): Medalha {
  return { id: `m${++n}`, olimpiadaId: 'oma', ano: 2025, premio, ensinoMedio: true, ...extra };
}

export function corte(valor: number, extra: Partial<Corte> = {}): Corte {
  return {
    cursoId: 'curso-a', ingresso: 2027, chamada: 'final', tipo: 'pontos', valor,
    fonte: { url: 'https://exemplo.invalid/corte', oficial: true }, ...extra,
  };
}
