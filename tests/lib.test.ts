import { describe, expect, it } from 'vitest';
import { carregarTudo } from '../src/dados/carregar';
import { buscar } from '../src/lib/busca';
import { linkDeIssue } from '../src/lib/correcao';
import { situacaoDaInscricao } from '../src/lib/inscricao';
import { codificar, decodificar, mesmaMedalha } from '../src/lib/medalhas';
import { medalha, processo } from './motor/ficticios';

const { olimpiadas } = carregarTudo('data');
const primeira = (q: string) => buscar(q, olimpiadas)[0]?.id;

describe('busca de olimpíada', () => {
  it.each([
    ['obmep', 'obmep'], ['OBMEP', 'obmep'], ['obmpe', 'obmep'], ['canguru', 'canguru'], ['cangurú', 'canguru'],
    ['mandacaru', 'mandacaru'], ['bimap', 'bimap'], ['obq', 'obq'],
  ])('"%s" encontra %s', (q, id) => expect(primeira(q)).toBe(id));

  it('"astronomia" e erro de digitação trazem a OBA', () => {
    expect(buscar('astronomia', olimpiadas).map((o) => o.id)).toContain('oba');
    expect(buscar('astronimia', olimpiadas).map((o) => o.id)).toContain('oba');
  });
  it('lixo não encontra nada', () => expect(buscar('zzzzqq', olimpiadas)).toEqual([]));
});

describe('link compartilhável', () => {
  const lista = [
    medalha('ouro', { olimpiadaId: 'obmep' }),
    medalha('mencao', { olimpiadaId: null, nomeLivre: 'Olimpíada do bairro, fase 2.5', ensinoMedio: false }),
  ];
  it('ida e volta preserva tudo, inclusive nome livre com pontuação', () => {
    const volta = decodificar(codificar(lista))!;
    expect(volta).toHaveLength(2);
    volta.forEach((m, i) => expect(mesmaMedalha(m, lista[i]!)).toBe(true));
    expect(volta[1]!.ensinoMedio).toBe(false);
  });
  it.each(['', '#', '#m=', '#m=<script>', '#m=obmep.abc.o.1', '#m=_.2025.o.1.%E0%A4%A'])(
    'entrada ruim "%s" não quebra', (f) => expect(decodificar(f)).toBeNull(),
  );
});

describe('situação da inscrição', () => {
  const p = processo({ inscricao: { abre: '2027-01-04T08:00-03:00', fecha: '2027-01-15T12:00-03:00', url: 'https://x.invalid' } });
  it('abre, aberta e encerrada', () => {
    expect(situacaoDaInscricao(p, 2027, new Date('2026-12-22')).texto).toBe('Inscrições abrem em 04/01/2027');
    expect(situacaoDaInscricao(p, 2027, new Date('2027-01-10')).aberta).toBe(true);
    expect(situacaoDaInscricao(p, 2027, new Date('2027-02-01')).texto).toContain('encerradas');
  });
  it('edital antigo nunca projeta data', () => {
    const s = situacaoDaInscricao({ ...p, ingresso: 2026 }, 2027, new Date('2027-01-10'));
    expect(s.aberta).toBe(false);
    expect(s.texto).toBe('Data de inscrição ainda não publicada');
    expect(s.anterior).toContain('No ano passado');
  });
});

describe('achou um erro', () => {
  it('sem repositório configurado não há link', () => expect(linkDeIssue('', 'corrigir-dado', {})).toBeNull());
  it('preenche o modelo', () => {
    expect(linkDeIssue('https://github.com/a/b', 'corrigir-dado', { curso: 'x' }))
      .toBe('https://github.com/a/b/issues/new?template=corrigir-dado.yml&curso=x');
  });
});
