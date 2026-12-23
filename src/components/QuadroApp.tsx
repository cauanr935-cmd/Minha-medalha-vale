import { useEffect, useRef, useState } from 'react';
import {
  apagarQuadro, armazenamentoDisponivel, carregarQuadro, mesmaMedalha, novoId, QUADRO_VAZIO, salvarQuadro,
  type EscolaPublica, type Quadro,
} from '../lib/medalhas';
import { PREMIOS, type Olimpiada, type Premio } from '../motor/esquema';
import { NOME_PREMIO } from '../motor/textos';
import type { Medalha } from '../motor/tipos';
import { Desenho, rotulo } from './Medalha';
import SeletorOlimpiada, { type Escolha } from './SeletorOlimpiada';

type Props = { olimpiadas: Olimpiada[]; ciclo: number };

export default function QuadroApp({ olimpiadas, ciclo }: Props) {
  const [quadro, setQuadro] = useState<Quadro>(QUADRO_VAZIO);
  const [pronto, setPronto] = useState(false);
  const [semArmazenamento, setSemArmazenamento] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);
  const [escolha, setEscolha] = useState<Escolha>(null);
  const [ano, setAno] = useState(ciclo - 1);
  const [premio, setPremio] = useState<Premio | null>(null);
  const [ensinoMedio, setEnsinoMedio] = useState(true);
  const [erro, setErro] = useState('');
  const [duplicada, setDuplicada] = useState<Medalha | null>(null);
  const [apagando, setApagando] = useState(false);
  const [nova, setNova] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const botaoAdicionar = useRef<HTMLButtonElement>(null);
  const porId = new Map(olimpiadas.map((o) => [o.id, o]));
  const oDe = (m: Medalha) => (m.olimpiadaId ? porId.get(m.olimpiadaId) : undefined);

  useEffect(() => {
    setQuadro(carregarQuadro());
    setSemArmazenamento(!armazenamentoDisponivel());
    setPronto(true);
  }, []);

  useEffect(() => { if (aberto) campo.current?.focus(); }, [aberto, editando]);

  function mudar(q: Quadro) {
    setQuadro(q);
    salvarQuadro(q);
  }

  function limparFormulario() {
    setEditando(null); setEscolha(null); setPremio(null); setEnsinoMedio(true); setErro(''); setDuplicada(null);
  }

  function fechar() {
    limparFormulario();
    setAberto(false);
    setTimeout(() => botaoAdicionar.current?.focus());
  }

  function gravar(m: Medalha) {
    const medalhas = editando
      ? quadro.medalhas.map((x) => (x.id === editando ? m : x))
      : [...quadro.medalhas, m];
    mudar({ ...quadro, medalhas });
    setNova(m.id);
    setAviso(`${editando ? 'Medalha atualizada' : 'Medalha adicionada'}: ${rotulo(m, oDe(m))}.`);
    const eraEdicao = !!editando;
    limparFormulario();
    if (eraEdicao) setAberto(false);
    else campo.current?.focus();
  }

  function enviar(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!escolha || (escolha.id === null && !escolha.texto.trim())) return setErro('Escolha a olimpíada na lista.');
    if (!premio) return setErro('Escolha o prêmio.');
    const m: Medalha = {
      id: editando ?? novoId(), olimpiadaId: escolha.id,
      nomeLivre: escolha.id === null ? escolha.texto.trim() : undefined, ano, premio, ensinoMedio,
    };
    setErro('');
    if (quadro.medalhas.some((x) => x.id !== m.id && mesmaMedalha(x, m))) return setDuplicada(m);
    gravar(m);
  }

  function editar(m: Medalha) {
    limparFormulario();
    setEditando(m.id);
    setEscolha({ id: m.olimpiadaId, texto: m.olimpiadaId ? (porId.get(m.olimpiadaId)?.sigla ?? '') : (m.nomeLivre ?? '') });
    setAno(m.ano); setPremio(m.premio); setEnsinoMedio(m.ensinoMedio);
    setAberto(true);
  }

  function remover() {
    mudar({ ...quadro, medalhas: quadro.medalhas.filter((x) => x.id !== editando) });
    setAviso('Medalha removida.');
    fechar();
  }

  // A edição do ano do ingresso ainda não tem resultado. Medalha já salva mantém o ano dela.
  const anos = Array.from({ length: 11 }, (_, i) => ciclo - 1 - i);
  if (ano >= ciclo) anos.unshift(ano);
  const total = quadro.medalhas.length;

  return (
    <div data-pronto={pronto}>
      <p className="sr-only" role="status">{aviso}</p>
      {semArmazenamento && (
        <p className="cartao mb-3">Seu navegador não deixou salvar. O site funciona, mas as medalhas somem ao fechar.</p>
      )}
      <section aria-label="Seu cantinho de medalhas" className="cantinho">
        {total === 0 ? (
          <p className="px-4 py-8 text-center">Seu cantinho está vazio. Pendure a primeira medalha.</p>
        ) : (
          <ul className="grade">
            {quadro.medalhas.map((m) => (
              <li key={m.id}>
                <button type="button" className={`medalha ${m.id === nova ? 'nova' : ''}`} onClick={() => editar(m)}
                  aria-label={`${rotulo(m, oDe(m))}. Editar`}>
                  <Desenho medalha={m} olimpiada={oDe(m)} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex justify-center">
          {!aberto && (
            <button ref={botaoAdicionar} type="button" className="botao botao-principal" onClick={() => setAberto(true)}>
              Adicionar medalha
            </button>
          )}
        </div>
      </section>

      {aberto && (
        <form className="cartao mt-3 space-y-3" onSubmit={enviar} aria-label={editando ? 'Editar medalha' : 'Nova medalha'}>
          <SeletorOlimpiada ref={campo} olimpiadas={olimpiadas} escolha={escolha} aoEscolher={(e) => { setEscolha(e); setDuplicada(null); }} />
          <div>
            <label htmlFor="ano" className="block font-bold">Ano da edição</label>
            <select id="ano" className="campo" value={ano} onChange={(e) => { setAno(Number(e.target.value)); setDuplicada(null); }}>
              {anos.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className="font-bold">Prêmio</legend>
            <div className="flex flex-wrap gap-2">
              {PREMIOS.map((p) => (
                <label key={p} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 border-[#6d76a8] px-3 has-checked:border-destaque has-checked:bg-destaque has-checked:text-noite">
                  <input type="radio" name="premio" value={p} checked={premio === p} onChange={() => { setPremio(p); setDuplicada(null); }} />
                  {NOME_PREMIO[p]}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-11 items-center gap-2">
            <input type="checkbox" className="size-5" checked={ensinoMedio} onChange={(e) => setEnsinoMedio(e.target.checked)} />
            Eu estava no ensino médio
          </label>
          {erro && <p role="alert" className="font-bold text-[#ffa8a8]">{erro}</p>}
          {duplicada ? (
            <div role="alert" className="rounded-lg border-2 border-[#ffd84d] p-3">
              <p className="mb-2">Você já tem essa medalha no cantinho. Adicionar outra igual?</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="botao botao-principal" onClick={() => gravar(duplicada)}>Adicionar mesmo assim</button>
                <button type="button" className="botao botao-contorno" onClick={() => setDuplicada(null)}>Cancelar</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="botao botao-principal">{editando ? 'Salvar' : 'Pendurar no cantinho'}</button>
              {editando && <button type="button" className="botao botao-contorno" onClick={remover}>Remover</button>}
              <button type="button" className="botao botao-contorno" onClick={fechar}>Fechar</button>
            </div>
          )}
        </form>
      )}

      <fieldset className="mt-5">
        <legend className="font-bold">Fez todo o ensino médio em escola pública? <span className="font-normal">(opcional)</span></legend>
        <div className="flex flex-wrap gap-4">
          {([['sim', 'Sim'], ['nao', 'Não'], ['nao-dizer', 'Prefiro não dizer']] as [EscolaPublica, string][]).map(([v, t]) => (
            <label key={v} className="flex min-h-11 items-center gap-2">
              <input type="radio" name="escola" checked={quadro.escolaPublica === v} onChange={() => mudar({ ...quadro, escolaPublica: v })} />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      {pronto && total === 0 && (
        <p className="mt-4">Ainda não tem medalha? <a href="/e-se">Veja o que ela abriria</a>.</p>
      )}

      {total > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a className="botao botao-principal" href="/resultado">Ver onde {total === 1 ? 'ela entra' : 'elas entram'}</a>
          {apagando ? (
            <span className="flex flex-wrap items-center gap-2">
              Apagar todas as medalhas deste aparelho?
              <button type="button" className="botao botao-contorno" onClick={() => { apagarQuadro(); setQuadro(QUADRO_VAZIO); setApagando(false); fechar(); setAviso('Tudo apagado.'); }}>Sim, apagar</button>
              <button type="button" className="botao botao-contorno" onClick={() => setApagando(false)}>Não</button>
            </span>
          ) : (
            <button type="button" className="botao botao-contorno" onClick={() => setApagando(true)}>Apagar tudo</button>
          )}
        </div>
      )}
    </div>
  );
}
