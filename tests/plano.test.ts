import { describe, expect, it } from 'vitest';
import { carregarTudo, semPlanoNaoConferido } from '../src/dados/carregar';
import { gerarIcs } from '../src/lib/ics';
import { avisoDeLimite, lerPlano } from '../src/lib/plano';
import type { Processo } from '../src/motor/esquema';

const unesp = carregarTudo('data').universidades.find((d) => d.universidade.id === 'unesp')!.processo;
const antes = new Date('2026-12-23T12:00-03:00');
const ics = (p: Processo, agora = antes) => gerarIcs([{ sigla: 'Unesp', processo: p }], 2027, agora);

describe('calendário', () => {
  const texto = ics(unesp)!.replace(/\r\n /g, '');

  it('tem início e fim em UTC, com lembretes de 7 dias e 1 dia', () => {
    expect(texto).toContain('DTSTART:20261211T190000Z');
    expect(texto).toContain('DTSTART:20270104T025900Z'); // 03/01 às 23h59 em São Paulo
    expect(texto.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(texto.match(/TRIGGER:-P7D/g)).toHaveLength(2);
    expect(texto.match(/TRIGGER:-P1D/g)).toHaveLength(2);
  });

  it('não passa de 75 bytes por linha e escapa vírgulas', () => {
    const linhas = ics(unesp)!.split('\r\n');
    expect(Math.max(...linhas.map((l) => new TextEncoder().encode(l).length))).toBeLessThanOrEqual(75);
    expect(ics({ ...unesp, inscricao: { ...unesp.inscricao, url: 'https://x.br/a,b' } })).toContain('a\\,b');
  });

  it('sem horário no edital, o encerramento é um evento de dia inteiro', () => {
    const p = { ...unesp, inscricao: { ...unesp.inscricao, horarioNaoInformado: true } };
    expect(ics(p)).toContain('DTSTART;VALUE=DATE:20270103');
  });

  it('não gera nada para edital de ano anterior nem para inscrição encerrada', () => {
    expect(ics({ ...unesp, ingresso: 2026 })).toBeNull();
    expect(ics(unesp, new Date('2027-01-04T00:00-03:00'))).toBeNull();
  });
});

describe('plano salvo', () => {
  it('ignora texto corrompido e itens malformados', () => {
    expect(lerPlano('{')).toEqual({ cursos: [], feitos: [] });
    expect(lerPlano('{"cursos":[{"u":"usp","c":"x"},{"u":1}],"feitos":[2,"a"]}'))
      .toEqual({ cursos: [{ u: 'usp', c: 'x' }], feitos: ['a'] });
  });

  it('avisa só quando passa do limite', () => {
    expect(avisoDeLimite('USP', 2, 2)).toBeNull();
    expect(avisoDeLimite('USP', 3, 2)).toContain('até 2');
    expect(avisoDeLimite('X', 2, 1)).toContain('só 1');
  });
});

describe('documentos e taxa ainda não conferidos', () => {
  const p: Processo = {
    ...unesp, documentos: ['d'], taxa: { valor: 0, isencao: [] },
    fontePlano: { url: 'https://x.br', oficial: true },
  };

  it('ficam fora do site até alguém conferir', () => {
    expect(semPlanoNaoConferido(p)).not.toHaveProperty('documentos');
    expect(semPlanoNaoConferido(p)).not.toHaveProperty('taxa');
    expect(semPlanoNaoConferido({ ...p, fontePlano: { ...p.fontePlano!, conferidoPor: 'teste' } }).documentos).toEqual(['d']);
  });
});
