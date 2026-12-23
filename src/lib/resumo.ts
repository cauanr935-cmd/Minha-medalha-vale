/** Junta o resultado do motor com os dados para a tela e a imagem. */
import { avaliarProcesso } from '../motor/calcular';
import type { Olimpiada } from '../motor/esquema';
import { NOME_MOTIVO } from '../motor/textos';
import type { Faixa, Medalha, ResultadoCurso, ResultadoProcesso } from '../motor/tipos';
import type { ArquivoUniversidade, Indice } from './modelo';

export const ORDEM_FAIXA: Faixa[] = ['alta', 'media', 'baixa', 'pode-concorrer', 'nao-elegivel'];

export type Avaliada = ArquivoUniversidade & { resultado: ResultadoProcesso };

export const precisaCarregar = (indice: Indice, medalhas: Medalha[]) =>
  indice.universidades.filter((u) => medalhas.some((m) => m.olimpiadaId && u.olimpiadas.includes(m.olimpiadaId)));

export const avaliar = (arquivos: ArquivoUniversidade[], medalhas: Medalha[], ciclo: number): Avaliada[] =>
  arquivos.map((a) => ({ ...a, resultado: avaliarProcesso(a.processo, medalhas, a.cortes, ciclo) }));

export const elegivel = (c: ResultadoCurso) => c.faixa !== 'nao-elegivel';

export function contar(avaliadas: Avaliada[]) {
  const porUniversidade = avaliadas.map((a) => a.resultado.cursos.filter(elegivel).length);
  return {
    universidades: porUniversidade.filter(Boolean).length,
    cursos: porUniversidade.reduce((s, n) => s + n, 0),
  };
}

export const fraseResumo = ({ universidades, cursos }: { universidades: number; cursos: number }) =>
  cursos === 0
    ? 'Ainda não achamos curso em que suas medalhas entrem.'
    : `Suas medalhas abrem portas em ${universidades} ${universidades === 1 ? 'universidade' : 'universidades'} e ${cursos} ${cursos === 1 ? 'curso' : 'cursos'}.`;

export type NaoContou = { medalha: Medalha; motivos: string[]; desconhecida: boolean };

/** Medalhas que não entraram na conta de nenhum curso, com o porquê (spec, seções 3.2 e 5.4). */
export function naoContaram(
  indice: Indice, avaliadas: Avaliada[], medalhas: Medalha[], porId: Map<string, Olimpiada>,
): NaoContou[] {
  const saida: NaoContou[] = [];
  for (const medalha of medalhas) {
    const contou = avaliadas.some((a) => a.resultado.cursos.some(
      (c) => [...c.usadas, ...c.reservas].some((p) => p.medalha.id === medalha.id),
    ));
    if (contou) continue;
    const o = medalha.olimpiadaId ? porId.get(medalha.olimpiadaId) : undefined;
    if (!o) {
      saida.push({
        medalha, desconhecida: true,
        motivos: [`Ainda não reconhecemos a "${medalha.nomeLivre ?? medalha.olimpiadaId}", então ela não pontua. A conquista continua no seu quadro.`],
      });
      continue;
    }
    if (!indice.universidades.some((u) => u.olimpiadas.includes(o.id))) {
      saida.push({
        medalha, desconhecida: false,
        motivos: [`A ${o.sigla} não aparece em nenhum edital que conferimos até agora. A conquista continua no seu quadro.`],
      });
      continue;
    }
    const motivos: string[] = [];
    for (const a of avaliadas) {
      const vistos = new Set<string>();
      for (const c of a.resultado.cursos) {
        for (const e of c.excluidas) if (e.medalha.id === medalha.id && e.motivo !== 'nao-aceita') vistos.add(NOME_MOTIVO[e.motivo]);
      }
      if (vistos.size) motivos.push(`${a.universidade.sigla}: ${[...vistos].join('; ')}.`);
    }
    saida.push({ medalha, desconhecida: false, motivos });
  }
  return saida;
}
