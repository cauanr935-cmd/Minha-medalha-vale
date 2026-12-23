/** Leitura e validação dos JSON de `data/`. Só roda no build e nos scripts (Node). */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { z } from 'zod';
import { Corte, Guia, Olimpiada, Processo, Universidade } from '../motor/esquema';

export type DadosUniversidade = { universidade: Universidade; processo: Processo; cortes: Corte[] };
export type Dados = { olimpiadas: Olimpiada[]; universidades: DadosUniversidade[]; guias: Guia[] };

function ler<T>(arquivo: string, esquema: z.ZodType<T>): T {
  let bruto: unknown;
  try {
    bruto = JSON.parse(readFileSync(arquivo, 'utf8'));
  } catch (e) {
    throw new Error(`${arquivo}: JSON ilegível (${(e as Error).message})`);
  }
  const r = esquema.safeParse(bruto);
  if (!r.success) throw new Error(`${arquivo}:\n${z.prettifyError(r.error)}`);
  return r.data;
}

const repetidos = (ids: string[]) => ids.filter((x, i) => ids.indexOf(x) !== i);

function conferir(dir: string, u: Universidade, p: Processo, cortes: Corte[], olimpiadas: Set<string>) {
  const erros: string[] = [];
  if (p.universidadeId !== u.id) erros.push(`universidadeId "${p.universidadeId}" não é "${u.id}"`);
  for (const r of repetidos(p.cursos.map((c) => c.id))) erros.push(`curso repetido: ${r}`);
  for (const c of p.cursos) {
    for (const r of repetidos(c.aceitas.map((a) => a.olimpiadaId))) erros.push(`${c.id}: olimpíada repetida ${r}`);
    for (const a of c.aceitas) {
      if (!olimpiadas.has(a.olimpiadaId)) erros.push(`${c.id}: olimpíada sem cadastro ${a.olimpiadaId}`);
      if (!(a.tabela in p.tabelas)) erros.push(`${c.id}: tabela inexistente ${a.tabela}`);
    }
  }
  const usadas = new Set(p.cursos.flatMap((c) => c.aceitas.map((a) => a.tabela)));
  const semPontos = new Set(p.tabelasSemPontos ?? []);
  if (p.pontuacaoConfirmada !== false) {
    for (const [nome, tabela] of Object.entries(p.tabelas)) {
      const vazia = Object.keys(tabela).length === 0;
      if (vazia && usadas.has(nome) && !semPontos.has(nome)) erros.push(`tabela "${nome}" sem pontos e sem marcação em tabelasSemPontos`);
      if (!vazia && semPontos.has(nome)) erros.push(`tabela "${nome}" tem pontos mas está em tabelasSemPontos`);
    }
  }
  for (const nome of semPontos) if (!(nome in p.tabelas)) erros.push(`tabelasSemPontos cita tabela inexistente: ${nome}`);
  const { abre, fecha } = p.inscricao;
  if (abre && fecha && Date.parse(fecha) < Date.parse(abre)) erros.push('inscrição fecha antes de abrir');
  const cursos = new Set(p.cursos.map((c) => c.id));
  for (const c of cortes) if (!cursos.has(c.cursoId) && c.ingresso === p.ingresso) erros.push(`corte de curso inexistente: ${c.cursoId}`);
  if (p.anosAceitos && p.anosAceitos.de > p.anosAceitos.ate) erros.push('anosAceitos invertido');
  if (p.status === 'publicado') {
    for (const f of p.fontes) {
      if (!f.oficial) erros.push(`publicado com fonte não oficial: ${f.url}`);
      if (!f.conferidoEm || !f.conferidoPor) erros.push(`publicado sem conferência humana: ${f.url}`);
    }
  }
  if (erros.length) throw new Error(`${dir}:\n  - ${erros.join('\n  - ')}`);
}

export const pastaDeDados = () => resolve(process.env.DADOS_DIR ?? 'data');

/** Valida tudo, inclusive rascunhos. Lança erro na primeira pasta inválida. */
export function carregarTudo(pasta = pastaDeDados()): Dados {
  const olimpiadas = ler(join(pasta, 'olimpiadas.json'), z.array(Olimpiada));
  const ids = new Set(olimpiadas.map((o) => o.id));
  if (ids.size !== olimpiadas.length) throw new Error(`olimpíada repetida: ${repetidos(olimpiadas.map((o) => o.id))}`);

  const raiz = join(pasta, 'universidades');
  const universidades: DadosUniversidade[] = [];
  for (const slug of existsSync(raiz) ? readdirSync(raiz).sort() : []) {
    const dir = join(raiz, slug);
    const arquivos = existsSync(dir) ? readdirSync(dir).filter((f) => /^processo-\d{4}\.json$/.test(f)).sort() : [];
    if (!arquivos.length) continue;
    const universidade = ler(join(dir, 'universidade.json'), Universidade);
    const cortes = existsSync(join(dir, 'cortes.json')) ? ler(join(dir, 'cortes.json'), z.array(Corte)) : [];
    const processos = arquivos.map((f) => ler(join(dir, f), Processo));
    for (const p of processos) conferir(dir, universidade, p, cortes, ids);
    universidades.push({ universidade, processo: processos.at(-1)!, cortes });
  }
  const pastaGuia = join(pasta, 'guia');
  const guias = (existsSync(pastaGuia) ? readdirSync(pastaGuia).filter((f) => f.endsWith('.json')).sort() : []).map((f) => {
    const g = ler(join(pastaGuia, f), Guia);
    if (f !== `${g.olimpiadaId}.json` || !ids.has(g.olimpiadaId)) throw new Error(`${f}: olimpíada sem cadastro ou nome de arquivo errado`);
    for (const d of g.datas) if (d.ate && d.ate < d.de) throw new Error(`${f}: data invertida em "${d.nome}"`);
    return g;
  });
  return { olimpiadas, universidades, guias };
}

/** Guia não conferido por uma pessoa vai para o site só com os links oficiais. */
export function soLinksSeNaoConferido(g: Guia): Guia {
  if (incluirRascunhos() || g.conferidoPor) return g;
  return { ...g, rede: null, custo: null, paraQuem: null, comoFunciona: null, premiacao: null, datas: [] };
}

export const incluirRascunhos = () => process.env.INCLUIR_RASCUNHOS === '1';

/** Documentos e taxa só aparecem num processo publicado depois de conferidos por uma pessoa. */
export function semPlanoNaoConferido(p: Processo): Processo {
  if (incluirRascunhos() || p.status !== 'publicado' || !p.fontePlano || (p.fontePlano.oficial && p.fontePlano.conferidoPor)) return p;
  const { documentos: _d, taxa: _t, fontePlano: _f, ...resto } = p;
  return resto;
}

/** O que vai para o site: processos publicados (ou rascunhos, em pré-visualização). */
export function carregarSite(): Dados & { emBreve: Universidade[] } {
  const tudo = carregarTudo();
  const entra = (d: DadosUniversidade) => d.processo.status === 'publicado' || incluirRascunhos();
  return {
    olimpiadas: tudo.olimpiadas,
    guias: tudo.guias.map(soLinksSeNaoConferido),
    universidades: tudo.universidades.filter(entra).map((d) => ({
      ...d,
      processo: semPlanoNaoConferido(d.processo),
      // Corte só aparece em processo publicado depois de conferido por uma pessoa.
      cortes: d.processo.status === 'publicado' ? d.cortes.filter((c) => c.fonte.oficial && c.fonte.conferidoPor) : d.cortes,
    })),
    emBreve: tudo.universidades.filter((d) => !entra(d)).map((d) => d.universidade),
  };
}
