/** Calendário (.ics, RFC 5545) com início e fim das inscrições, avisando 7 dias e 1 dia antes. */
import type { Processo } from '../motor/esquema';

export type EventoDeInscricao = { sigla: string; processo: Processo };

const utc = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const escapar = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');

/** Linhas de no máximo 75 bytes, sem cortar um caractere ao meio. */
function dobrar(linha: string): string {
  const bytes = new TextEncoder();
  let saida = '';
  let n = 0;
  for (const ch of linha) {
    const t = bytes.encode(ch).length;
    if (n + t > 75) {
      saida += '\r\n ';
      n = 1;
    }
    saida += ch;
    n += t;
  }
  return saida;
}

/** Só entra edital do ciclo atual: data de ano anterior não é projetada. */
export function gerarIcs(itens: EventoDeInscricao[], ciclo: number, agora = new Date()): string | null {
  const eventos = itens.flatMap(({ sigla, processo }) => {
    const { abre, fecha, url, horarioNaoInformado } = processo.inscricao;
    if (processo.ingresso < ciclo || (fecha && agora > new Date(fecha))) return [];
    return ([['abre', abre, 'abrem'], ['fecha', fecha, 'encerram']] as const).flatMap(([tipo, iso, verbo]) => {
      if (!iso) return [];
      const diaInteiro = tipo === 'fecha' && horarioNaoInformado;
      const titulo = `${sigla}: inscrições ${verbo} (vagas olímpicas)`;
      return [
        'BEGIN:VEVENT',
        `UID:${processo.universidadeId}-${processo.ingresso}-${tipo}@minha-medalha-vale`,
        `DTSTAMP:${utc(agora)}`,
        diaInteiro ? `DTSTART;VALUE=DATE:${iso.slice(0, 10).replaceAll('-', '')}` : `DTSTART:${utc(new Date(iso))}`,
        `SUMMARY:${escapar(titulo)}`,
        `DESCRIPTION:${escapar(`Página oficial: ${url}${diaInteiro ? '\nO edital não informa o horário: não deixe para o último dia.' : ''}\nConfira a data no edital.`)}`,
        ...[7, 1].flatMap((dias) => [
          'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapar(titulo)}`, `TRIGGER:-P${dias}D`, 'END:VALARM',
        ]),
        'END:VEVENT',
      ];
    });
  });
  if (!eventos.length) return null;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Minha Medalha Vale//PT-BR', 'CALSCALE:GREGORIAN', ...eventos, 'END:VCALENDAR']
    .map(dobrar).join('\r\n') + '\r\n';
}
