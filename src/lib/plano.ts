/** "Meu plano": cursos salvos e documentos marcados. Fica só no aparelho, separado das medalhas. */
export type CursoSalvo = { u: string; c: string };
export type Plano = { cursos: CursoSalvo[]; feitos: string[] };

const CHAVE = 'minha-medalha-vale:plano:v1';
const VAZIO: Plano = { cursos: [], feitos: [] };

export function lerPlano(texto: string | null): Plano {
  try {
    const p = JSON.parse(texto ?? 'null') as Partial<Plano> | null;
    return {
      cursos: (p?.cursos ?? []).filter((x) => typeof x?.u === 'string' && typeof x.c === 'string'),
      feitos: (p?.feitos ?? []).filter((x) => typeof x === 'string'),
    };
  } catch {
    return VAZIO;
  }
}

const ouvintes = new Set<() => void>();
// Sem armazenamento (modo privado, cota), o plano segue em memória.
let memoria: string | null = null;
let texto: string | null | undefined;
let atual = VAZIO;

/** O mesmo objeto enquanto nada mudar (exigência do useSyncExternalStore). */
export function planoAtual(): Plano {
  let novo = memoria;
  try { novo = localStorage.getItem(CHAVE) ?? memoria; } catch { /* usa a memória */ }
  if (novo !== texto) {
    texto = novo;
    atual = lerPlano(novo);
  }
  return atual;
}

export function assinarPlano(ouvir: () => void) {
  ouvintes.add(ouvir);
  globalThis.addEventListener?.('storage', ouvir);
  return () => {
    ouvintes.delete(ouvir);
    globalThis.removeEventListener?.('storage', ouvir);
  };
}

function gravar(p: Plano) {
  memoria = JSON.stringify(p);
  try { localStorage.setItem(CHAVE, memoria); } catch { /* fica em memória */ }
  ouvintes.forEach((o) => o());
}

export const temCurso = (p: Plano, u: string, c: string) => p.cursos.some((x) => x.u === u && x.c === c);

export function alternarCurso(u: string, c: string) {
  const p = planoAtual();
  gravar({ ...p, cursos: temCurso(p, u, c) ? p.cursos.filter((x) => x.u !== u || x.c !== c) : [...p.cursos, { u, c }] });
}

export function alternarFeito(chave: string) {
  const p = planoAtual();
  gravar({ ...p, feitos: p.feitos.includes(chave) ? p.feitos.filter((x) => x !== chave) : [...p.feitos, chave] });
}

/** Aviso quando os cursos salvos de uma universidade passam do limite do edital. */
export const avisoDeLimite = (sigla: string, salvos: number, max: number) =>
  salvos > max
    ? `Você salvou ${salvos} cursos da ${sigla}, mas o edital permite ${max === 1 ? 'só 1' : `até ${max}`}. Escolha antes de se inscrever.`
    : null;
