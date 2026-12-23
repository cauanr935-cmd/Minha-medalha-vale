import { useEffect, useState } from 'react';
import { estadoDaInscricao, prazoRestante, quandoAbre } from '../lib/inscricao';
import type { Processo } from '../motor/esquema';

export type Prazo = { id: string; sigla: string; ingresso: number; inscricao: Processo['inscricao'] };

/** Calculado no navegador, na hora da visita: o build não sabe que dia é hoje. */
export default function Prazos({ prazos, ciclo }: { prazos: Prazo[]; ciclo: number }) {
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => setAgora(new Date()), []);
  if (!agora) return null;

  const com = (estado: string, data: 'abre' | 'fecha') => prazos
    .filter((p) => estadoDaInscricao(p, ciclo, agora) === estado)
    .sort((a, b) => Date.parse(a.inscricao[data]!) - Date.parse(b.inscricao[data]!));
  const abertas = com('aberta', 'fecha');
  const futuras = com('futura', 'abre');

  const lista = (itens: Prazo[], texto: (p: Prazo) => string, link: string) => (
    <ul className="mt-2 space-y-2">
      {itens.map((p) => (
        <li key={p.id} className="cartao">
          <p className="flex flex-wrap items-baseline justify-between gap-x-3">
            <a className="py-1 text-lg font-bold" href={`/universidades/${p.id}`}>{p.sigla}</a>
            <a className="py-1 text-sm" href={p.inscricao.url} target="_blank" rel="noopener">{link}<span className="sr-only">: {p.sigla}</span></a>
          </p>
          <p className="text-sm font-bold">{texto(p)}</p>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mt-8 space-y-6">
      <section aria-labelledby="abertas">
        <h2 id="abertas" className="text-xl">Inscrições abertas agora</h2>
        {abertas.length
          ? lista(abertas, (p) => prazoRestante(p, agora), 'Inscrição oficial')
          : <p className="mt-2 text-sm">Nenhuma inscrição aberta agora nas universidades que conferimos.</p>}
      </section>
      {futuras.length > 0 && (
        <section aria-labelledby="em-breve">
          <h2 id="em-breve" className="text-xl">Abrem em breve</h2>
          {lista(futuras, (p) => quandoAbre(p, agora), 'Página oficial')}
        </section>
      )}
    </div>
  );
}
