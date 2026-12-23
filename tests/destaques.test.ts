import { describe, expect, it } from 'vitest';
import { escolherDestaques, type Candidato } from '../src/lib/destaques';
import { escreverFiltro, lerFiltro, SEM_FILTRO } from '../src/lib/filtros';

const c = (universidade: string, nome: string, faixa: Candidato['faixa'], prazo = 1): Candidato => ({ universidade, nome, faixa, prazo });

describe('destaques', () => {
  it('maior chance primeiro, depois prazo mais próximo; no máximo 2 por universidade e 8 no total', () => {
    const lista = ['a', 'b', 'c', 'd', 'e'].flatMap((u, i) => [1, 2, 3].map((n) => c(u, `${u}${n}`, 'pode-concorrer', i)));
    lista.push(c('z', 'alta', 'alta', 99));
    const d = escolherDestaques(lista);
    expect(d).toHaveLength(8);
    expect(d[0]!.nome).toBe('alta');
    expect(d.slice(1, 4).map((x) => x.nome)).toEqual(['a1', 'a2', 'b1']);
  });
  it('com uma universidade só, completa até 5', () => {
    expect(escolherDestaques([1, 2, 3, 4, 5, 6, 7].map((n) => c('a', `${n}`, 'baixa')))).toHaveLength(5);
  });
});

describe('filtros na URL', () => {
  it('ida e volta', () => {
    const f = { ...SEM_FILTRO, universidade: 'ufc', busca: 'computação', abertas: true };
    expect(lerFiltro(escreverFiltro(f))).toEqual(f);
    expect(escreverFiltro(SEM_FILTRO)).toBe('');
  });
});
