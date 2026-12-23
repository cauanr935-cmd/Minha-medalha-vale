/** Motor de cálculo (spec, seção 4). Funções puras, sem interface. */
import { CICLO_ATUAL } from './config';
import type { Corte, Curso, Processo } from './esquema';
import type {
  Faixa, Janela, Medalha, Motivo, Pontuada, Requisito, ResultadoCurso, ResultadoProcesso,
} from './tipos';

/** Edital antigo: desloca a janela de anos pela diferença até o ciclo atual (seção 4.3). */
export function janelaDeAnos(processo: Processo, ciclo = CICLO_ATUAL): Janela | null {
  if (!processo.anosAceitos) return null;
  const d = Math.max(0, ciclo - processo.ingresso);
  return { de: processo.anosAceitos.de + d, ate: processo.anosAceitos.ate + d };
}

/** Evita 0.1 + 0.2 em pontuações fracionadas. */
const arredondar = (n: number) => Math.round(n * 100) / 100;

function filtrarEPontuar(processo: Processo, curso: Curso, medalhas: Medalha[], janela: Janela | null) {
  const validas: Pontuada[] = [];
  const excluidas: { medalha: Medalha; motivo: Motivo }[] = [];
  for (const medalha of medalhas) {
    const excluir = (motivo: Motivo) => excluidas.push({ medalha, motivo });
    const aceita = curso.aceitas.find((a) => a.olimpiadaId === medalha.olimpiadaId);
    if (!aceita) { excluir('nao-aceita'); continue; }
    if (janela && (medalha.ano < janela.de || medalha.ano > janela.ate)) { excluir('ano'); continue; }
    if (processo.exigeEnsinoMedio && !medalha.ensinoMedio) { excluir('nivel'); continue; }
    if (processo.pontuacaoConfirmada === false) {
      // Sem tabela de pontos, só ouro, prata e bronze são certamente premiação.
      if (medalha.premio === 'mencao' || medalha.premio === 'participacao') { excluir('sem-pontuacao-confirmada'); continue; }
      validas.push({ medalha, pontos: 0, prioridade: aceita.prioridade });
      continue;
    }
    const tabela = processo.tabelas[aceita.tabela] ?? {};
    if (Object.keys(tabela).length === 0) { excluir('sem-pontuacao-confirmada'); continue; }
    const pontos = tabela[medalha.premio];
    if (pontos === undefined) { excluir('premio'); continue; }
    validas.push({ medalha, pontos, prioridade: aceita.prioridade });
  }
  return { validas, excluidas };
}

const ORDEM_PREMIO = { ouro: 0, prata: 1, bronze: 2, mencao: 3, participacao: 4 };

function combinar(processo: Processo, validas: Pontuada[]) {
  const ordenadas = [...validas].sort(
    (a, b) =>
      b.pontos - a.pontos ||
      (a.prioridade ?? Infinity) - (b.prioridade ?? Infinity) ||
      ORDEM_PREMIO[a.medalha.premio] - ORDEM_PREMIO[b.medalha.premio],
  );
  const limite = processo.estrategia === 'soma' ? (processo.maxPremiacoes ?? ordenadas.length) : 1;
  // Já em ordem de pontos: a primeira de cada edição é a maior.
  const edicao = (p: Pontuada) => `${p.medalha.olimpiadaId}/${p.medalha.ano}`;
  const candidatas = processo.umaPorEdicao
    ? ordenadas.filter((p, i) => ordenadas.findIndex((q) => edicao(q) === edicao(p)) === i)
    : ordenadas;
  const usadas = candidatas.slice(0, limite);
  const reservas = ordenadas.filter((p) => !usadas.includes(p));
  const pontos = usadas.length ? arredondar(usadas.reduce((s, p) => s + p.pontos, 0)) : null;
  return { usadas, reservas, pontos };
}

const ehMedalha = (p: Pontuada) => ['ouro', 'prata', 'bronze'].includes(p.medalha.premio);

/** Um corte por ingresso (a última chamada), só dos 3 ingressos mais recentes. */
function cortesRecentes(cortes: Corte[], ciclo: number): Corte[] {
  const porIngresso = new Map<number, Corte>();
  const ordem = (c: Corte) => (c.chamada === 'final' ? Infinity : c.chamada);
  for (const c of cortes) {
    if (c.ingresso < ciclo - 3 || c.ingresso > ciclo) continue;
    const atual = porIngresso.get(c.ingresso);
    if (!atual || ordem(c) > ordem(atual)) porIngresso.set(c.ingresso, c);
  }
  return [...porIngresso.values()].sort((a, b) => b.ingresso - a.ingresso).slice(0, 3);
}

export function classificar(pontos: number, cortes: number[]): Faixa {
  if (cortes.length === 0) return 'pode-concorrer';
  if (pontos > Math.max(...cortes)) return 'alta';
  if (pontos < Math.min(...cortes)) return 'baixa';
  return 'media';
}

function avaliarCurso(
  processo: Processo, curso: Curso, medalhas: Medalha[], cortes: Corte[],
  janela: Janela | null, ciclo: number,
): ResultadoCurso {
  const { validas, excluidas } = filtrarEPontuar(processo, curso, medalhas, janela);
  if (processo.pontuacaoConfirmada === false) {
    // Sem pontos não há conta, mínimo conferido nem comparação com corte.
    return {
      cursoId: curso.id, faixa: validas.length ? 'pode-concorrer' : 'nao-elegivel', pontos: null,
      usadas: validas, reservas: [], excluidas,
      requisitos: validas.length ? [] : [{ tipo: 'sem-premiacao-valida' }],
      cortes: [], posicoes: [], empate: false,
    };
  }
  const { usadas, reservas, pontos } = combinar(processo, validas);

  const requisitos: Requisito[] = [];
  if (pontos === null) requisitos.push({ tipo: 'sem-premiacao-valida' });
  else {
    if (processo.exigeMedalha && !validas.some(ehMedalha)) requisitos.push({ tipo: 'exige-medalha' });
    const minimo = curso.pontuacaoMinima;
    if (minimo !== undefined && pontos < minimo) {
      requisitos.push({ tipo: 'minimo', minimo, faltam: arredondar(minimo - pontos) });
    }
  }

  const doCurso = cortes.filter((c) => c.cursoId === curso.id);
  const tabelaIgual = new Set([processo.ingresso, ...(processo.mesmaTabelaQue ?? [])]);
  const emPontos = cortesRecentes(
    doCurso.filter((c) => c.tipo === 'pontos' && tabelaIgual.has(c.ingresso)), ciclo,
  );
  const posicoes = cortesRecentes(doCurso.filter((c) => c.tipo === 'posicao'), ciclo);

  const faixa: Faixa = requisitos.length
    ? 'nao-elegivel'
    : classificar(pontos!, emPontos.map((c) => c.valor));

  return {
    cursoId: curso.id, faixa, pontos, usadas, reservas, excluidas, requisitos,
    cortes: emPontos, posicoes,
    empate: faixa !== 'nao-elegivel' && emPontos.some((c) => c.valor === pontos),
  };
}

export function avaliarProcesso(
  processo: Processo, medalhas: Medalha[], cortes: Corte[] = [], ciclo = CICLO_ATUAL,
): ResultadoProcesso {
  const janela = janelaDeAnos(processo, ciclo);
  return {
    janela,
    editalAntigo: processo.ingresso < ciclo,
    cursos: processo.cursos.map((c) => avaliarCurso(processo, c, medalhas, cortes, janela, ciclo)),
  };
}
