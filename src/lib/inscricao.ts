/** Situação da inscrição (spec, seções 3.2 e 4.3). Datas nunca são projetadas. */
import type { Processo } from '../motor/esquema';

const fmt = (iso: string, comAno = true) =>
  new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', ...(comAno ? { year: 'numeric' } : {}), timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));

export type Situacao = { aberta: boolean; texto: string; anterior?: string };

export function situacaoDaInscricao(p: Processo, ciclo: number, agora = new Date()): Situacao {
  const { abre, fecha } = p.inscricao;
  if (p.ingresso < ciclo) {
    return {
      aberta: false, texto: 'Data de inscrição ainda não publicada',
      anterior: abre && fecha ? `No ano passado foi de ${fmt(abre)} a ${fmt(fecha)}.` : undefined,
    };
  }
  if (abre && agora < new Date(abre)) return { aberta: false, texto: `Inscrições abrem em ${fmt(abre)}` };
  if (!fecha) return { aberta: false, texto: 'Data de encerramento não publicada' };
  if (agora <= new Date(fecha)) return { aberta: true, texto: `Inscrições abertas até ${fmt(fecha)}` };
  return { aberta: false, texto: `Inscrições encerradas em ${fmt(fecha)}` };
}

export function periodo(p: Processo): string {
  const { abre, fecha } = p.inscricao;
  return abre && fecha ? `${fmt(abre)} a ${fmt(fecha)}` : 'não publicado';
}
