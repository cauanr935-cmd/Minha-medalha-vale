import type { Guia } from '../motor/esquema';

export const NOME_SERIE: Record<Guia['series'][number], string> = {
  '6ef': '6º ano', '7ef': '7º ano', '8ef': '8º ano', '9ef': '9º ano', '1em': '1ª série do médio', '2em': '2ª série do médio', '3em': '3ª série do médio',
};
export const NOME_CUSTO = { gratuita: 'Gratuita', paga: 'Paga', depende: 'Depende da escola' } as const;

const br = (d: string) => d.split('-').reverse().join('/');
export const periodoDaData = (d: Guia['datas'][number]) => (d.ate ? `${br(d.de)} a ${br(d.ate)}` : br(d.de));

/** Nunca deixa uma data de edição passada parecer a próxima. */
export const avisoDeEdicao = (edicao: number, ciclo: number) =>
  edicao < ciclo ? `Datas da edição de ${edicao}. Não achamos o calendário de ${ciclo}: confira no site oficial.` : `Edição de ${edicao}.`;

export type Filtros = { area: string; serie: string; rede: string; custo: string };
export type Etiquetas = { area: string; series: string; rede: string; custo: string };

/** Informação desconhecida não esconde a olimpíada: melhor mostrar do que perder a chance. */
export const passa = (e: Etiquetas, f: Filtros) =>
  (!f.area || e.area === f.area)
  && (!f.serie || !e.series || e.series.split(' ').includes(f.serie))
  && (!f.rede || !e.rede || e.rede.split(' ').includes(f.rede))
  && (!f.custo || !e.custo || e.custo === f.custo);
