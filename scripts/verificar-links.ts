/** Uso: `npm run links`. Imprime o relatório em Markdown; não grava em data/. */
import { carregarTudo } from '../src/dados/carregar';
import { linksDosDados, relatorio, situacaoDoLink, vencidos, type Resultado } from '../src/lib/links';
import { CICLO_ATUAL } from '../src/motor/config';

const dados = carregarTudo();
const resultados: Resultado[] = [];
// Um de cada vez: são poucos endereços e os sites são de terceiros.
for (const [url, usos] of linksDosDados(dados)) {
  let status: number | null = null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { 'user-agent': 'verificador-de-links' } });
    status = r.status;
    await r.body?.cancel();
  } catch { /* fica sem resposta */ }
  resultados.push({ url, usos: [...usos], status, situacao: situacaoDoLink(status) });
}
console.log(relatorio(resultados, vencidos(dados, CICLO_ATUAL)));
