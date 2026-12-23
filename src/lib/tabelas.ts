/** Nome de tabela de pontos para o aluno. Os ids dos dados nunca aparecem na tela. */
const NOMES: Record<string, string> = {
  geral: 'Todas as olimpíadas',
  nacional: 'Nacionais', nacionais: 'Nacionais', brasileira: 'Brasileiras', estadual: 'Estaduais', estaduais: 'Estaduais',
  regional: 'Regionais', internacional: 'Internacionais', internacionais: 'Internacionais',
  iberoamericana: 'Ibero-americanas', 'sul-americana': 'Sul-americanas',
  'nacionais-1': 'Nacionais, grupo 1', 'nacionais-2': 'Nacionais, grupo 2', 'nacionais-3': 'Nacionais, grupo 3',
  matematica: 'Matemática', demais: 'Demais olimpíadas',
  'escola-publica': 'De escola pública', 'escola-publica-ouro-prata': 'De escola pública (só ouro e prata)',
  'brasileira-ouro-prata': 'Brasileiras (só ouro e prata)', afim: 'De área afim', 'afim-ouro-prata': 'De área afim (só ouro e prata)',
  'nao-informada': 'Abrangência não informada no edital', 'a-confirmar': 'Pontos ainda não confirmados',
  'jacob-palis-tm2': 'Jacob Palis e TM²', 'cone-sul-oim': 'Cone Sul e OIM', 'egmo-imo': 'EGMO e IMO',
};

/** `ids` na ordem do edital; `siglas` resolve as tabelas que têm o id de uma olimpíada. */
export function nomesDasTabelas(ids: string[], siglas: Map<string, string>): Map<string, string> {
  let n = 0;
  return new Map(ids.map((id) => [id, NOMES[id] ?? siglas.get(id) ?? `Tabela ${++n}`]));
}
