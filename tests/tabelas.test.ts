import { describe, expect, it } from 'vitest';
import { carregarTudo } from '../src/dados/carregar';
import { nomesDasTabelas } from '../src/lib/tabelas';

const { olimpiadas, universidades } = carregarTudo('data');
const siglas = new Map(olimpiadas.map((o) => [o.id, o.sigla]));

describe('nenhum código interno visível ao aluno', () => {
  it.each(universidades.map((d) => [d.universidade.sigla, d] as const))('%s', (_, d) => {
    const nomes = [...nomesDasTabelas(Object.keys(d.processo.tabelas), siglas).values()];
    expect(nomes.filter((n) => /^[a-z]|^\d|-[a-z0-9]+-|^x-/.test(n))).toEqual([]);
    expect(new Set(nomes).size).toBe(nomes.length);
    for (const c of d.processo.cursos) {
      const texto = [c.nome, c.turno, c.cidade].filter(Boolean).join(' | ');
      expect(texto.split('(').length).toBe(texto.split(')').length);
      expect(texto).not.toMatch(/nortuno|\s{2}/);
    }
  });
});
