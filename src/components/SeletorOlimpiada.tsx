import { useId, useState, type Ref } from 'react';
import { buscar } from '../lib/busca';
import type { Olimpiada } from '../motor/esquema';

export type Escolha = { id: string | null; texto: string } | null;

type Props = {
  olimpiadas: Olimpiada[];
  escolha: Escolha;
  aoEscolher: (e: Escolha) => void;
  ref?: Ref<HTMLInputElement>;
};

export default function SeletorOlimpiada({ olimpiadas, escolha, aoEscolher, ref }: Props) {
  const base = useId();
  const [consulta, setConsulta] = useState('');
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const achadas = consulta.trim() ? buscar(consulta, olimpiadas, 6) : [];
  const total = achadas.length + 1; // + "Não achei a minha"

  function selecionar(i: number) {
    const o = achadas[i];
    aoEscolher(o ? { id: o.id, texto: o.sigla } : { id: null, texto: consulta.trim() });
    setConsulta('');
    setAberto(false);
  }

  function tecla(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setAberto(true);
      setAtivo((a) => (a + (e.key === 'ArrowDown' ? 1 : total - 1)) % total);
    } else if (e.key === 'Enter' && aberto) {
      e.preventDefault();
      selecionar(ativo);
    } else if (e.key === 'Escape') setAberto(false);
  }

  const nomeLivre = escolha?.id === null;
  return (
    <div>
      <label htmlFor={base} className="block font-bold">Olimpíada</label>
      <input
        ref={ref} id={base} className="campo" type="text" autoComplete="off"
        role="combobox" aria-expanded={aberto} aria-controls={`${base}-lista`} aria-autocomplete="list"
        aria-activedescendant={aberto ? `${base}-op${ativo}` : undefined}
        placeholder="Sigla ou nome: OBMEP, canguru…"
        value={escolha && !nomeLivre ? escolha.texto : consulta}
        onChange={(e) => { aoEscolher(null); setConsulta(e.target.value); setAberto(true); setAtivo(0); }}
        onFocus={(e) => { if (escolha) e.target.select(); }}
        onKeyDown={tecla}
        onBlur={() => setAberto(false)}
      />
      <ul
        id={`${base}-lista`} role="listbox" aria-label="Olimpíadas encontradas" hidden={!aberto}
        className="mt-1 max-h-72 overflow-auto rounded-lg border-2 border-[#6d76a8] bg-noite text-tinta"
      >
        {achadas.map((o, i) => (
          <li
            key={o.id} id={`${base}-op${i}`} role="option" aria-selected={i === ativo}
            className={`cursor-pointer px-3 py-2 ${i === ativo ? 'bg-[#2e355a]' : ''}`}
            onMouseDown={(e) => { e.preventDefault(); selecionar(i); }}
          >
            <strong>{o.sigla}</strong> <span className="text-sm">{o.nome}</span>
          </li>
        ))}
        <li
          id={`${base}-op${achadas.length}`} role="option" aria-selected={ativo === achadas.length}
          className={`cursor-pointer border-t px-3 py-2 font-bold ${ativo === achadas.length ? 'bg-[#2e355a]' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); selecionar(achadas.length); }}
        >
          Não achei a minha
        </li>
      </ul>
      {nomeLivre && (
        <div className="mt-2">
          <label htmlFor={`${base}-livre`} className="block font-bold">Nome da olimpíada</label>
          <input
            id={`${base}-livre`} className="campo" maxLength={80} value={escolha.texto} autoFocus
            onChange={(e) => aoEscolher({ id: null, texto: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
