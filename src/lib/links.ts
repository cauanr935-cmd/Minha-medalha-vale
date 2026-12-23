/** Verificação periódica: links oficiais e editais vencidos. Só relata; nunca altera dado. */
import type { Dados } from '../dados/carregar';

/** Endereços que o site mostra ao aluno, com quem os usa. */
export function linksDosDados({ universidades, guias }: Dados): Map<string, Set<string>> {
  const saida = new Map<string, Set<string>>();
  const usar = (url: string | null | undefined, quem: string) => {
    if (!url) return;
    saida.set(url, (saida.get(url) ?? new Set()).add(quem));
  };
  for (const { universidade: u, processo: p, cortes } of universidades) {
    usar(u.site, u.sigla);
    usar(p.inscricao.url, `${u.sigla}: inscrição`);
    for (const f of p.fontes) usar(f.url, `${u.sigla}: edital`);
    usar(p.fontePlano?.url, `${u.sigla}: documentos`);
    for (const c of cortes) usar(c.fonte.url, `${u.sigla}: corte`);
  }
  for (const g of guias) {
    const quem = `guia ${g.olimpiadaId}`;
    for (const url of [g.site, g.provas, ...g.materiais.map((m) => m.url), ...g.datas.map((d) => d.url)]) usar(url, quem);
    for (const b of [g.paraQuem, g.comoFunciona, g.premiacao, g.custo]) usar(b?.url, quem);
  }
  return saida;
}

export type Situacao = 'ok' | 'quebrado' | 'bloqueado' | 'sem-resposta';

/** `status` null: erro de rede, certificado ou tempo esgotado. Recusa de robô não é link quebrado. */
export function situacaoDoLink(status: number | null): Situacao {
  if (status === null || status >= 500) return 'sem-resposta';
  if ([401, 403, 405, 429].includes(status)) return 'bloqueado';
  return status >= 400 ? 'quebrado' : 'ok';
}

export function vencidos({ universidades, guias }: Dados, ciclo: number, agora = new Date()): string[] {
  return [
    ...universidades.filter((d) => d.processo.status === 'publicado').flatMap(({ universidade: u, processo: p }) => {
      if (p.ingresso < ciclo) return [`${u.sigla}: o site ainda usa o edital de ${p.ingresso}.`];
      const { fecha } = p.inscricao;
      return fecha && Date.parse(fecha) < agora.getTime() ? [`${u.sigla}: inscrições encerradas em ${fecha.slice(0, 10)}.`] : [];
    }),
    ...guias.filter((g) => g.edicao < ciclo).map((g) => `Guia ${g.olimpiadaId}: ainda é a edição de ${g.edicao}.`),
  ];
}

export type Resultado = { url: string; usos: string[]; situacao: Situacao; status: number | null };

export function relatorio(resultados: Resultado[], venc: string[]): string {
  const linha = (r: Resultado) => `- ${r.url} (${r.status ?? 'sem resposta'}) — ${r.usos.join(', ')}`;
  const secao = (titulo: string, itens: string[]) => (itens.length ? `## ${titulo}\n\n${itens.join('\n')}\n\n` : '');
  const de = (s: Situacao) => resultados.filter((r) => r.situacao === s).map(linha);
  return secao('Links quebrados', de('quebrado'))
    + secao('Sem resposta (testar de novo à mão)', de('sem-resposta'))
    + secao('Recusam acesso automático (conferir no navegador)', de('bloqueado'))
    + secao('Editais e guias vencidos', venc.map((v) => `- ${v}`));
}
