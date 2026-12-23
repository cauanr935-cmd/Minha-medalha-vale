import { carregarTudo } from '../src/dados/carregar';

try {
  const { olimpiadas, universidades } = carregarTudo();
  console.log(`${olimpiadas.length} olimpíadas.`);
  for (const { universidade: u, processo: p, cortes } of universidades) {
    const vagas = p.cursos.reduce((s, c) => s + (c.vagas ?? 0), 0);
    console.log(`${u.sigla} ${p.ingresso} [${p.status}]: ${p.cursos.length} cursos, ${vagas} vagas, ${cortes.length} cortes.`);
  }
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
