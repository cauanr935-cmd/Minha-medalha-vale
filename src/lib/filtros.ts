/** Filtros do resultado na URL (?universidade=ufc&faixa=alta), para voltar e compartilhar. */
export const SEM_FILTRO = { universidade: '', area: '', cidade: '', faixa: '', busca: '', abertas: false };
export type Filtro = typeof SEM_FILTRO;

const TEXTOS = ['universidade', 'area', 'cidade', 'faixa', 'busca'] as const;

export function lerFiltro(consulta: string): Filtro {
  const q = new URLSearchParams(consulta);
  const filtro = { ...SEM_FILTRO, abertas: q.get('abertas') === '1' };
  for (const c of TEXTOS) filtro[c] = q.get(c) ?? '';
  return filtro;
}

export function escreverFiltro(filtro: Filtro): string {
  const q = new URLSearchParams();
  for (const c of TEXTOS) if (filtro[c]) q.set(c, filtro[c]);
  if (filtro.abertas) q.set('abertas', '1');
  return q.size ? `?${q}` : '';
}

export const temFiltro = (f: Filtro) => escreverFiltro(f) !== '';
