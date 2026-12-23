/** Situação da inscrição (spec, seções 3.2 e 4.3). Datas nunca são projetadas. */
import type { Processo } from '../motor/esquema';

const FUSO = 'America/Sao_Paulo';
type Datas = Pick<Processo, 'ingresso' | 'inscricao'>;

export type EstadoInscricao = 'aberta' | 'futura' | 'sem-data' | 'encerrada';

const fmt = (iso: string, comAno = true) =>
  new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', ...(comAno ? { year: 'numeric' } : {}), timeZone: FUSO,
  }).format(new Date(iso));

/** "23h59", "17h". */
const hora = (iso: string) =>
  new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: FUSO })
    .format(new Date(iso)).replace(':', 'h').replace(/h00$/, 'h').replace(/^0/, '');

/** Dia do calendário de São Paulo, como número de dias. */
const diaSP = (d: Date) =>
  Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: FUSO }).format(d)) / 86_400_000;

export const diasAte = (iso: string, agora: Date) => diaSP(new Date(iso)) - diaSP(agora);

export function estadoDaInscricao(p: Datas, ciclo: number, agora = new Date()): EstadoInscricao {
  const { abre, fecha } = p.inscricao;
  if (p.ingresso < ciclo) return 'sem-data';
  if (abre && agora < new Date(abre)) return 'futura';
  if (!fecha) return 'sem-data';
  return agora <= new Date(fecha) ? 'aberta' : 'encerrada';
}

const ateQuando = (p: Datas) =>
  p.inscricao.horarioNaoInformado ? ' (o edital não informa o horário)' : `, às ${hora(p.inscricao.fecha!)}`;

/** Horário limite do último dia; null se o edital não informa. */
export const horarioLimite = (p: Datas) =>
  p.inscricao.fecha && !p.inscricao.horarioNaoInformado ? hora(p.inscricao.fecha) : null;

/** Contagem regressiva de uma inscrição aberta: "Termina hoje, às 17h". */
export function prazoRestante(p: Datas, agora = new Date()): string {
  const fecha = p.inscricao.fecha!;
  const dias = diasAte(fecha, agora);
  if (dias === 0) return `Termina hoje${ateQuando(p)}`;
  if (dias === 1) return `Termina amanhã, ${fmt(fecha, false)}${ateQuando(p)}`;
  return `Faltam ${dias} dias: até ${fmt(fecha, false)}${ateQuando(p)}`;
}

/** Quando abre uma inscrição futura. Meia-noite não é anunciada como horário. */
export function quandoAbre(p: Datas, agora = new Date()): string {
  const abre = p.inscricao.abre!;
  const h = hora(abre) === '0h' ? '' : `, às ${hora(abre)}`;
  return diasAte(abre, agora) === 0 ? `Abre hoje${h}` : `Abre em ${fmt(abre, false)}${h}`;
}

export type Situacao = { estado: EstadoInscricao; aberta: boolean; texto: string; anterior?: string };

export function situacaoDaInscricao(p: Processo, ciclo: number, agora = new Date()): Situacao {
  const { abre, fecha } = p.inscricao;
  const estado = estadoDaInscricao(p, ciclo, agora);
  const com = (texto: string, anterior?: string): Situacao => ({ estado, aberta: estado === 'aberta', texto, anterior });
  if (p.ingresso < ciclo) {
    return com('Data de inscrição ainda não publicada',
      abre && fecha ? `No ano passado foi de ${fmt(abre)} a ${fmt(fecha)}.` : undefined);
  }
  if (estado === 'futura') return com(`Inscrições abrem em ${fmt(abre!)}`);
  if (estado === 'sem-data') return com('Data de encerramento não publicada');
  if (estado === 'aberta') return com(`Inscrições abertas. ${prazoRestante(p, agora)}`);
  return com(`Inscrições encerradas em ${fmt(fecha!)}`);
}

export function periodo(p: Processo): string {
  const { abre, fecha } = p.inscricao;
  return abre && fecha ? `${fmt(abre)} a ${fmt(fecha)}` : 'não publicado';
}
