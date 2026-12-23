import { startTransition, useEffect, useMemo, useState } from 'react';
import { normalizar } from '../lib/busca';
import { estadoDaInscricao, situacaoDaInscricao, type EstadoInscricao } from '../lib/inscricao';
import { carregarQuadro, codificar, decodificar, type Quadro } from '../lib/medalhas';
import type { ArquivoUniversidade, Indice } from '../lib/modelo';
import { avaliar, contar, elegivel, fraseDepois, fraseResumo, naoContaram, precisaCarregar, type Avaliada } from '../lib/resumo';
import { AREAS_CURSO } from '../motor/esquema';
import { avisoEditalAntigo, frase, RODAPE_ESTIMATIVA } from '../motor/textos';
import type { Faixa, ResultadoCurso } from '../motor/tipos';
import CartaoCurso, { COR_FAIXA, Correcao } from './CartaoCurso';
import { Desenho, rotulo } from './Medalha';

const NOME_AREA: Record<(typeof AREAS_CURSO)[number], string> = {
  exatas: 'Exatas', computacao: 'Computação', engenharias: 'Engenharias', biologicas: 'Biológicas', saude: 'Saúde',
  agrarias: 'Agrárias', humanas: 'Humanas', sociais: 'Sociais aplicadas', 'linguagens-artes': 'Linguagens e artes',
  interdisciplinar: 'Interdisciplinar',
};

/** Seções do resultado, da maior chance para a menor; sem dado de corte fica por último. */
const SECOES: { faixa: Exclude<Faixa, 'nao-elegivel'>; titulo: string; explicacao: string }[] = [
  { faixa: 'alta', titulo: 'Chance alta', explicacao: 'Seus pontos passam dos cortes que temos destes cursos.' },
  { faixa: 'media', titulo: 'Chance média', explicacao: 'Seus pontos estão dentro da variação dos cortes que temos destes cursos.' },
  { faixa: 'baixa', titulo: 'Chance baixa', explicacao: 'Seus pontos estão abaixo dos cortes que temos destes cursos.' },
  {
    faixa: 'pode-concorrer', titulo: 'Pode concorrer',
    explicacao: 'Estar aqui não quer dizer que você não tem chance. É que não temos dado público de nota de corte em pontos para estes cursos, então não dá para comparar.',
  },
];

/** O que dá para fazer primeiro: inscrições abertas, depois as futuras. Encerradas ficam recolhidas. */
const GRUPOS: { estado: EstadoInscricao; titulo: string }[] = [
  { estado: 'aberta', titulo: 'Inscrições abertas agora' },
  { estado: 'futura', titulo: 'Abrem em breve' },
  { estado: 'sem-data', titulo: 'Ainda sem data publicada' },
  { estado: 'encerrada', titulo: 'Inscrições encerradas' },
];

type Item = { r: ResultadoCurso; curso: Avaliada['processo']['cursos'][number] };

type Estado =
  | { fase: 'carregando' }
  | { fase: 'erro' }
  | { fase: 'pronto'; quadro: Quadro; compartilhado: boolean; indice: Indice; arquivos: ArquivoUniversidade[] };

const json = async <T,>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
};

async function iniciar(): Promise<Estado> {
  const doLink = decodificar((history.state as { m?: string } | null)?.m ?? location.hash);
  const salvo = carregarQuadro();
  const quadro: Quadro = doLink ? { medalhas: doLink, escolaPublica: 'nao-dizer' } : salvo;
  const indice = await json<Indice>('/dados/indice.json');
  const arquivos = await Promise.all(
    precisaCarregar(indice, quadro.medalhas).map((u) => json<ArquivoUniversidade>(`/dados/${u.id}.json`)),
  );
  return { fase: 'pronto', quadro, compartilhado: !!doLink, indice, arquivos };
}

export default function ResultadoApp({ ciclo }: { ciclo: number }) {
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' });
  const [filtro, setFiltro] = useState({ universidade: '', area: '', cidade: '', abertas: false, busca: '' });
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    iniciar().then(setEstado, () => setEstado({ fase: 'erro' }));
  }, []);

  // Os cartões (centenas) entram logo depois do título e do cantinho já pintados.
  const [comCursos, setComCursos] = useState(false);
  useEffect(() => {
    if (estado.fase !== 'pronto') return;
    const t = setTimeout(() => startTransition(() => setComCursos(true)), 50);
    return () => clearTimeout(t);
  }, [estado.fase]);

  const avaliadas = useMemo(
    () => (estado.fase === 'pronto' ? avaliar(estado.arquivos, estado.quadro.medalhas, ciclo) : []),
    [estado, ciclo],
  );

  if (estado.fase === 'carregando') return <p role="status">Fazendo as contas…</p>;
  if (estado.fase === 'erro') return <p role="alert">Não deu para carregar os dados. Confira a conexão e recarregue a página.</p>;

  const { quadro, compartilhado, indice } = estado;
  const porId = new Map(indice.olimpiadas.map((o) => [o.id, o]));
  if (quadro.medalhas.length === 0) {
    return (
      <div data-pronto="true">
        <p className="mb-3">Seu cantinho ainda está vazio.</p>
        <a className="botao botao-principal" href="/">Adicionar medalhas</a>
      </div>
    );
  }

  const agora = new Date();
  const estadoDe = (a: Avaliada) => estadoDaInscricao(a.processo, ciclo, agora);
  const porEstado = Object.fromEntries(
    GRUPOS.map((g) => [g.estado, contar(avaliadas.filter((a) => estadoDe(a) === g.estado))]),
  ) as Record<EstadoInscricao, ReturnType<typeof contar>>;
  const totais = contar(avaliadas);
  const perdidas = naoContaram(indice, avaliadas, quadro.medalhas, porId);
  const semNada = indice.universidades.filter((u) => !avaliadas.some((a) => a.universidade.id === u.id));
  const cidades = [...new Set(avaliadas.flatMap((a) => a.processo.cursos.map((c) => c.cidade)).filter((c): c is string => !!c))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const areas = AREAS_CURSO.filter((ar) => avaliadas.some((a) => a.processo.cursos.some((c) => c.area === ar)));
  const antigos = avaliadas.filter((a) => a.resultado.editalAntigo);
  const oDe = (id: string | null) => (id ? porId.get(id) : undefined);

  function visiveis(a: Avaliada) {
    const cursos = new Map(a.processo.cursos.map((c) => [c.id, c]));
    const q = normalizar(filtro.busca);
    return a.resultado.cursos
      .map((r) => ({ r, curso: cursos.get(r.cursoId)! }))
      .filter(({ curso }) =>
        (!filtro.area || curso.area === filtro.area)
        && (!filtro.cidade || curso.cidade === filtro.cidade)
        && (!q || normalizar(curso.nome).includes(q)))
      .sort((x, y) => x.curso.nome.localeCompare(y.curso.nome, 'pt-BR'));
  }

  const lista = avaliadas
    .filter((a) => !filtro.universidade || a.universidade.id === filtro.universidade)
    .filter((a) => !filtro.abertas || estadoDe(a) === 'aberta')
    .map((a) => ({ a, cursos: visiveis(a) }))
    .filter((x) => x.cursos.length > 0);
  const quando = (a: Avaliada) =>
    Date.parse((estadoDe(a) === 'futura' ? a.processo.inscricao.abre : a.processo.inscricao.fecha) ?? '');
  const grupos = GRUPOS.map((g) => {
    const doGrupo = lista.filter(({ a }) => estadoDe(a) === g.estado).sort((x, y) => quando(x.a) - quando(y.a));
    const secoes = SECOES.map((s) => ({
      ...s,
      universidades: doGrupo
        .map(({ a, cursos }) => ({ a, cursos: cursos.filter((c) => c.r.faixa === s.faixa) }))
        .filter((u) => u.cursos.length > 0),
    })).filter((s) => s.universidades.length > 0);
    return { ...g, secoes };
  }).filter((g) => g.secoes.length > 0);
  const total = (us: { cursos: Item[] }[]) => us.reduce((n, u) => n + u.cursos.length, 0);
  // Os cartões de faixa contam o que ainda dá para disputar.
  const faixas = SECOES.map((s) => {
    const vivos = grupos.filter((g) => g.estado !== 'encerrada');
    const onde = vivos.find((g) => g.secoes.some((x) => x.faixa === s.faixa));
    const n = vivos.reduce((t, g) => t + total(g.secoes.find((x) => x.faixa === s.faixa)?.universidades ?? []), 0);
    return { ...s, n, ancora: onde && `f-${onde.estado}-${s.faixa}` };
  }).filter((s) => s.n > 0);
  const recusados = lista
    .map(({ a, cursos }) => ({ a, cursos: cursos.filter((c) => !elegivel(c.r)) }))
    .filter((g) => g.cursos.length > 0);

  async function compartilharImagem() {
    try {
      const { gerarImagem } = await import('../lib/imagem');
      const blob = await gerarImagem(quadro.medalhas, porId, totais);
      const arquivo = new File([blob], 'minhas-medalhas.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo] });
      } else {
        const url = URL.createObjectURL(blob);
        const a = Object.assign(document.createElement('a'), { href: url, download: arquivo.name });
        a.click();
        URL.revokeObjectURL(url);
        setAviso('Imagem baixada.');
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setAviso('Não deu para gerar a imagem neste navegador.');
    }
  }

  async function copiarLink() {
    const link = `${location.origin}/resultado${codificar(quadro.medalhas)}`;
    try {
      await navigator.clipboard.writeText(link);
      setAviso('Link copiado. Quem abrir vê estas medalhas e o resultado.');
    } catch {
      setAviso(`Copie este link: ${link}`);
    }
  }

  return (
    <div data-pronto="true" className="space-y-6">
      {compartilhado && (
        <p className="cartao">
          Você está vendo as medalhas de um link compartilhado. As suas continuam salvas.{' '}
          <button type="button" className="underline" onClick={() => { history.replaceState(null, '', '/resultado'); location.reload(); }}>
            Ver o meu resultado
          </button>
        </p>
      )}

      <section aria-labelledby="resumo">
        <h1 id="resumo" className="text-2xl sm:text-3xl" data-testid="resumo">
          {indice.universidades.length ? fraseResumo(porEstado) : 'Ainda não há universidade conferida para calcular.'}
        </h1>
        {fraseDepois(porEstado) && <p className="mt-2 text-suave" data-testid="depois">{fraseDepois(porEstado)}</p>}
        <ul className="cantinho grade mt-4" aria-label="Medalhas consideradas">
          {quadro.medalhas.map((m) => (
            <li key={m.id}>
              <span className="medalha">
                <Desenho medalha={m} olimpiada={oDe(m.olimpiadaId)} />
                <span className="sr-only">{rotulo(m, oDe(m.olimpiadaId))}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {!compartilhado && <a className="botao botao-contorno" href="/">Editar medalhas</a>}
          <button type="button" className="botao botao-principal" onClick={compartilharImagem}>Compartilhar imagem</button>
          <button type="button" className="botao botao-contorno" onClick={copiarLink}>Copiar link</button>
        </div>
        <p role="status" className="mt-2 text-sm break-all">{aviso}</p>
        {antigos.map((a) => (
          <p key={a.universidade.id} className="mt-2 rounded-xl bg-[#ffd84d] p-3 text-sm font-bold text-noite">
            {a.universidade.sigla}: {avisoEditalAntigo(a.processo.ingresso, ciclo)}
          </p>
        ))}
      </section>

      {faixas.length > 0 && (
        <nav aria-label="Ir para a faixa" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {faixas.map((s) => (
            <a key={s.faixa} href={`#${s.ancora}`} className="cartao no-underline" style={{ borderTop: `4px solid ${COR_FAIXA[s.faixa]}` }}>
              <span className="block font-titulo text-3xl" style={{ color: COR_FAIXA[s.faixa] }}>{s.n}</span>
              <span className="text-sm font-bold">{s.titulo}</span>
            </a>
          ))}
        </nav>
      )}

      {avaliadas.length > 0 && (
        <form role="search" aria-label="Filtrar cursos" className="grid gap-2 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
          <label className="text-sm font-bold">Universidade
            <select className="campo font-normal" value={filtro.universidade} onChange={(e) => setFiltro({ ...filtro, universidade: e.target.value })}>
              <option value="">Todas</option>
              {avaliadas.map((a) => <option key={a.universidade.id} value={a.universidade.id}>{a.universidade.sigla}</option>)}
            </select>
          </label>
          <label className="text-sm font-bold">Área
            <select className="campo font-normal" value={filtro.area} onChange={(e) => setFiltro({ ...filtro, area: e.target.value })}>
              <option value="">Todas</option>
              {areas.map((a) => <option key={a} value={a}>{NOME_AREA[a]}</option>)}
            </select>
          </label>
          <label className="text-sm font-bold">Cidade
            <select className="campo font-normal" value={filtro.cidade} onChange={(e) => setFiltro({ ...filtro, cidade: e.target.value })}>
              <option value="">Todas</option>
              {cidades.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="text-sm font-bold">Buscar curso
            <input type="search" className="campo font-normal" value={filtro.busca} onChange={(e) => setFiltro({ ...filtro, busca: e.target.value })} />
          </label>
          <label className="flex min-h-11 items-center gap-2 sm:col-span-2">
            <input type="checkbox" className="size-5" checked={filtro.abertas} onChange={(e) => setFiltro({ ...filtro, abertas: e.target.checked })} />
            Só inscrições abertas
          </label>
        </form>
      )}

      {avaliadas.length > 0 && lista.length === 0 && <p>Nenhum curso com esses filtros.</p>}

      {comCursos && grupos.map((g) => {
        const faixasDoGrupo = g.secoes.map((s) => (
          <section key={s.faixa} aria-labelledby={`f-${g.estado}-${s.faixa}`} className="space-y-4">
            <div className="border-b-4 pb-2" style={{ borderColor: COR_FAIXA[s.faixa] }}>
              <h3 id={`f-${g.estado}-${s.faixa}`} className="text-xl">{s.titulo}</h3>
              <p>{s.explicacao}</p>
            </div>
            {s.universidades.map(({ a, cursos }) => (
              <Bloco key={a.universidade.id} faixa={s.faixa} a={a} cursos={cursos} indice={indice} ciclo={ciclo} porId={porId} quadro={quadro} />
            ))}
          </section>
        ));
        return g.estado === 'encerrada' ? (
          <Encerradas key={g.estado} titulo={g.titulo} n={g.secoes.reduce((t, s) => t + total(s.universidades), 0)}>
            {faixasDoGrupo}
          </Encerradas>
        ) : (
          <section key={g.estado} aria-labelledby={`g-${g.estado}`} className="space-y-4">
            <h2 id={`g-${g.estado}`} className="text-2xl">{g.titulo}</h2>
            {faixasDoGrupo}
          </section>
        );
      })}

      {recusados.length > 0 && (
        <section aria-labelledby="recusados">
          <h2 id="recusados" className="text-xl">Cursos em que você ainda não entra</h2>
          {recusados.map(({ a, cursos }) => <Recusados key={a.universidade.id} a={a} cursos={cursos} />)}
        </section>
      )}

      {semNada.length > 0 && (
        <p className="text-sm">Nenhuma das suas medalhas aparece nos editais de: {semNada.map((u) => u.sigla).join(', ')}.</p>
      )}

      {perdidas.length > 0 && (
        <section aria-labelledby="nao-contaram">
          <h2 id="nao-contaram" className="text-xl">Medalhas que não contaram</h2>
          <ul className="mt-2 space-y-2">
            {perdidas.map((p) => (
              <li key={p.medalha.id} className="cartao">
                <p className="font-bold">{rotulo(p.medalha, oDe(p.medalha.olimpiadaId))}</p>
                {p.motivos.map((m) => <p key={m} className="text-sm">{m}</p>)}
                {p.desconhecida && indice.repoUrl && (
                  <p className="text-sm">
                    <a target="_blank" rel="noopener" href={`${indice.repoUrl.replace(/\/$/, '')}/issues/new?template=nova-olimpiada.yml`}>Sugerir a inclusão</a>
                  </p>
                )}
                {p.desconhecida && !indice.repoUrl && indice.contatoUrl && (
                  <p className="text-sm"><a target="_blank" rel="noopener" href={indice.contatoUrl}>Sugerir a inclusão</a></p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {indice.emBreve.length > 0 && <p className="text-sm text-suave">Ainda vão entrar: {indice.emBreve.join(', ')}.</p>}
      <p className="rounded-2xl border-2 border-borda p-4 font-bold" data-testid="rodape-estimativa">{RODAPE_ESTIMATIVA}</p>
    </div>
  );
}

function Bloco({ faixa, a, cursos, indice, ciclo, porId, quadro }: {
  faixa: Faixa; a: Avaliada; cursos: Item[];
  indice: Indice; ciclo: number; porId: Map<string, Indice['olimpiadas'][number]>; quadro: Quadro;
}) {
  const { processo, universidade } = a;
  const situacao = situacaoDaInscricao(processo, ciclo);
  const id = `u-${faixa}-${universidade.id}`;
  // Listas longas começam curtas: a página abre rápido e a busca continua cobrindo tudo.
  const [todos, setTodos] = useState(false);
  const visiveis = todos ? cursos : cursos.slice(0, 8);
  return (
    <section aria-labelledby={id}>
      <h4 id={id} className="font-titulo text-lg font-bold">{universidade.sigla}</h4>
      <p className="font-bold">{situacao.texto}</p>
      {situacao.anterior && <p className="text-sm">{situacao.anterior}</p>}
      <p className="text-sm">
        {processo.maxCursos === 1 ? 'Você pode escolher 1 curso.' : `Você pode escolher até ${processo.maxCursos} cursos.`}
      </p>
      <p className="flex flex-wrap items-center gap-x-4 text-sm">
        <span className="rounded-full border-2 border-[#6d76a8] px-3 font-bold">Edital de {processo.ingresso}</span>
        <a className="py-2" href={processo.fontes[0]!.url} target="_blank" rel="noopener">Ler o edital</a>
        <a className="py-2" href={processo.inscricao.url} target="_blank" rel="noopener">Página oficial de inscrição</a>
      </p>
      {a.resultado.editalAntigo && <p className="text-sm font-bold">{avisoEditalAntigo(processo.ingresso, ciclo)}</p>}
      <Correcao indice={indice} titulo={`${universidade.sigla}: correção`} campos={{ universidade: universidade.sigla }} />
      <ul className="mt-2 space-y-2">
        {visiveis.map(({ r, curso }) => (
          <li key={curso.id} className="cartao-curso">
            <CartaoCurso avaliada={a} curso={curso} r={r} indice={indice} ciclo={ciclo} porId={porId} escolaPublica={quadro.escolaPublica} />
          </li>
        ))}
      </ul>
      {visiveis.length < cursos.length && (
        <button type="button" className="botao botao-contorno mt-2" onClick={() => setTodos(true)}>
          Ver os outros {cursos.length - visiveis.length} cursos da {universidade.sigla}
        </button>
      )}
    </section>
  );
}

function Encerradas({ titulo, n, children }: { titulo: string; n: number; children: React.ReactNode }) {
  const [aberto, setAberto] = useState(false);
  return (
    <details className="cartao" onToggle={(e) => { if (e.target === e.currentTarget) setAberto(e.currentTarget.open); }}>
      <summary className="cursor-pointer text-xl font-bold">{titulo} ({n} {n === 1 ? 'curso' : 'cursos'})</summary>
      {aberto && <div className="mt-4 space-y-4">{children}</div>}
    </details>
  );
}

function Recusados({ a, cursos }: { a: Avaliada; cursos: Item[] }) {
  const [aberto, setAberto] = useState(false);
  return (
    <details className="mt-3" onToggle={(e) => setAberto(e.currentTarget.open)}>
      <summary className="cursor-pointer font-bold">{a.universidade.sigla}: por que não outros cursos? ({cursos.length})</summary>
      {aberto && (
        <ul className="mt-2 space-y-2">
          {cursos.map(({ r, curso }) => (
            <li key={curso.id} className="cartao text-sm">
              <strong>{curso.nome}</strong>{curso.cidade ? `, ${curso.cidade}` : ''}{curso.turno ? `, ${curso.turno}` : ''}: {frase(a.processo, r)}
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
