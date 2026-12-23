import type { Corte, Premio } from './esquema';

export type Medalha = {
  id: string;
  /** null: "Não achei a minha". */
  olimpiadaId: string | null;
  nomeLivre?: string;
  ano: number;
  premio: Premio;
  ensinoMedio: boolean;
};

export type Motivo =
  | 'nao-aceita'
  | 'ano'
  | 'nivel'
  | 'premio'
  | 'sem-pontuacao-confirmada';

export type Faixa = 'alta' | 'media' | 'pode-concorrer' | 'baixa' | 'nao-elegivel';

export type Requisito =
  | { tipo: 'sem-premiacao-valida' }
  | { tipo: 'exige-medalha' }
  | { tipo: 'minimo'; minimo: number; faltam: number };

export type Pontuada = { medalha: Medalha; pontos: number; prioridade?: number };

export type Janela = { de: number; ate: number };

export type ResultadoCurso = {
  cursoId: string;
  faixa: Faixa;
  /** Pontuação combinada. null quando nenhuma premiação pontua. */
  pontos: number | null;
  /** Premiações que entraram na conta. */
  usadas: Pontuada[];
  /** Válidas que ficaram de fora por causa da estratégia ou do limite. */
  reservas: Pontuada[];
  excluidas: { medalha: Medalha; motivo: Motivo }[];
  requisitos: Requisito[];
  /** Cortes em pontos comparáveis, um por ingresso. */
  cortes: Corte[];
  /** Último convocado em posição, um por ingresso. Nunca vira ponto. */
  posicoes: Corte[];
  empate: boolean;
};

export type ResultadoProcesso = {
  janela: Janela | null;
  editalAntigo: boolean;
  cursos: ResultadoCurso[];
};
