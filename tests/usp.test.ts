/** Exemplos tirados do Edital PRG/DIVACAD nº 1/2026 (ingresso 2027). */
import { describe, expect, it } from 'vitest';
import { carregarTudo } from '../src/dados/carregar';
import { avaliarProcesso } from '../src/motor/calcular';
import { frase } from '../src/motor/textos';
import { medalha } from './motor/ficticios';

const p = carregarTudo('data').universidades.find((d) => d.universidade.id === 'usp')!.processo;
const elegiveis = (...m: Parameters<typeof avaliarProcesso>[1]) =>
  avaliarProcesso(p, m).cursos.filter((c) => c.faixa !== 'nao-elegivel');

describe('USP 2027, conforme o edital', () => {
  it('233 vagas, 3 cursos, inscrição de 04/01 8h a 15/01 12h, taxa de R$ 50 até 18/01', () => {
    expect(p.cursos.reduce((s, c) => s + (c.vagas ?? 0), 0)).toBe(233); // Anexo I
    expect(p.maxCursos).toBe(3); // item 2.8
    expect(p.inscricao).toMatchObject({ abre: '2027-01-04T08:00-03:00', fecha: '2027-01-15T12:00-03:00' }); // item 2.1
    expect(p.taxa).toMatchObject({ valor: 50, pagarAte: '2027-01-18' }); // item 2.2
  });

  it('ouro na OBMEP no ensino médio pode concorrer, sem pontos inventados', () => {
    const r = elegiveis(medalha('ouro', { olimpiadaId: 'obmep' }));
    expect(r).toHaveLength(p.cursos.length); // Anexo II: a OBMEP vale para todos os cursos
    expect(r.every((c) => c.faixa === 'pode-concorrer' && c.pontos === null)).toBe(true);
    expect(frase(p, r[0]!)).toContain('ainda não confirmamos quantos pontos');
  });

  it('medalha fora do ensino médio não conta (item 2.4.5)', () => {
    expect(elegiveis(medalha('ouro', { olimpiadaId: 'obmep', ensinoMedio: false }))).toHaveLength(0);
  });

  it('olimpíada fora do Anexo II não conta', () => {
    expect(elegiveis(medalha('ouro', { olimpiadaId: 'canguru' }), medalha('ouro', { olimpiadaId: 'oba' }))).toHaveLength(0);
  });

  it('o edital não limita o ano dentro do ensino médio', () => {
    expect(elegiveis(medalha('bronze', { olimpiadaId: 'imo', ano: 2022 })).length).toBeGreaterThan(0);
  });

  it('mínimo por curso vem do Anexo IV', () => {
    expect([...new Set(p.cursos.map((c) => c.pontuacaoMinima))].sort()).toContain(3);
  });
});
