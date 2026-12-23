import { useEffect, useState, useSyncExternalStore } from 'react';
import { gerarIcs } from '../lib/ics';
import { estadoDaInscricao, periodo, situacaoDaInscricao } from '../lib/inscricao';
import type { ArquivoUniversidade, Indice } from '../lib/modelo';
import { alternarCurso, alternarFeito, assinarPlano, avisoDeLimite, planoAtual, type Plano } from '../lib/plano';
import { avisoEditalAntigo, TITULO_OUTRAS_ETAPAS } from '../motor/textos';
import { dataBr } from './CartaoCurso';

type Carga = { indice: Indice; arquivos: ArquivoUniversidade[] } | 'erro' | null;

const json = async <T,>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
};

const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ORDEM = ['aberta', 'futura', 'sem-data', 'encerrada'];

export default function PlanoApp({ ciclo }: { ciclo: number }) {
  const plano = useSyncExternalStore(assinarPlano, planoAtual, planoAtual);
  const [carga, setCarga] = useState<Carga>(null);
  const ids = [...new Set(plano.cursos.map((x) => x.u))].sort().join(',');

  useEffect(() => {
    let vale = true;
    (async () => {
      const indice = await json<Indice>('/dados/indice.json');
      const querem = ids.split(',').filter((id) => indice.universidades.some((u) => u.id === id));
      const arquivos = await Promise.all(querem.map((id) => json<ArquivoUniversidade>(`/dados/${id}.json`)));
      if (vale) setCarga({ indice, arquivos });
    })().catch(() => vale && setCarga('erro'));
    return () => { vale = false; };
  }, [ids]);

  if (carga === 'erro') return <p role="alert">Não deu para carregar os dados. Confira a conexão e recarregue a página.</p>;
  if (!carga) return <p role="status">Montando seu plano…</p>;

  const agora = new Date();
  // Curso que saiu do edital não aparece.
  const itens = carga.arquivos
    .map((a) => ({
      ...a,
      cursos: a.processo.cursos.filter((c) => plano.cursos.some((x) => x.u === a.universidade.id && x.c === c.id)),
    }))
    .filter((a) => a.cursos.length > 0)
    .sort((x, y) =>
      ORDEM.indexOf(estadoDaInscricao(x.processo, ciclo, agora)) - ORDEM.indexOf(estadoDaInscricao(y.processo, ciclo, agora))
      || (Date.parse(x.processo.inscricao.fecha ?? '') || 0) - (Date.parse(y.processo.inscricao.fecha ?? '') || 0));

  if (itens.length === 0) {
    return (
      <div data-pronto="true">
        <p className="mb-3">Seu plano está vazio. No resultado, toque em “Salvar no meu plano” nos cursos que te interessam.</p>
        <a className="botao botao-principal" href="/resultado">Ir para o resultado</a>
      </div>
    );
  }

  const ics = gerarIcs(itens.map((a) => ({ sigla: a.universidade.sigla, processo: a.processo })), ciclo, agora);
  function baixar() {
    const url = URL.createObjectURL(new Blob([ics!], { type: 'text/calendar' }));
    Object.assign(document.createElement('a'), { href: url, download: 'meu-plano-vagas-olimpicas.ics' }).click();
    URL.revokeObjectURL(url);
  }

  return (
    <div data-pronto="true" className="space-y-4">
      <div className="nao-imprimir flex flex-wrap gap-2">
        {ics && <button type="button" className="botao botao-principal" onClick={baixar}>Baixar calendário (.ics)</button>}
        <button type="button" className="botao botao-contorno" onClick={() => window.print()}>Imprimir</button>
      </div>
      <p className="text-sm text-suave">
        {ics
          ? 'O calendário traz a abertura e o encerramento das inscrições, com lembretes 7 dias e 1 dia antes.'
          : 'Nenhuma das universidades salvas tem data de inscrição por vir, então não há calendário para baixar.'}
      </p>
      {itens.map((a) => <Universidade key={a.universidade.id} {...a} ciclo={ciclo} agora={agora} plano={plano} />)}
      <p className="rounded-2xl border-2 border-borda p-4 text-sm font-bold">
        Este plano é um lembrete, não uma inscrição. Antes de enviar, leia o edital: ele é o que vale.
      </p>
    </div>
  );
}

function Universidade({ universidade, processo, cursos, ciclo, agora, plano }: ArquivoUniversidade & {
  cursos: ArquivoUniversidade['processo']['cursos']; ciclo: number; agora: Date; plano: Plano;
}) {
  const { sigla, id } = universidade;
  const situacao = situacaoDaInscricao(processo, ciclo, agora);
  const aviso = avisoDeLimite(sigla, cursos.length, processo.maxCursos);
  const fonte = processo.fontePlano ?? processo.fontes[0]!;
  const conferido = fonte.conferidoEm;
  const { documentos, taxa } = processo;
  return (
    <section className="cartao space-y-3" aria-labelledby={`u-${id}`}>
      <div>
        <h2 id={`u-${id}`} className="text-xl">{sigla}</h2>
        <p className="font-bold">{situacao.texto}</p>
        {processo.ingresso >= ciclo && <p className="text-sm">Inscrições: {periodo(processo)}</p>}
        {situacao.anterior && <p className="text-sm">{situacao.anterior}</p>}
        {processo.ingresso < ciclo && <p className="text-sm font-bold">{avisoEditalAntigo(processo.ingresso, ciclo)}</p>}
        <p className="flex flex-wrap gap-x-4 text-sm [&>a]:py-2">
          <a href={processo.inscricao.url} target="_blank" rel="noopener">Página oficial de inscrição</a>
          <a href={processo.fontes[0]!.url} target="_blank" rel="noopener">Edital de {processo.ingresso}</a>
        </p>
      </div>
      <div>
        <h3 className="text-base">Cursos salvos (limite: {processo.maxCursos})</h3>
        {aviso && <p role="alert" className="font-bold text-[#ffd84d]">{aviso}</p>}
        <ul>
          {cursos.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-1">
              <span>{[c.nome, c.cidade ?? c.campus, c.turno].filter(Boolean).join(' · ')}</span>
              <button type="button" className="nao-imprimir min-h-11 cursor-pointer text-sm underline" onClick={() => alternarCurso(id, c.id)}>
                Remover<span className="sr-only"> {c.nome} da {sigla}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="text-base">Documentos</h3>
        {documentos ? (
          <ul>
            {documentos.map((d) => {
              const chave = `${id}|${processo.ingresso}|${d}`;
              return (
                <li key={d}>
                  <label className="flex min-h-11 items-start gap-3 py-1">
                    <input type="checkbox" className="mt-1 size-5 shrink-0" checked={plano.feitos.includes(chave)} onChange={() => alternarFeito(chave)} />
                    <span>{d}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm">Lista ainda não conferida neste site: veja no edital.</p>
        )}
      </div>
      <div>
        <h3 className="text-base">Taxa de inscrição</h3>
        {!taxa ? <p className="text-sm">Não informada aqui: confira no edital.</p>
          : taxa.valor === 0 ? <p>Gratuita.</p>
          : <p>{reais(taxa.valor)}{taxa.pagarAte ? `, para pagar até ${dataBr(taxa.pagarAte)}` : ''}.</p>}
        {!!taxa?.isencao.length && (
          <>
            <p className="text-sm font-bold">Tem isenção quem:</p>
            <ul className="list-disc pl-5 text-sm">{taxa.isencao.map((i) => <li key={i}>{i}</li>)}</ul>
          </>
        )}
      </div>
      {processo.outrasEtapas && (
        <div>
          <h3 className="text-base">{TITULO_OUTRAS_ETAPAS}</h3>
          <ul className="list-disc pl-5 text-sm">{processo.outrasEtapas.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}
      {(documentos || taxa) && (
        <p className="text-sm text-suave">
          Documentos e taxa: <a href={fonte.url} target="_blank" rel="noopener">fonte oficial</a>
          {fonte.pagina ? `, ${fonte.pagina}` : ''}. {conferido ? `Conferido em ${dataBr(conferido)}.` : 'Ainda não conferido por uma pessoa.'}
        </p>
      )}
    </section>
  );
}
