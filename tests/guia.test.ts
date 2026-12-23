import { describe, expect, it } from 'vitest';
import { carregarTudo, soLinksSeNaoConferido } from '../src/dados/carregar';
import { avisoDeEdicao, passa } from '../src/lib/guia';

const { guias } = carregarTudo('data');
const todos = { area: '', serie: '', rede: '', custo: '' };
const obfep = { area: 'fisica', series: '9ef 1em', rede: 'publica', custo: 'gratuita' };

describe('guia das olimpíadas', () => {
  it('toda data tem link e cai na edição do guia ou na virada do ano', () => {
    for (const g of guias) {
      for (const d of g.datas) expect([g.edicao, g.edicao + 1], `${g.olimpiadaId}: ${d.nome}`).toContain(Number(d.de.slice(0, 4)));
    }
  });

  it('sem conferência humana, sobram só os links', () => {
    const g = { ...guias[0]!, conferidoPor: undefined };
    const s = soLinksSeNaoConferido(g);
    expect([s.datas, s.custo, s.paraQuem, s.rede]).toEqual([[], null, null, null]);
    expect(s.site).toBe(g.site);
    expect(soLinksSeNaoConferido({ ...g, conferidoPor: 'teste' }).datas).toEqual(g.datas);
  });

  it('avisa quando as datas são da edição anterior', () => {
    expect(avisoDeEdicao(2026, 2027)).toContain('edição de 2026');
    expect(avisoDeEdicao(2027, 2027)).toBe('Edição de 2027.');
  });

  it('filtra, sem esconder quem não informa', () => {
    expect(passa(obfep, todos)).toBe(true);
    expect(passa(obfep, { ...todos, rede: 'privada' })).toBe(false);
    expect(passa(obfep, { ...todos, serie: '8ef' })).toBe(false);
    expect(passa({ ...obfep, rede: '', custo: '' }, { ...todos, rede: 'privada', custo: 'paga' })).toBe(true);
  });
});
