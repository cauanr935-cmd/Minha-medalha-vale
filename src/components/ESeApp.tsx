import { useEffect, useState } from 'react';
import { prazoRestante, situacaoDaInscricao } from '../lib/inscricao';
import { carregarQuadro, novoId } from '../lib/medalhas';
import type { ArquivoUniversidade, Indice } from '../lib/modelo';
import { comparar, jaTemIgualOuMelhor, valeMais, type Mudanca, type ValeMais } from '../lib/simulacao';
import { PREMIOS, type Olimpiada, type Premio } from '../motor/esquema';
import { NOME_FAIXA, NOME_PREMIO, pts, semPontosEm } from '../motor/textos';
import type { Medalha } from '../motor/tipos';
import { Desenho, rotulo } from './Medalha';
import SeletorOlimpiada, { type Escolha } from './SeletorOlimpiada';

const json = async <T,>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
};

const PREMIOS_SIMULAVEIS = PREMIOS.filter((p) => p !== 'participacao');

export default function ESeApp({ ciclo }: { ciclo: number }) {
  const [dados, setDados] = useState<{ indice: Indice; arquivos: ArquivoUniversidade[]; reais: Medalha[] } | 'erro' | null>(null);
  // Só na memória: recarregar a página apaga. Assim nunca se misturam com as medalhas de verdade.
  const [hipoteticas, setHipoteticas] = useState<Medalha[]>([]);
  const [escolha, setEscolha] = useState<Escolha>(null);
  const [premio, setPremio] = useState<Premio | null>(null);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');

  useEffect(() => {
    (async () => {
      const indice = await json<Indice>('/dados/indice.json');
      const arquivos = await Promise.all(indice.universidades.map((u) => json<ArquivoUniversidade>(`/dados/${u.id}.json`)));
      setDados({ indice, arquivos, reais: carregarQuadro().medalhas });
    })().catch(() => setDados('erro'));
  }, []);

  if (dados === 'erro') return <p role="alert">Não deu para carregar os dados. Confira a conexão e recarregue a página.</p>;
  if (!dados) return <p role="status">Carregando os editais…</p>;

  const { indice, arquivos, reais } = dados;
  const porId = new Map(indice.olimpiadas.map((o) => [o.id, o]));
  const oDe = (m: Medalha) => (m.olimpiadaId ? porId.get(m.olimpiadaId) : undefined);
  const ano = ciclo - 1;
  const mudancas = hipoteticas.length ? comparar(arquivos, reais, hipoteticas, ciclo) : [];
  const novos = mudancas.reduce((n, m) => n + m.novos.length, 0);
  const mudaram = mudancas.reduce((n, m) => n + m.mudaram.length, 0);
  const nomes = [...new Set(arquivos.flatMap((a) => a.processo.cursos.map((c) => c.nome)))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const inversa = valeMais(arquivos, busca);

  function adicionar(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!escolha?.id) return setErro('Escolha a olimpíada na lista.');
    if (!premio) return setErro('Escolha o prêmio.');
    const h: Medalha = { id: `h${novoId()}`, olimpiadaId: escolha.id, ano, premio, ensinoMedio: true };
    const tem = jaTemIgualOuMelhor(reais, h);
    if (tem) return setErro(`Você já tem ${rotulo(tem, oDe(tem))}. Imagine um prêmio melhor ou outra olimpíada.`);
    setHipoteticas([...hipoteticas.filter((x) => x.olimpiadaId !== h.olimpiadaId), h]);
    setEscolha(null); setPremio(null); setErro('');
  }

  return (
    <div data-pronto="true" className="space-y-6">
      <section aria-label="Medalhas da simulação" className="cantinho">
        {reais.length + hipoteticas.length === 0 ? (
          <p className="px-4 py-6 text-center">Você ainda não precisa ter medalha: imagine uma abaixo.</p>
        ) : (
          <ul className="grade">
            {reais.map((m) => (
              <li key={m.id}>
                <span className="medalha"><Desenho medalha={m} olimpiada={oDe(m)} /><span className="sr-only">Sua medalha: {rotulo(m, oDe(m))}</span></span>
              </li>
            ))}
            {hipoteticas.map((m) => (
              <li key={m.id}>
                <button type="button" className="medalha hipotetica" onClick={() => setHipoteticas(hipoteticas.filter((x) => x.id !== m.id))}
                  aria-label={`E se: ${rotulo(m, oDe(m))}. Tirar da simulação`}>
                  <Desenho medalha={m} olimpiada={oDe(m)} />
                  <span className="selo" aria-hidden="true">E se ✕</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form className="cartao space-y-3" onSubmit={adicionar} aria-label="Imaginar uma medalha">
        <SeletorOlimpiada olimpiadas={indice.olimpiadas} escolha={escolha} aoEscolher={(e) => { setEscolha(e); setErro(''); }} />
        <fieldset>
          <legend className="font-bold">Prêmio</legend>
          <div className="flex flex-wrap gap-2">
            {PREMIOS_SIMULAVEIS.map((p) => (
              <label key={p} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 border-[#6d76a8] px-3 has-checked:border-destaque has-checked:bg-destaque has-checked:text-noite">
                <input type="radio" name="premio" checked={premio === p} onChange={() => { setPremio(p); setErro(''); }} />
                {NOME_PREMIO[p]}
              </label>
            ))}
          </div>
        </fieldset>
        {erro && <p role="alert" className="font-bold text-[#ffa8a8]">{erro}</p>}
        <button type="submit" className="botao botao-principal">Imaginar esta medalha</button>
        <p className="text-sm text-suave">
          A conta usa as regras dos editais de hoje, como se a medalha fosse de {ano} e do ensino médio. Uma medalha que você ganhar
          depois vale para ingressos seguintes, com editais que ainda não saíram.
        </p>
      </form>

      {hipoteticas.length > 0 && (
        <section aria-labelledby="mudou" className="space-y-3">
          <h2 id="mudou" className="text-2xl">O que mudaria</h2>
          <p className="font-bold" role="status">
            {mudancas.length === 0 ? 'Nada mudaria nos editais que temos.'
              : `${novos} ${novos === 1 ? 'curso novo' : 'cursos novos'} e ${mudaram} ${mudaram === 1 ? 'curso muda' : 'cursos mudam'} de faixa.`}
          </p>
          {mudancas.map((m) => <Bloco key={m.universidade.id} m={m} ciclo={ciclo} />)}
          {reais.length === 0 && <p className="text-sm">Sem medalha de verdade, todo curso que aparece aqui é novo.</p>}
        </section>
      )}

      <section aria-labelledby="inversa" className="space-y-3">
        <h2 id="inversa" className="text-2xl">Quero um curso: o que vale mais?</h2>
        <label className="block font-bold">Nome do curso
          <input type="search" list="cursos" className="campo font-normal" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <datalist id="cursos">{nomes.map((n) => <option key={n} value={n} />)}</datalist>
        <p role="status" className="text-sm">
          {busca.trim().length < 3 ? 'Digite pelo menos 3 letras, por exemplo “medicina”.'
            : `${inversa.length} ${inversa.length === 1 ? 'universidade tem' : 'universidades têm'} curso com esse nome.`}
        </p>
        {inversa.length > 0 && <p className="text-sm text-suave">Cada universidade tem a sua escala: não compare os pontos de uma com os de outra.</p>}
        {inversa.map((v) => <Inversa key={v.universidade.id} v={v} porId={porId} ciclo={ciclo} />)}
      </section>
    </div>
  );
}

function situacao(processo: ArquivoUniversidade['processo'], ciclo: number) {
  const s = situacaoDaInscricao(processo, ciclo);
  return s.aberta ? prazoRestante(processo) : s.texto;
}

function Bloco({ m, ciclo }: { m: Mudanca; ciclo: number }) {
  const onde = (c: Mudanca['novos'][number]['curso']) => [c.nome, c.cidade ?? c.campus, c.turno].filter(Boolean).join(' · ');
  return (
    <details className="cartao" aria-label={m.universidade.sigla}>
      <summary className="cursor-pointer">
        <span className="font-titulo text-lg font-bold">{m.universidade.sigla}</span>
        <span className="block text-sm">
          {[m.novos.length && `${m.novos.length} ${m.novos.length === 1 ? 'curso novo' : 'cursos novos'}`,
            m.mudaram.length && `${m.mudaram.length} de faixa diferente`,
            m.maisPontos && `mais pontos em ${m.maisPontos}`].filter(Boolean).join(' · ')}
        </span>
        <span className="block text-sm text-suave">Edital de {m.processo.ingresso}. {situacao(m.processo, ciclo)}</span>
      </summary>
      {m.mudaram.length > 0 && (
        <ul className="mt-2 space-y-1">
          {m.mudaram.map((x) => (
            <li key={x.curso.id}><strong>{onde(x.curso)}</strong>: antes “{NOME_FAIXA[x.antes]}”, depois “{NOME_FAIXA[x.depois]}”.</li>
          ))}
        </ul>
      )}
      {m.novos.length > 0 && (
        <ul className="mt-2 space-y-1">
          {m.novos.map((x) => <li key={x.curso.id}><strong>{onde(x.curso)}</strong>: novo, “{NOME_FAIXA[x.faixa]}”.</li>)}
        </ul>
      )}
      <p className="mt-2 text-sm"><a href={`/universidades/${m.universidade.id}`}>Regras e fontes da {m.universidade.sigla}</a></p>
    </details>
  );
}

function Inversa({ v, porId, ciclo }: { v: ValeMais; porId: Map<string, Olimpiada>; ciclo: number }) {
  const { sigla, id } = v.universidade;
  const semPontos = v.processo.pontuacaoConfirmada === false;
  const siglas = (ids: string[]) => ids.map((o) => porId.get(o)?.sigla ?? o).join(', ');
  const linha = (l: ValeMais['linhas'][number]) => (
    <li key={JSON.stringify(l.pontos)}>
      {!semPontos && (
        <span className="block font-bold">
          {Object.keys(l.pontos).length
            ? Object.entries(l.pontos).map(([p, n]) => `${NOME_PREMIO[p as Premio]}: ${pts(n!, v.processo.unidade)}`).join(' · ')
            : 'Pontos não informados'}
        </span>
      )}
      <span>{siglas(l.olimpiadas)}</span>
    </li>
  );
  return (
    <article className="cartao" aria-label={`${sigla}: o que vale mais`}>
      <h3 className="text-lg font-bold">{sigla}</h3>
      <p className="text-sm text-suave">
        {v.cursos.slice(0, 4).join(', ')}{v.cursos.length > 4 ? ` e mais ${v.cursos.length - 4}` : ''}. Edital de {v.processo.ingresso}. {situacao(v.processo, ciclo)}
      </p>
      {semPontos && <p className="mt-1 text-sm font-bold">{semPontosEm(sigla)} Estas são as aceitas:</p>}
      <ul className="mt-2 space-y-2">{v.linhas.slice(0, 3).map(linha)}</ul>
      {v.linhas.length > 3 && (
        <details className="mt-2">
          <summary className="cursor-pointer font-bold">Ver as outras pontuações<span className="sr-only"> da {sigla}</span></summary>
          <ul className="mt-2 space-y-2">{v.linhas.slice(3).map(linha)}</ul>
        </details>
      )}
      {v.cursos.length > 1 && <p className="mt-2 text-sm text-suave">Juntei cursos parecidos: nem toda olimpíada vale para todos.</p>}
      <p className="mt-2 text-sm"><a href={`/universidades/${id}`}>Regras e fontes da {sigla}</a></p>
    </article>
  );
}
