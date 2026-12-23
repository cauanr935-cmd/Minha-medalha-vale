/** Os dados reais passam no esquema e batem com os totais que cada edital declara. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as esquema from '../src/motor/esquema';
import { carregarTudo } from '../src/dados/carregar';
import { avaliarProcesso } from '../src/motor/calcular';

const dados = carregarTudo('data');
const de = (id: string) => dados.universidades.find((d) => d.universidade.id === id)!;

describe('dados reais', () => {
  it.each([
    ['usp', 233], ['ufc', 127], ['unicamp', 136], ['ufabc', 20], ['unesp', 461],
    ['ufcg', 70], ['impa-tech', 90], ['fgv-eppg', 35], ['fgv-eesp', 4],
    // 180 no edital; as 10 de Gestão Comercial ficam de fora (ver docs/divergencias.md).
    ['ufms', 170], ['uenf', 41],
  ])('%s: a soma das vagas é a do edital (%i)', (id, total) => {
    expect(de(id).processo.cursos.reduce((s, c) => s + c.vagas!, 0)).toBe(total);
  });

  it('nenhum arquivo guarda CPF', () => {
    expect(JSON.stringify(dados)).not.toMatch(/\d{3}\.\d{3}\.\d{3}-\d{2}|\*{3}\.\d{3}/);
  });

  it('um ouro na OBMEP abre cursos em todas as universidades, sem quebrar o motor', () => {
    // O edital do Inteli não lista a OBMEP entre as olimpíadas aceitas.
    for (const d of dados.universidades.filter((u) => u.universidade.id !== 'inteli')) {
      const r = avaliarProcesso(d.processo, [
        { id: 'm', olimpiadaId: 'obmep', ano: 2025, premio: 'ouro', ensinoMedio: true },
      ], d.cortes);
      expect(r.cursos.some((c) => c.faixa !== 'nao-elegivel'), d.universidade.sigla).toBe(true);
    }
  });

  it('Mandacaru e BIMAP existem na busca e não são aceitas por ninguém', () => {
    const aceitas = new Set(dados.universidades.flatMap((d) => d.processo.cursos.flatMap((c) => c.aceitas.map((a) => a.olimpiadaId))));
    for (const id of ['mandacaru', 'bimap']) {
      expect(dados.olimpiadas.some((o) => o.id === id)).toBe(true);
      expect(aceitas.has(id)).toBe(false);
    }
  });
});

describe('guia de contribuição', () => {
  const guia = readFileSync('CONTRIBUTING.md', 'utf8');
  const blocos = [...guia.matchAll(/<!-- esquema: (\w+) -->\n```json\n([\s\S]*?)```/g)];

  it('os exemplos passam no esquema real', () => {
    expect(blocos.map((b) => b[1])).toEqual(['Universidade', 'Olimpiada', 'Processo', 'Corte']);
    for (const [, nome, json] of blocos) {
      const e = esquema[nome as 'Universidade' | 'Olimpiada' | 'Processo' | 'Corte'];
      expect(() => e.parse(JSON.parse(json!)), nome).not.toThrow();
    }
  });
});
