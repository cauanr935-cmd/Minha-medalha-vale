import type { Indice } from '../lib/modelo';
import { carregarSite } from './carregar';

export function montarIndice(): Indice {
  const s = carregarSite();
  return {
    olimpiadas: s.olimpiadas,
    universidades: s.universidades.map((d) => ({
      id: d.universidade.id,
      sigla: d.universidade.sigla,
      olimpiadas: [...new Set(d.processo.cursos.flatMap((c) => c.aceitas.map((a) => a.olimpiadaId)))],
    })),
    emBreve: s.emBreve.map((u) => u.sigla),
    repoUrl: process.env.REPO_URL ?? '',
    contatoUrl: process.env.CONTATO_URL ?? '',
  };
}
