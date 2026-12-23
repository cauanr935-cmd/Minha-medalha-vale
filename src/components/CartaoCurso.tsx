import { useState } from 'react';
import { linkDeIssue } from '../lib/correcao';
import type { EscolaPublica } from '../lib/medalhas';
import type { Indice } from '../lib/modelo';
import type { Avaliada } from '../lib/resumo';
import type { Curso, Fonte, Olimpiada } from '../motor/esquema';
import {
  avisoEditalAntigo, frase, fraseEscolaPublica, minimoSemPontos, NOME_ESTRATEGIA, NOME_FAIXA, NOME_MOTIVO, num, pts, semPontosEm, TITULO_OUTRAS_ETAPAS,
} from '../motor/textos';
import type { Faixa, Medalha, ResultadoCurso } from '../motor/tipos';
import BotaoPlano from './BotaoPlano';
import { rotulo } from './Medalha';

const COR: Record<Faixa, string> = {
  alta: 'bg-destaque text-noite', media: 'bg-[#ffd84d] text-noite', 'pode-concorrer': 'bg-[#9dbcff] text-noite',
  baixa: 'bg-[#ffab8a] text-noite', 'nao-elegivel': 'bg-borda text-tinta',
};

export const COR_FAIXA: Record<Faixa, string> = {
  alta: '#c6ff3d', media: '#ffd84d', baixa: '#ffab8a', 'pode-concorrer': '#9dbcff', 'nao-elegivel': '#2e355a',
};

export const dataBr = (dia: string) => dia.split('-').reverse().join('/');

export function OutrasEtapas({ etapas }: { etapas: string[] }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-[#ffd84d] p-3 text-sm">
      <p className="font-bold text-[#ffd84d]">{TITULO_OUTRAS_ETAPAS}</p>
      <ul className="list-disc pl-5">{etapas.map((e) => <li key={e}>{e}</li>)}</ul>
    </div>
  );
}

export function LinkFonte({ fonte, children }: { fonte: Fonte; children: React.ReactNode }) {
  return (
    <>
      <a href={fonte.url} rel="noopener" target="_blank">{children}</a>
      {fonte.pagina ? `, ${fonte.pagina}` : ''}{fonte.oficial ? '' : ' (fonte não oficial)'}
    </>
  );
}

export function Correcao({ indice, titulo, campos }: { indice: Indice; titulo: string; campos: Record<string, string> }) {
  const issue = linkDeIssue(indice.repoUrl, 'corrigir-dado', { title: titulo, ...campos });
  if (!issue && !indice.contatoUrl) return null;
  return (
    <p className="flex flex-wrap gap-x-4 text-sm [&>a]:py-2">
      {issue && <a href={issue} target="_blank" rel="noopener">Achou um erro?</a>}
      {indice.contatoUrl && <a href={indice.contatoUrl} target="_blank" rel="noopener">{issue ? 'Avisar sem GitHub' : 'Achou um erro?'}</a>}
    </p>
  );
}

type Props = {
  avaliada: Avaliada; curso: Curso; r: ResultadoCurso; indice: Indice; ciclo: number;
  porId: Map<string, Olimpiada>; escolaPublica: EscolaPublica;
  /** Fora do bloco da universidade: mostra de quem é o curso e até quando. */
  onde?: string;
};

export default function CartaoCurso({ avaliada, curso, r, indice, ciclo, porId, escolaPublica, onde }: Props) {
  const [aberta, setAberta] = useState(false);
  const { processo, universidade, resultado } = avaliada;
  const nome = (m: Medalha) => rotulo(m, m.olimpiadaId ? porId.get(m.olimpiadaId) : undefined);
  const lugar = [curso.cidade ?? curso.campus, curso.turno].filter(Boolean).join(' · ');
  const conferido = processo.fontes.map((f) => f.conferidoEm).filter(Boolean).sort()[0];
  const escola = fraseEscolaPublica(processo, escolaPublica);
  const excluidas = r.excluidas.filter((e) => e.motivo !== 'nao-aceita');
  const semPontos = processo.pontuacaoConfirmada === false;

  return (
    <article className="cartao border-l-4" style={{ borderLeftColor: COR_FAIXA[r.faixa] }}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg font-bold wrap-anywhere">{curso.nome}</h3>
        <span className={`rounded-full px-3 py-0.5 text-sm font-bold ${COR[r.faixa]}`}>
          <span className="sr-only">Faixa: </span>{NOME_FAIXA[r.faixa]}
        </span>
      </div>
      {onde && <p className="text-sm font-bold">{onde}</p>}
      <p className="text-sm text-suave">
        {lugar || 'Cidade e turno não informados'} · {curso.vagas === null ? 'vagas não informadas' : `${curso.vagas} ${curso.vagas === 1 ? 'vaga' : 'vagas'}`}
      </p>
      {processo.outrasEtapas && (
        <p className="mt-1 text-sm font-bold text-[#ffd84d]">+ outras etapas além da medalha</p>
      )}
      <p className="mt-2">{frase(processo, r)}</p>
      {semPontos && curso.pontuacaoMinima !== undefined && r.faixa !== 'nao-elegivel' && (
        <p className="mt-1 text-sm font-bold text-[#ffd84d]">{minimoSemPontos(curso.pontuacaoMinima)}</p>
      )}
      {r.faixa !== 'nao-elegivel' && (
        <BotaoPlano universidade={universidade.id} sigla={universidade.sigla} curso={curso.id} nome={curso.nome} max={processo.maxCursos} />
      )}
      <details className="mt-2" onToggle={(e) => setAberta(e.currentTarget.open)}>
        <summary className="cursor-pointer font-bold">Ver a conta<span className="sr-only">: {curso.nome}</span></summary>
        {aberta && (
          <div className="mt-2 space-y-3 text-sm">
            {resultado.editalAntigo && <p className="font-bold">{avisoEditalAntigo(processo.ingresso, ciclo)}</p>}
            {r.usadas.length > 0 && (
              <div>
                <p className="font-bold">Medalhas na conta</p>
                <ul className="list-disc pl-5">
                  {r.usadas.map((p) => <li key={p.medalha.id}>{nome(p.medalha)}{!semPontos && `: ${pts(p.pontos, processo.unidade)}`}</li>)}
                </ul>
                {r.pontos !== null && <p>Total: <strong>{pts(r.pontos, processo.unidade)}</strong></p>}
              </div>
            )}
            {r.reservas.length > 0 && (
              <p>Válidas, mas fora da conta: {r.reservas.map((p) => `${nome(p.medalha)} (${num(p.pontos)})`).join('; ')}.</p>
            )}
            {excluidas.length > 0 && (
              <ul className="list-disc pl-5">
                {excluidas.map((e) => <li key={e.medalha.id}>{nome(e.medalha)} não conta: {NOME_MOTIVO[e.motivo]}.</li>)}
              </ul>
            )}
            {processo.outrasEtapas && <OutrasEtapas etapas={processo.outrasEtapas} />}
            <div>
              <p className="font-bold">Regra aplicada</p>
              <p>
                {semPontos ? semPontosEm(universidade.sigla) : NOME_ESTRATEGIA[processo.estrategia]}{' '}
                {resultado.janela ? `Anos aceitos: ${resultado.janela.de} a ${resultado.janela.ate}.` : 'O edital não limita o ano.'}
                {processo.exigeEnsinoMedio && ' Só valem premiações do ensino médio.'}
                {processo.exigeMedalha && ' É preciso ao menos uma medalha de ouro, prata ou bronze.'}
                {curso.pontuacaoMinima !== undefined && ` Mínimo do curso: ${num(curso.pontuacaoMinima)} pontos.`}
              </p>
              <p>Desempate, nesta ordem: {processo.desempate.join('; ')}.</p>
              {escola && <p>{escola}</p>}
            </div>
            <div>
              <p className="font-bold">Histórico usado</p>
              {r.cortes.length + r.posicoes.length === 0 ? (
                <p>Sem corte publicado que dê para comparar.</p>
              ) : (
                <ul className="list-disc pl-5">
                  {r.cortes.map((c) => <li key={`p${c.ingresso}`}>{c.ingresso}: corte de {num(c.valor)} pontos (<LinkFonte fonte={c.fonte}>fonte</LinkFonte>)</li>)}
                  {r.posicoes.map((c) => <li key={`o${c.ingresso}`}>{c.ingresso}: a lista andou até o {num(c.valor)}º colocado (<LinkFonte fonte={c.fonte}>fonte</LinkFonte>)</li>)}
                </ul>
              )}
            </div>
            <div>
              <p className="font-bold">Fontes do edital de {processo.ingresso}</p>
              <ul className="list-disc pl-5">
                {processo.fontes.map((f, i) => <li key={f.url + i}><LinkFonte fonte={f}>Documento {i + 1}</LinkFonte></li>)}
              </ul>
              <p>{conferido ? `Conferido em ${dataBr(conferido)}.` : 'Ainda não conferido por uma pessoa.'}</p>
            </div>
            <Correcao indice={indice} titulo={`${universidade.sigla}: ${curso.nome}`}
              campos={{ universidade: universidade.sigla, curso: `${curso.nome} (${curso.id})` }} />
          </div>
        )}
      </details>
    </article>
  );
}
