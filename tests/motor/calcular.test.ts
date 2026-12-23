/** Os 14 testes obrigatórios (spec, seção 9) e os casos de borda do motor. */
import { describe, expect, it } from 'vitest';
import { avaliarProcesso } from '../../src/motor/calcular';
import { avisoEditalAntigo, frase } from '../../src/motor/textos';
import { corte, curso, medalha, processo, TABELA_NACIONAL } from './ficticios';

const um = (...a: Parameters<typeof avaliarProcesso>) => avaliarProcesso(...a).cursos[0]!;
/** Cortes 170 (2026) e 200 (2027), com a mesma tabela. */
const comCortes = () => processo({ mesmaTabelaQue: [2026] });
const DOIS_CORTES = [corte(170, { ingresso: 2026 }), corte(200)];

describe('uma premiação por competição e edição', () => {
  const p = processo({ estrategia: 'soma', umaPorEdicao: true });
  it('conta só a maior da mesma olimpíada no mesmo ano', () => {
    const r = um(p, [medalha('bronze'), medalha('ouro')]);
    expect(r.pontos).toBe(200);
    expect(r.reservas).toHaveLength(1);
  });
  it('anos ou olimpíadas diferentes continuam somando', () => {
    expect(um(p, [medalha('ouro'), medalha('bronze', { ano: 2024 }), medalha('prata', { olimpiadaId: 'ofa' })]).pontos).toBe(510);
  });
});

describe('testes obrigatórios', () => {
  it('1. estratégia melhor usa só a maior', () => {
    expect(um(processo(), [medalha('ouro'), medalha('prata')]).pontos).toBe(200);
  });
  it('2. estratégia soma soma tudo', () => {
    expect(um(processo({ estrategia: 'soma' }), [medalha('ouro'), medalha('bronze')]).pontos).toBe(340);
  });
  it('3. só honra ao mérito com exigeMedalha: não elegível, com motivo', () => {
    const r = um(processo({ exigeMedalha: true }), [medalha('mencao')]);
    expect(r.faixa).toBe('nao-elegivel');
    expect(r.requisitos).toContainEqual({ tipo: 'exige-medalha' });
  });
  it('4. medalha fora da janela é excluída por ano', () => {
    const r = um(processo({ anosAceitos: { de: 2025, ate: 2026 } }), [medalha('ouro', { ano: 2024 })]);
    expect(r.excluidas.map((e) => e.motivo)).toEqual(['ano']);
  });
  it('5. edital antigo desloca a janela e avisa', () => {
    const r = avaliarProcesso(processo({ ingresso: 2026, anosAceitos: { de: 2022, ate: 2025 } }), [], [], 2027);
    expect(r.janela).toEqual({ de: 2023, ate: 2026 });
    expect(r.editalAntigo).toBe(true);
    expect(avisoEditalAntigo(2026, 2027)).toBe(
      'Estimativa baseada no edital de 2026. O de 2027 ainda não está aqui e pode mudar.',
    );
  });
  it('6. olimpíada fora da lista do curso', () => {
    const r = um(processo(), [medalha('ouro', { olimpiadaId: 'outra' })]);
    expect(r.excluidas.map((e) => e.motivo)).toEqual(['nao-aceita']);
  });
  it('7. empate com o maior corte é Média', () => {
    const r = um(comCortes(), [medalha('ouro')], DOIS_CORTES);
    expect(r.faixa).toBe('media');
    expect(r.empate).toBe(true);
    expect(frase(comCortes(), r)).toContain('empate');
  });
  it('8. acima do maior corte é Alta', () => {
    const p = { ...comCortes(), estrategia: 'soma' as const };
    expect(um(p, [medalha('ouro'), medalha('bronze')], DOIS_CORTES).faixa).toBe('alta');
  });
  it('9. abaixo do menor corte é Baixa', () => {
    expect(um(comCortes(), [medalha('bronze')], DOIS_CORTES).faixa).toBe('baixa');
  });
  it('10. só posição: pode concorrer, mostrando a posição', () => {
    const p = processo();
    const r = um(p, [medalha('ouro')], [corte(58, { tipo: 'posicao', ingresso: 2025 })]);
    expect(r.faixa).toBe('pode-concorrer');
    expect(frase(p, r)).toContain('Em 2025, a lista andou até o 58º colocado.');
  });
  it('11. mínimo de 5 pontos com 3: faltam 2 pontos', () => {
    const p = processo({ tabelas: { nacional: { ouro: 3 } }, cursos: [curso({ pontuacaoMinima: 5 })] });
    const r = um(p, [medalha('ouro')]);
    expect(r.faixa).toBe('nao-elegivel');
    expect(frase(p, r)).toContain('faltam 2 pontos');
  });
  it('12. corte de ano com outra tabela é ignorado', () => {
    const r = um(processo(), [medalha('ouro')], [corte(500, { ingresso: 2026 })]);
    expect(r.cortes).toEqual([]);
    expect(r.faixa).toBe('pode-concorrer');
  });
  it('13. a mesma medalha vale pontos diferentes em cada curso', () => {
    const p = processo({
      tabelas: { nacional: TABELA_NACIONAL, fisica: { ouro: 90 } },
      cursos: [curso(), curso({ id: 'curso-b', aceitas: [{ olimpiadaId: 'oma', tabela: 'fisica' }] })],
    });
    expect(avaliarProcesso(p, [medalha('ouro')]).cursos.map((c) => c.pontos)).toEqual([200, 90]);
  });
  it('14. medalha do fundamental com exigeEnsinoMedio é excluída por nível', () => {
    const r = um(processo({ exigeEnsinoMedio: true }), [medalha('ouro', { ensinoMedio: false })]);
    expect(r.excluidas.map((e) => e.motivo)).toEqual(['nivel']);
  });
});

describe('bordas', () => {
  it('sem medalha nenhuma não é elegível', () => {
    expect(um(processo(), []).faixa).toBe('nao-elegivel');
  });
  it('respeita o limite de premiações na soma', () => {
    const p = processo({ estrategia: 'soma', maxPremiacoes: 2 });
    const r = um(p, [medalha('bronze'), medalha('ouro'), medalha('prata')]);
    expect(r.pontos).toBe(370);
    expect(r.reservas).toHaveLength(1);
  });
  it('tabela vazia não inventa pontos', () => {
    const r = um(processo({ tabelas: { nacional: {} } }), [medalha('ouro')]);
    expect(r.excluidas.map((e) => e.motivo)).toEqual(['sem-pontuacao-confirmada']);
  });
  it('usa só a última chamada de cada ano', () => {
    const r = um(processo(), [medalha('prata')], [corte(200, { chamada: 1 }), corte(140, { chamada: 3 })]);
    expect(r.faixa).toBe('alta');
  });
  it('corte antigo demais fica de fora', () => {
    const p = processo({ mesmaTabelaQue: [2023] });
    expect(um(p, [medalha('ouro')], [corte(100, { ingresso: 2023 })]).cortes).toEqual([]);
  });
  it('sem limite de anos aceita premiação antiga', () => {
    expect(um(processo({ anosAceitos: null }), [medalha('ouro', { ano: 2019 })]).pontos).toBe(200);
  });
  it('um ano só de histórico é dito no texto', () => {
    const p = processo();
    expect(frase(p, um(p, [medalha('ouro')], [corte(170)]))).toContain('apenas um ano');
  });
  it('nenhuma frase promete nada nem usa porcentagem', () => {
    const p = comCortes();
    for (const m of ['ouro', 'prata', 'bronze'] as const) {
      const f = frase(p, um(p, [medalha(m)], DOIS_CORTES));
      expect(f).not.toMatch(/%|garant|vai passar/i);
    }
  });
});
