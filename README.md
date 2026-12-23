# Minha Medalha Vale

**Descubra onde suas medalhas entram.** Site gratuito e de código aberto: você coloca suas medalhas de olimpíadas científicas e vê em quais universidades e cursos pode concorrer a vagas olímpicas, com a conta explicada.

Sem cadastro, sem anúncio e sem guardar dado seu: as medalhas ficam só no seu aparelho.

> "Minha Medalha Vale" é um nome provisório.

<p>
  <img src="docs/img/quadro.png" alt="Quadro de medalhas na tela inicial" width="300">
  <img src="docs/img/resultado.png" alt="Resultado com cursos e faixas de chance (dados fictícios)" width="300">
</p>

*A segunda captura usa universidades fictícias, dos testes.*

## Situação dos dados
USP, UFC, Unicamp, UFABC, Unesp, UFMS, UFCG, IMPA Tech e FGV (EPPG e EESP) estão levantadas como **rascunho** e ainda **não aparecem no site**: falta a conferência humana (veja [`docs/conferencia/`](docs/conferencia/README.md)).

## Rodar no seu computador
Precisa de Node 22.12 ou mais novo e do Google Chrome (para os testes de interface).

```bash
npm install
npm run dev               # só o que já foi conferido
npm run dev:rascunhos     # inclui rascunhos, com faixa de aviso
npm run verificar         # dados, tipos, testes, build e interface
npm run lighthouse        # desempenho e acessibilidade no celular
```

Configuração opcional: copie `.env.example` para `.env`.

## Publicar (Cloudflare, plano gratuito)
Comando de build `npm run build`, pasta de saída `dist`, variável `NODE_VERSION=24`, mais as de `.env.example` (nunca `INCLUIR_RASCUNHOS`).

## Documentos
- [Especificação](docs/especificacao.md)
- [Onde os editais contradizem a especificação](docs/divergencias.md)
- [Estado do projeto](docs/progresso.md)
- [Como contribuir](CONTRIBUTING.md)

Código sob licença [MIT](LICENSE). Dados sob [CC BY 4.0](data/LICENSE.md).
