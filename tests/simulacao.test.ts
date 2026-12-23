import { describe, expect, it } from 'vitest';
import { carregarTudo } from '../src/dados/carregar';
import { comHipoteticas, comparar, jaTemIgualOuMelhor, valeMais } from '../src/lib/simulacao';
import type { Medalha } from '../src/motor/tipos';

const { universidades } = carregarTudo('tests/fixtures/dados');
const reais = carregarTudo('data').universidades;
const m = (olimpiadaId: string, premio: Medalha['premio'], id = 'a'): Medalha =>
  ({ id, olimpiadaId, ano: 2026, premio, ensinoMedio: true });

describe('medalhas imaginadas', () => {
  it('só valem se forem melhores que a da mesma edição, e tomam o lugar dela', () => {
    expect(jaTemIgualOuMelhor([m('obf', 'ouro')], m('obf', 'bronze', 'h'))).toBeDefined();
    expect(jaTemIgualOuMelhor([m('obf', 'bronze')], m('obf', 'ouro', 'h'))).toBeUndefined();
    expect(comHipoteticas([m('obf', 'bronze')], [m('obf', 'ouro', 'h')]).map((x) => x.id)).toEqual(['h']);
  });

  it('sem medalha de verdade, tudo o que abre é curso novo', () => {
    const r = comparar(universidades, [], [m('obf', 'ouro', 'h')], 2027);
    expect(r.flatMap((x) => x.novos.map((n) => n.curso.id))).toContain('fisica');
    expect(r.every((x) => x.mudaram.length === 0 && x.maisPontos === 0)).toBe(true);
  });

  it('não repete como novo o curso em que a medalha real já entrava', () => {
    const r = comparar(universidades, [m('obf', 'bronze')], [m('obf', 'ouro', 'h')], 2027);
    expect(r.flatMap((x) => x.novos.map((n) => n.curso.id))).not.toContain('fisica');
    expect(r.reduce((n, x) => n + x.maisPontos + x.mudaram.length, 0)).toBeGreaterThan(0);
  });
});

describe('o que vale mais para um curso', () => {
  it('ordena da maior pontuação para a menor em cada universidade', () => {
    const r = valeMais(reais, 'medicina');
    expect(r.length).toBeGreaterThan(1);
    for (const v of r) {
      const ouros = v.linhas.map((l) => l.pontos.ouro ?? -1);
      expect(ouros).toEqual([...ouros].sort((a, b) => b - a));
    }
  });

  it('não mostra pontos quando o edital não informa e ignora busca curta', () => {
    const usp = valeMais(reais, 'medicina').find((v) => v.universidade.id === 'usp')!;
    expect(usp.linhas).toHaveLength(1);
    expect(usp.linhas[0]!.pontos).toEqual({});
    expect(valeMais(reais, 'me')).toEqual([]);
  });
});
