/** Formato dos JSON que o build publica em /dados. */
import type { Corte, Olimpiada, Processo, Universidade } from '../motor/esquema';

export type UniversidadeResumo = { id: string; sigla: string; olimpiadas: string[] };
export type Indice = {
  olimpiadas: Olimpiada[];
  universidades: UniversidadeResumo[];
  emBreve: string[];
  repoUrl: string;
  contatoUrl: string;
};
export type ArquivoUniversidade = { universidade: Universidade; processo: Processo; cortes: Corte[] };
