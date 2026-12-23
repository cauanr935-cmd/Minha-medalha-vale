import { describe, expect, it } from 'vitest';
import olimpiadas from '../data/olimpiadas.json';
import { svgMedalha } from '../src/lib/arte';
import { MODELOS } from '../src/lib/modelos';

describe('desenho da medalha', () => {
  it('escapa o nome digitado, que pode vir de um link compartilhado', () => {
    const nomeLivre = '<img onerror=x>';
    for (const premio of ['ouro', 'mencao'] as const) {
      const svg = svgMedalha({ id: 'a', olimpiadaId: null, nomeLivre, ano: 2025, premio, ensinoMedio: true }, undefined, { id: 'a' });
      expect(svg).not.toContain('<img');
      expect(svg).toContain('&#60;img');
    }
  });

  it('todo modelo corresponde a uma olimpíada cadastrada', () => {
    const ids = new Set(olimpiadas.map((o) => o.id));
    expect(Object.keys(MODELOS).filter((id) => !ids.has(id))).toEqual([]);
  });
});
