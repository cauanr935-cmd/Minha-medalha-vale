import { useSyncExternalStore } from 'react';
import { alternarCurso, assinarPlano, avisoDeLimite, planoAtual, temCurso } from '../lib/plano';

export default function BotaoPlano({ universidade, sigla, curso, nome, max }: {
  universidade: string; sigla: string; curso: string; nome: string; max: number;
}) {
  const plano = useSyncExternalStore(assinarPlano, planoAtual, planoAtual);
  const salvo = temCurso(plano, universidade, curso);
  const aviso = salvo ? avisoDeLimite(sigla, plano.cursos.filter((x) => x.u === universidade).length, max) : null;
  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-x-4">
        <button type="button" className="botao botao-contorno text-sm" aria-pressed={salvo}
          onClick={() => alternarCurso(universidade, curso)}>
          {salvo ? '✓ No meu plano' : 'Salvar no meu plano'}<span className="sr-only">: {nome}, {sigla}</span>
        </button>
        {salvo && <a className="py-2 text-sm font-bold" href="/plano">Ver meu plano</a>}
      </div>
      {aviso && <p role="status" className="mt-1 text-sm font-bold text-[#ffd84d]">{aviso}</p>}
    </div>
  );
}
