import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { carregarTudo } from '../src/dados/carregar';
import { linksDosDados, relatorio, situacaoDoLink, vencidos } from '../src/lib/links';

/** Copia os dados fictícios, estraga o processo e tenta carregar. */
function comDefeito(estragar: (p: any) => void) {
  const pasta = mkdtempSync(join(tmpdir(), 'mmv-'));
  cpSync('tests/fixtures/dados', pasta, { recursive: true });
  const arquivo = join(pasta, 'universidades/ficticia/processo-2027.json');
  const p = JSON.parse(readFileSync(arquivo, 'utf8'));
  estragar(p);
  writeFileSync(arquivo, JSON.stringify(p));
  return () => carregarTudo(pasta);
}

describe('validação que barra o CI', () => {
  it('fonte ausente', () => expect(comDefeito((p) => { p.fontes = []; })).toThrow(/fontes/));
  it('data que não existe', () => {
    expect(comDefeito((p) => { p.inscricao.fecha = '2099-02-30T23:59-03:00'; })).toThrow(/não existe/);
  });
  it('inscrição que fecha antes de abrir', () => {
    expect(comDefeito((p) => { p.inscricao.fecha = '2025-01-01T23:59-03:00'; })).toThrow(/antes de abrir/);
  });
  it('olimpíada inexistente', () => {
    expect(comDefeito((p) => { p.cursos[0].aceitas[0].olimpiadaId = 'nenhuma'; })).toThrow(/sem cadastro/);
  });
  it('curso sem tabela', () => expect(comDefeito((p) => { p.cursos[0].aceitas[0].tabela = 'x'; })).toThrow(/tabela inexistente/));
  it('pontuação ausente sem marcação, e aceita quando marcada', () => {
    const vazia = (p: any) => { p.tabelas.vazia = {}; p.cursos[0].aceitas[0].tabela = 'vazia'; };
    expect(comDefeito(vazia)).toThrow(/sem marcação/);
    expect(comDefeito((p) => { vazia(p); p.tabelasSemPontos = ['vazia']; })).not.toThrow();
  });
});

describe('verificação periódica', () => {
  const dados = carregarTudo('tests/fixtures/dados');

  it('recusa de robô não é link quebrado', () => {
    expect([200, 404, 403, 401, 503, null].map(situacaoDoLink))
      .toEqual(['ok', 'quebrado', 'bloqueado', 'bloqueado', 'sem-resposta', 'sem-resposta']);
  });

  it('junta cada endereço uma vez, com quem o usa', () => {
    expect(linksDosDados(dados).get('https://exemplo.invalid/inscricao')!.size).toBeGreaterThan(0);
  });

  it('lista edital antigo e inscrição encerrada', () => {
    const texto = relatorio([], vencidos(dados, 2027, new Date('2100-01-02T12:00-03:00')));
    expect(texto).toContain('edital de 2026');
    expect(texto).toContain('encerradas em 2099-12-31');
    expect(relatorio([], [])).toBe('');
  });
});
