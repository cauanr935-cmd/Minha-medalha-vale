/** Esquema dos dados (spec, seção 5.2). Dado inválido quebra o build. */
import { z } from 'zod';

export const PREMIOS = ['ouro', 'prata', 'bronze', 'mencao', 'participacao'] as const;
export const Premio = z.enum(PREMIOS);
export type Premio = z.infer<typeof Premio>;

export const AREAS_OLIMPIADA = [
  'matematica', 'fisica', 'quimica', 'biologia', 'informatica',
  'astronomia', 'humanas', 'linguagens', 'ciencias', 'outra',
] as const;

export const AREAS_CURSO = [
  'exatas', 'computacao', 'engenharias', 'biologicas', 'saude',
  'agrarias', 'humanas', 'sociais', 'linguagens-artes', 'interdisciplinar',
] as const;

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'id deve ser minúsculo com hífens');
/** Recusa 2026-02-30 e afins: o dia tem de existir no calendário. */
const existe = (s: string) => {
  const d = new Date(`${s.slice(0, 10)}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s.slice(0, 10));
};
const dia = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(existe, 'data que não existe');
const instante = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?-03:00$/, 'use ISO com fuso -03:00')
  .refine((s) => existe(s) && !Number.isNaN(Date.parse(s)), 'data ou hora que não existe');

export const Fonte = z.strictObject({
  url: z.url(),
  pagina: z.string().optional(),
  oficial: z.boolean(),
  // Só existem depois que uma pessoa conferiu; obrigatórios para publicar.
  conferidoEm: dia.optional(),
  conferidoPor: z.string().min(1).optional(),
});
export type Fonte = z.infer<typeof Fonte>;

export const Olimpiada = z.strictObject({
  id,
  sigla: z.string().min(1),
  nome: z.string().min(1),
  apelidos: z.array(z.string()),
  area: z.enum(AREAS_OLIMPIADA),
  abrangencia: z.enum(['regional', 'nacional', 'iberoamericana', 'internacional']),
});
export type Olimpiada = z.infer<typeof Olimpiada>;

export const Universidade = z.strictObject({
  id,
  sigla: z.string().min(1),
  nome: z.string().min(1),
  site: z.url(),
});
export type Universidade = z.infer<typeof Universidade>;

export const Curso = z.strictObject({
  id,
  nome: z.string().min(1),
  campus: z.string().nullable(),
  cidade: z.string().nullable(),
  turno: z.string().nullable(),
  area: z.enum(AREAS_CURSO),
  vagas: z.number().int().positive().nullable(),
  pontuacaoMinima: z.number().positive().optional(),
  aceitas: z.array(z.strictObject({
    olimpiadaId: id,
    tabela: z.string(),
    prioridade: z.number().int().positive().optional(),
  })).min(1),
});
export type Curso = z.infer<typeof Curso>;

export const Processo = z.strictObject({
  universidadeId: id,
  ingresso: z.number().int().min(2020),
  estrategia: z.enum(['melhor', 'soma', 'uma_por_opcao']),
  /** null: o edital não limita o ano da premiação. */
  anosAceitos: z.strictObject({ de: z.number().int(), ate: z.number().int() }).nullable(),
  exigeEnsinoMedio: z.boolean(),
  exigeMedalha: z.boolean(),
  maxCursos: z.number().int().positive(),
  maxPremiacoes: z.number().int().positive().optional(),
  /** A medalha é só parte da seleção: o que mais o candidato precisa fazer (ou o que muda na vaga). */
  outrasEtapas: z.array(z.string().min(1)).min(1).optional(),
  /** Quando o edital não mede a medalha em pontos (Inteli: acertos equivalentes na prova). */
  unidade: z.literal('acertos').optional(),
  /** false: o edital não diz quanto vale cada medalha. Mostra quem pode concorrer, sem pontos. */
  pontuacaoConfirmada: z.literal(false).optional(),
  /** Documentos pedidos na inscrição, como o edital descreve. */
  documentos: z.array(z.string().min(1)).min(1).optional(),
  taxa: z.strictObject({ valor: z.number().nonnegative(), pagarAte: dia.optional(), isencao: z.array(z.string().min(1)) }).optional(),
  /**
   * Fonte de `documentos` e `taxa` quando entraram depois da conferência do processo.
   * Sem `conferidoPor`, os dois ficam fora do site. Ausente: valem as `fontes` do processo.
   */
  fontePlano: Fonte.optional(),
  /** De cada competição e edição, só a premiação de maior pontuação conta. */
  umaPorEdicao: z.boolean().optional(),
  inscricao: z.strictObject({
    abre: instante.optional(), fecha: instante.optional(), url: z.url(),
    /** O edital dá o dia de encerramento, mas não o horário. */
    horarioNaoInformado: z.boolean().optional(),
  }),
  tabelas: z.record(z.string(), z.partialRecord(Premio, z.number().nonnegative())),
  /** Tabelas que o edital deixa sem pontos. Tabela vazia fora desta lista quebra a validação. */
  tabelasSemPontos: z.array(z.string()).min(1).optional(),
  desempate: z.array(z.string()).min(1),
  /** O desempate deste edital leva em conta escola pública. */
  desempateEscolaPublica: z.boolean().optional(),
  /** Outros ingressos (conferidos por uma pessoa) com a mesma tabela de pontuação deste edital. */
  mesmaTabelaQue: z.array(z.number().int()).optional(),
  cursos: z.array(Curso).min(1),
  fontes: z.array(Fonte).min(1),
  status: z.enum(['rascunho', 'publicado']),
});
export type Processo = z.infer<typeof Processo>;

export const Corte = z.strictObject({
  cursoId: id,
  ingresso: z.number().int(),
  chamada: z.union([z.number().int().positive(), z.literal('final')]),
  tipo: z.enum(['pontos', 'posicao']),
  valor: z.number().nonnegative(),
  /** Fato útil quando a fonte mostra; não muda a faixa. */
  vagasSobrando: z.number().int().positive().optional(),
  fonte: Fonte,
});
export type Corte = z.infer<typeof Corte>;

/** Guia de uma olimpíada (calendário e página). Links e paráfrases; nada de provas ou apostilas copiadas. */
export const SERIES = ['6ef', '7ef', '8ef', '9ef', '1em', '2em', '3em'] as const;
const Bloco = z.strictObject({ texto: z.string().min(1), url: z.url(), onde: z.string().min(1) });
export const Guia = z.strictObject({
  olimpiadaId: id,
  site: z.url(),
  /** Ano da edição a que as informações se referem. */
  edicao: z.number().int().min(2020),
  series: z.array(z.enum(SERIES)).min(1),
  rede: z.array(z.enum(['publica', 'privada'])).min(1).nullable(),
  custo: Bloco.extend({ tipo: z.enum(['gratuita', 'paga', 'depende']) }).nullable(),
  paraQuem: Bloco.nullable(),
  comoFunciona: Bloco.nullable(),
  premiacao: Bloco.nullable(),
  datas: z.array(z.strictObject({
    tipo: z.enum(['inscricao', 'prova', 'resultado']), nome: z.string().min(1), de: dia, ate: dia.optional(), url: z.url(),
  })),
  provas: z.url().nullable(),
  materiais: z.array(z.strictObject({ titulo: z.string().min(1), url: z.url() })),
  // Só existem depois que uma pessoa conferiu.
  conferidoEm: dia.optional(),
  conferidoPor: z.string().min(1).optional(),
});
export type Guia = z.infer<typeof Guia>;
