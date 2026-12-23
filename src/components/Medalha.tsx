import { useId } from 'react';
import { nomeDaMedalha, svgMedalha } from '../lib/arte';
import type { Olimpiada } from '../motor/esquema';
import { NOME_PREMIO } from '../motor/textos';
import type { Medalha } from '../motor/tipos';

export const rotulo = (m: Medalha, o?: Olimpiada) =>
  `${NOME_PREMIO[m.premio]}, ${nomeDaMedalha(m, o)}, ${m.ano}`;

export function Desenho({ medalha, olimpiada }: { medalha: Medalha; olimpiada?: Olimpiada }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  // O SVG escapa o nome digitado (ver arte.ts).
  return <span className="arte" dangerouslySetInnerHTML={{ __html: svgMedalha(medalha, olimpiada, { id }) }} />;
}
