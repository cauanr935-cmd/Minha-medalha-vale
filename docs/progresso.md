# Estado do projeto (23/12/2026)

## Etapas da especificação (seção 10)

| Etapa | Situação | Como foi verificada |
|---|---|---|
| 1. Motor e esquema | pronta | os 14 testes obrigatórios e casos de borda |
| 2. Dados (13 processos) | 13 conferidos e publicados pelo Cauã em 23/12; a USP sem pontos por medalha (não confirmados) | validação Zod; soma de vagas igual à dos editais |
| 3. Quadro e resultado | pronta | Playwright em 360 px e desktop; axe |
| 4. Lançamento | **depende do Cauã** | — |
| 5. Compartilhamento e páginas | pronta | Playwright (link, imagem 1080×1920, páginas, sitemap) |
| 6. Comunidade | pronta, faltam dados do GitHub | exemplo do guia validado por teste |
| 7. Mais universidades e cortes | parcial | UFMS, UFCG, IMPA Tech, FGV, UENF, Inteli e Facens incluídas como rascunho (falta o Insper); cortes em pontos de UFC 2027 e UFABC 2026 |

## Pedido de 23/12: fases de melhoria
Seis fases, uma branch por fase, parando para aprovação ao fim de cada uma. **Fase 1 (branch `fase-1`)**: URL de produção, `robots.txt`, USP sem pontos confirmados, prazos na página inicial e inscrições abertas primeiro no resultado. USP publicada pelo Cauã. **Fase 2 (branch `fase-2`)**: resultado com destaques e o resto recolhido, filtros na URL, "Sem nota de corte para comparar", nomes legíveis das tabelas, índices, página 404 e medalha da OBMEP de 2025. **Fases 2 e 3 estão na `main` e no ar desde 23/12.** **Fase 3 (branch `fase-3`)**: "Meu plano" com cursos salvos, limite, documentos, taxa, calendário e impressão. Falta: Cauã conferir `docs/conferencia/plano.md`. **Fase 4 (branch `fase-4`)**: página `/e-se`, com medalhas imaginadas, antes e depois, e busca inversa por curso. Falta: aprovação e push. **Fase 5 (branch `fase-5`, sai da `fase-4`)**: `/calendario` e guia em 8 páginas de olimpíada (dados em `data/guia/`). Falta: Cauã conferir `docs/conferencia/guia.md`, mandar material de OBB, ONHB e OBF, aprovar e autorizar o push. **Fases 4 e 5 no ar desde 23/12.** **Fase 6 (branch `fase-6`)**: validação mais rígida, verificação semanal de links e editais vencidos (abre issue), "Achou um erro?" na publicação oficial, `docs/outras-instituicoes.md` e `docs/proposta-relatos.md`. Falta: aprovação e push.

## O que só o Cauã pode fazer

### Antes de publicar (prazos: Unesp 03/01, Unicamp 08/01, USP 15/01/2027)
1. Conferir pelo menos duas universidades e marcar `publicado`: ver `docs/conferencia/README.md`.
2. Responder as dúvidas de regra:
   - USP: documento oficial com os pontos por medalha; as medalhas somam?
   - Unicamp: quais olimpíadas são "Escola Pública"? Quanto valem OMU, JJ e PE?
   - UFC: confirmar as inconsistências do edital e o caso de "participação".
3. Testar com cinco alunos ou ex-olímpicos, no celular de cada um.
4. Checar o nome, o domínio e a marca.
5. Criar o repositório no GitHub, preencher `.github/CODEOWNERS`, `REPO_URL` e, se quiser, `CONTATO_URL`.
6. Criar o projeto na Cloudflare, definir `SITE_URL` e `CF_ANALYTICS_TOKEN`.

### Documentos que o acesso automático não alcança
- UEPB: pedir à CPVO (cpvo.prograd@setor.uepb.edu.br) a lista de olimpíadas por curso e o grupo de cada uma.
- IFSULDEMINAS: se houver edital de vagas olímpicas, salvar em `fontes/ifsuldeminas/`.
- Histórico de posições da Unicamp (site da Comvest): salvar em `fontes/unicamp/`.
- Tabela de pontos da USP, se só estiver no jornal.usp.br ou em documento interno.

### Próximos passos possíveis
- Cortes da UFMS 2026 (resultado final, Edital 93/2026, em ingresso.ufms.br): guardar só o corte por curso.

## Pendências técnicas
- `npm audit` acusa 6 alertas em dependências do Astro usadas só no build. A correção automática rebaixaria o Astro para a versão 5; aguardar atualização.
- Cortes de UFC e UFABC aparecem no site só depois de conferidos (`conferidoPor` em cada `fonte`).
- BC&H São Bernardo noturno (UFABC) está sem corte: um convocado não consta na classificação geral.

## Visual novo (23/12/2026)
- Identidade refeita (spec, seção 7): cantinho com trilhos, medalhas em SVG por olimpíada, imagem exportada nova.
- Medalhas redesenhadas a partir das fotos em `fontes/medalhas/` (23 olimpíadas). Sem foto: OBB, OBL, OBN e Ibero-americana de Matemática.
- Conferir: OBQ (fotos de 2021), OBG ouro (usado o modelo oficial), IBO e Ibero de Biologia (baixa resolução).
