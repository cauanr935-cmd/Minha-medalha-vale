/** "E se eu ganhar…?": compara o resultado antes e depois e faz a busca inversa. As contas são as do motor. */
import { PREMIOS, type Premio } from '../motor/esquema';
import type { Faixa, Medalha, ResultadoCurso } from '../motor/tipos';
import { normalizar } from './busca';
import type { ArquivoUniversidade } from './modelo';
import { avaliar, elegivel } from './resumo';

const mesmaEdicao = (a: Medalha, b: Medalha) => a.olimpiadaId === b.olimpiadaId && a.ano === b.ano;
const posto = (p: Premio) => PREMIOS.indexOf(p); // menor é melhor

/** Numa edição só existe um prêmio: a simulação precisa ser melhor que o que o aluno já tem. */
export const jaTemIgualOuMelhor = (reais: Medalha[], h: Medalha) =>
  reais.find((m) => mesmaEdicao(m, h) && posto(m.premio) <= posto(h.premio));

/** O quadro imaginado: a hipotética toma o lugar da real da mesma edição. Nada é gravado. */
export const comHipoteticas = (reais: Medalha[], hipoteticas: Medalha[]) =>
  [...reais.filter((m) => !hipoteticas.some((h) => mesmaEdicao(m, h))), ...hipoteticas];

type Curso = ArquivoUniversidade['processo']['cursos'][number];
export type Mudanca = {
  universidade: ArquivoUniversidade['universidade'];
  processo: ArquivoUniversidade['processo'];
  novos: { curso: Curso; faixa: Faixa }[];
  mudaram: { curso: Curso; antes: Faixa; depois: Faixa }[];
  /** Mesma faixa, mais pontos. */
  maisPontos: number;
};

export function comparar(arquivos: ArquivoUniversidade[], reais: Medalha[], hipoteticas: Medalha[], ciclo: number): Mudanca[] {
  const antes = avaliar(arquivos, reais, ciclo);
  return avaliar(arquivos, comHipoteticas(reais, hipoteticas), ciclo).flatMap((depois, i) => {
    const velhos = new Map<string, ResultadoCurso>(antes[i]!.resultado.cursos.map((c) => [c.cursoId, c]));
    const cursos = new Map(depois.processo.cursos.map((c) => [c.id, c]));
    const m: Mudanca = { universidade: depois.universidade, processo: depois.processo, novos: [], mudaram: [], maisPontos: 0 };
    for (const r of depois.resultado.cursos.filter(elegivel)) {
      const v = velhos.get(r.cursoId)!;
      const curso = cursos.get(r.cursoId)!;
      if (!elegivel(v)) m.novos.push({ curso, faixa: r.faixa });
      else if (v.faixa !== r.faixa) m.mudaram.push({ curso, antes: v.faixa, depois: r.faixa });
      else if ((r.pontos ?? 0) > (v.pontos ?? 0)) m.maisPontos++;
    }
    return m.novos.length || m.mudaram.length || m.maisPontos ? [m] : [];
  });
}

const PREMIADOS = ['ouro', 'prata', 'bronze', 'mencao'] as const;

export type Linha = { pontos: Partial<Record<Premio, number>>; olimpiadas: string[] };
export type ValeMais = {
  universidade: ArquivoUniversidade['universidade'];
  processo: ArquivoUniversidade['processo'];
  cursos: string[];
  /** Da que dá mais pontos para a que dá menos; `pontos` vazio quando o edital não informa. */
  linhas: Linha[];
};

/** Para os cursos com este nome, o que cada universidade aceita. Pontos de universidades diferentes não se comparam. */
export function valeMais(arquivos: ArquivoUniversidade[], busca: string): ValeMais[] {
  const q = normalizar(busca);
  if (q.length < 3) return [];
  return arquivos.flatMap(({ universidade, processo }) => {
    const cursos = processo.cursos.filter((c) => normalizar(c.nome).includes(q));
    if (!cursos.length) return [];
    const linhas = new Map<string, Linha & { prioridade: Map<string, number> }>();
    for (const curso of cursos) {
      for (const a of curso.aceitas) {
        const tabela = processo.pontuacaoConfirmada === false ? {} : processo.tabelas[a.tabela] ?? {};
        const pontos = Object.fromEntries(PREMIADOS.filter((p) => tabela[p] !== undefined).map((p) => [p, tabela[p]!]));
        const chave = JSON.stringify(pontos);
        const linha = linhas.get(chave) ?? { pontos, olimpiadas: [] as string[], prioridade: new Map<string, number>() };
        if (!linha.olimpiadas.includes(a.olimpiadaId)) linha.olimpiadas.push(a.olimpiadaId);
        linha.prioridade.set(a.olimpiadaId, Math.min(a.prioridade ?? Infinity, linha.prioridade.get(a.olimpiadaId) ?? Infinity));
        linhas.set(chave, linha);
      }
    }
    const nota = (l: Linha) => [l.pontos.ouro ?? -1, l.pontos.prata ?? -1, l.pontos.bronze ?? -1];
    return [{
      universidade, processo,
      cursos: [...new Set(cursos.map((c) => c.nome))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
      linhas: [...linhas.values()]
        .sort((a, b) => nota(b)[0]! - nota(a)[0]! || nota(b)[1]! - nota(a)[1]! || nota(b)[2]! - nota(a)[2]!)
        .map(({ pontos, olimpiadas, prioridade }) => ({
          pontos, olimpiadas: olimpiadas.sort((a, b) => prioridade.get(a)! - prioridade.get(b)! || a.localeCompare(b)),
        })),
    }];
  });
}
