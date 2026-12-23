import { describe, expect, it } from 'vitest';
import { carregarTudo } from '../src/dados/carregar';
import { avaliarProcesso } from '../src/motor/calcular';
import { frase } from '../src/motor/textos';

describe('medalha como parte da seleção', () => {
  it('Inteli fala em acertos e avisa que há outras etapas', () => {
    const { processo } = carregarTudo('data').universidades.find((u) => u.universidade.id === 'inteli')!;
    const medalha = { id: 'm', olimpiadaId: 'obm', ano: 2025, premio: 'prata' as const, ensinoMedio: true };
    const texto = frase(processo, avaliarProcesso(processo, [medalha]).cursos[0]!);
    expect(texto).toContain('há outras etapas');
    expect(texto).toContain('18 acertos na prova');
    expect(processo.outrasEtapas?.length).toBeGreaterThan(0);
  });
});
