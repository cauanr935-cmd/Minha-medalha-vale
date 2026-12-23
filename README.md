# Minha Medalha Vale

**Descubra onde suas medalhas entram.** Site gratuito e de código aberto: você coloca suas medalhas de olimpíadas científicas e vê em quais universidades e cursos pode concorrer a vagas olímpicas, com a conta explicada.

Sem cadastro, sem anúncio e sem guardar dado seu: as medalhas ficam só no seu aparelho.

> "Minha Medalha Vale" é um nome provisório.

<p>
  <img src="docs/img/quadro.png" alt="Quadro de medalhas na tela inicial" width="300">
  <img src="docs/img/resultado.png" alt="Resultado com cursos e faixas de chance (dados fictícios)" width="300">
</p>

*A segunda captura usa universidades fictícias, dos testes.*

## Status do projeto (23/12/2026)
**O site ainda não está no ar.** As funções principais estão prontas: quadro de medalhas, resultado com a conta explicada, imagem para compartilhar e páginas por universidade e olimpíada.

**Dados:** 12 processos conferidos e publicados. Aparecem no site ao rodar o projeto.

| Universidade | Edital usado |
|---|---|
| FGV EESP, FGV EPPG, IMPA Tech, Inteli, UENF, UFC, UFCG, UFMS, Unesp, Unicamp | 2027 |
| Facens, UFABC | 2026 |
| USP | 2027, ainda **rascunho** (fonte não oficial), não aparece no site |

As notas de corte já levantadas (UFC 2027 e UFABC 2026) ainda não foram conferidas, então não aparecem no site.

**Falta para o lançamento:**
- conferir a USP em fonte oficial;
- incluir o Insper;
- testar com alunos, no celular;
- definir nome e domínio e criar o projeto na Cloudflare.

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

## Publicar (Cloudflare, plano gratuito)
Comando de build `npm run build`, pasta de saída `dist`, variável `NODE_VERSION=24`, mais as de `.env.example` (nunca `INCLUIR_RASCUNHOS`).

## Documentos
- [Especificação](docs/especificacao.md)
- [Onde os editais contradizem a especificação](docs/divergencias.md)
- [Estado do projeto](docs/progresso.md)
- [Como contribuir](CONTRIBUTING.md)

Código sob licença [MIT](LICENSE). Dados sob [CC BY 4.0](data/LICENSE.md).
