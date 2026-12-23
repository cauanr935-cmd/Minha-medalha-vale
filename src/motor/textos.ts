/** Modelos fixos de texto (spec, seção 4.4). Sem IA e sem porcentagem. */
import type { Processo } from './esquema';
import type { Faixa, Motivo, Requisito, ResultadoCurso } from './tipos';

export const NOME_FAIXA: Record<Faixa, string> = {
  alta: 'Alta',
  media: 'Média',
  'pode-concorrer': 'Sem nota de corte para comparar',
  baixa: 'Baixa',
  'nao-elegivel': 'Não elegível',
};

export const NOME_PREMIO = {
  ouro: 'Ouro', prata: 'Prata', bronze: 'Bronze',
  mencao: 'Menção honrosa', participacao: 'Participação',
} as const;

export const NOME_MOTIVO: Record<Motivo, string> = {
  'nao-aceita': 'a olimpíada não é aceita',
  ano: 'o ano está fora do período aceito',
  nivel: 'não foi conquistada no ensino médio',
  premio: 'esse tipo de prêmio não pontua aqui',
  'sem-pontuacao-confirmada': 'ainda não confirmamos quantos pontos ela vale aqui',
};

export const num = (n: number) => n.toLocaleString('pt-BR');
export const pts = (n: number, unidade: Processo['unidade'] | 'pontos' = 'pontos') =>
  `${num(n)} ${n === 1 ? unidade.slice(0, -1) : unidade}`;

export const semPontosEm = (sigla: string) => `Ainda não confirmamos quantos pontos cada medalha vale na ${sigla}.`;

/** Aviso do mínimo que não dá para conferir sem a tabela de pontos. */
export const minimoSemPontos = (minimo: number) => `O curso exige no mínimo ${pts(minimo)}: confira no edital se você alcança.`;

export const TITULO_OUTRAS_ETAPAS = 'A medalha é só uma parte da seleção';

export const avisoEditalAntigo = (ingresso: number, ciclo: number) =>
  `Estimativa baseada no edital de ${ingresso}. O de ${ciclo} ainda não está aqui e pode mudar.`;

const lista = (itens: string[]) => new Intl.ListFormat('pt-BR').format(itens);

/** Um aviso só para todas as universidades que ainda estão no edital anterior. */
export function avisoEditaisAntigos(antigos: { sigla: string; ingresso: number }[], ciclo: number): string {
  const anos = [...new Set(antigos.map((a) => a.ingresso))];
  const quem = lista(antigos.map((a) => (anos.length > 1 ? `${a.sigla} (${a.ingresso})` : a.sigla)));
  const base = anos.length > 1 ? 'no edital anterior' : `no edital de ${anos[0]}`;
  return `${quem}: estimativa baseada ${base}. O de ${ciclo} ainda não está aqui e pode mudar.`;
}

export const RODAPE_ESTIMATIVA =
  'Isto é uma estimativa, não uma garantia. Confira sempre o edital antes de se inscrever.';

export function textoRequisito(r: Requisito): string {
  switch (r.tipo) {
    case 'sem-premiacao-valida':
      return 'Nenhuma das suas premiações conta para este curso.';
    case 'exige-medalha':
      return 'Falta ao menos uma medalha de ouro, prata ou bronze.';
    case 'minimo':
      return `O curso pede no mínimo ${pts(r.minimo)}: ${r.faltam === 1 ? 'falta' : 'faltam'} ${pts(r.faltam)}.`;
  }
}

function voce(processo: Processo, pontos: number): string {
  const v = processo.unidade === 'acertos' ? `${pts(pontos, 'acertos')} na prova` : pts(pontos);
  return processo.estrategia === 'soma' ? `você soma ${v}` : `sua melhor premiação vale ${v}`;
}

/** A frase curta do cartão de curso, com o porquê da faixa. */
export function frase(processo: Processo, r: ResultadoCurso): string {
  if (r.faixa === 'nao-elegivel') return r.requisitos.map(textoRequisito).join(' ');
  if (processo.pontuacaoConfirmada === false) {
    return 'Sua medalha é de uma olimpíada aceita, mas ainda não confirmamos quantos pontos ela vale aqui.';
  }
  const pontos = r.pontos!;
  if (r.faixa === 'pode-concorrer') {
    const v = voce(processo, pontos);
    const inicioBase = processo.outrasEtapas ? 'Sua premiação conta, mas há outras etapas.' : 'Você cumpre os requisitos.';
    const base = `${inicioBase} ${v[0]!.toUpperCase()}${v.slice(1)}, mas não temos corte em pontos para comparar.`;
    const p = r.posicoes[0];
    return p ? `${base} Em ${p.ingresso}, a lista andou até o ${num(p.valor)}º colocado.` : base;
  }
  const inicio = `Chance ${NOME_FAIXA[r.faixa].toLowerCase()}: ${voce(processo, pontos)}`;
  let meio: string;
  if (r.cortes.length === 1) {
    const c = r.cortes[0]!;
    meio = `, e o corte de ${c.ingresso} foi ${num(c.valor)} (com base em apenas um ano).`;
  } else {
    const v = r.cortes.map((c) => c.valor);
    const anos = r.cortes.map((c) => c.ingresso).sort();
    meio = `, e os cortes de ${anos.join(', ')} ficaram entre ${num(Math.min(...v))} e ${num(Math.max(...v))}.`;
  }
  const desempate = r.empate
    ? ` Em caso de empate, decide nesta ordem: ${processo.desempate.join('; ')}.`
    : '';
  const sobra = r.cortes[0]!.vagasSobrando
    ? ` Em ${r.cortes[0]!.ingresso} sobraram vagas neste curso (${r.cortes[0]!.vagasSobrando}).`
    : '';
  return inicio + meio + sobra + desempate;
}

export const NOME_ESTRATEGIA: Record<Processo['estrategia'], string> = {
  melhor: 'Conta só a sua premiação de maior pontuação.',
  soma: 'Os pontos das premiações válidas são somados.',
  uma_por_opcao: 'Vale uma olimpíada por curso escolhido, sem somar.',
};

/** Só afeta a explicação do desempate (spec, seção 3.1). */
export function fraseEscolaPublica(processo: Processo, resposta: 'sim' | 'nao' | 'nao-dizer'): string {
  if (!processo.desempateEscolaPublica) return '';
  if (resposta === 'sim') return 'O desempate desta universidade considera escola pública, e você disse que fez o ensino médio em uma.';
  if (resposta === 'nao') return 'O desempate desta universidade considera escola pública, e você disse que não fez todo o ensino médio em uma.';
  return 'O desempate desta universidade considera escola pública.';
}
