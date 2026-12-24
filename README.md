# Minha Medalha Vale

**Descubra onde suas medalhas entram.** Site gratuito e de código aberto: você coloca suas medalhas de olimpíadas científicas e vê em quais universidades e cursos pode concorrer a vagas olímpicas, com a conta explicada.

**No ar: [minha-medalha-vale.vercel.app](https://minha-medalha-vale.vercel.app)**

Sem cadastro e sem anúncio: as medalhas ficam só no seu aparelho.

> "Minha Medalha Vale" é um nome provisório.

<p>
  <img src="docs/img/quadro.png" alt="Tela inicial com três medalhas penduradas no quadro" width="300">
  <img src="docs/img/resultado.png" alt="Resultado com os cursos onde as medalhas entram e o resumo por faixa de chance" width="300">
</p>

*Medalhas de exemplo, com os dados publicados em 24/12/2026.*

## O que dá para fazer
- **Resultado:** os cursos onde suas medalhas entram, com a conta explicada, imagem e link para compartilhar.
- **Meu plano:** salvar cursos e ver prazos, documentos, taxas e calendário, com impressão.
- **E se eu ganhar?:** imaginar uma medalha e comparar, ou escolher um curso e ver quais olimpíadas valem mais.
- **Consultar:** páginas por universidade e por olimpíada, guia das principais olimpíadas e calendário.

A estimativa não é garantia: confira sempre o edital antes de se inscrever.

## Status do projeto (24/12/2026)
**O site está no ar**, com 13 processos conferidos na fonte oficial.

| Universidade | Edital usado |
|---|---|
| FGV EESP, FGV EPPG, IMPA Tech, Inteli, UENF, UFC, UFCG, UFMS, Unesp, Unicamp, USP | 2027 |
| Facens, UFABC | 2026 |

A USP aparece sem os pontos por medalha, que ainda não foram confirmados. Há notas de corte conferidas da UFC (2027) e da UFABC (2026).

**Próximos passos:**
- confirmar os pontos da USP;
- incluir o Insper e levantar mais notas de corte;
- testar com alunos, no celular;
- definir o nome e o domínio.

Detalhes em [`docs/progresso.md`](docs/progresso.md).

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

## Publicar (Vercel)
A publicação oficial está na Vercel: comando de build `npm run build`, pasta de saída `dist`. Uma cópia do projeto define as próprias variáveis de `.env.example` (nunca `INCLUIR_RASCUNHOS`).

## Documentos
- [Especificação](docs/especificacao.md)
- [Onde os editais contradizem a especificação](docs/divergencias.md)
- [Estado do projeto](docs/progresso.md)
- [Como contribuir](CONTRIBUTING.md)

Código sob licença [MIT](LICENSE). Dados sob [CC BY 4.0](data/LICENSE.md).
