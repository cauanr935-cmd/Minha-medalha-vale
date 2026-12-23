/** Busca tolerante a acento e a erro de digitação. */
export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Distância de edição do termo até o começo da palavra (cobre digitação incompleta). */
function distanciaDePrefixo(termo: string, palavra: string): number {
  let ant = Array.from({ length: palavra.length + 1 }, (_, i) => i);
  for (let i = 1; i <= termo.length; i++) {
    const linha = [i];
    for (let j = 1; j <= palavra.length; j++) {
      const troca = ant[j - 1]! + (termo[i - 1] === palavra[j - 1] ? 0 : 1);
      linha[j] = Math.min(troca, ant[j]! + 1, linha[j - 1]! + 1);
    }
    ant = linha;
  }
  return Math.min(...ant);
}

type Pesquisavel = { sigla: string; nome: string; apelidos: string[] };

/** 0 é o melhor; null quando não combina. */
export function pontuarBusca(consulta: string, item: Pesquisavel): number | null {
  const q = normalizar(consulta);
  if (!q) return 0;
  const sigla = normalizar(item.sigla);
  const campos = [sigla, ...item.apelidos.map(normalizar), normalizar(item.nome)];
  if (sigla === q) return 0;
  if (sigla.startsWith(q)) return 1;
  if (campos.some((c) => c === q)) return 2;
  const palavras = campos.flatMap((c) => c.split(' '));
  let total = 3;
  for (const termo of q.split(' ')) {
    const toleranca = termo.length <= 3 ? 0 : termo.length <= 6 ? 1 : 2;
    let melhor = Infinity;
    for (const p of palavras) {
      if (p.startsWith(termo)) { melhor = 0; break; }
      if (toleranca) melhor = Math.min(melhor, distanciaDePrefixo(termo, p));
    }
    if (melhor > toleranca) return null;
    total += melhor;
  }
  return total;
}

export function buscar<T extends Pesquisavel>(consulta: string, itens: T[], limite = 8): T[] {
  return itens
    .map((item) => ({ item, nota: pontuarBusca(consulta, item) }))
    .filter((x): x is { item: T; nota: number } => x.nota !== null)
    .sort((a, b) => a.nota - b.nota || a.item.sigla.length - b.item.sigla.length)
    .slice(0, limite)
    .map((x) => x.item);
}
