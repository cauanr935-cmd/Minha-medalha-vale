# Minha Medalha Vale

Site estático, gratuito e open source: o aluno informa medalhas de olimpíadas científicas e vê onde pode concorrer a vagas olímpicas, com estimativa explicada.

Fonte de verdade: `docs/especificacao.md`. Estado atual e próximos passos: `docs/progresso.md`.

## Proibições (valem para sempre)
- Sem login, cadastro, e-mail ou dado pessoal do aluno.
- Sem anúncio, plano pago, afiliado ou patrocínio.
- Sem ranking ou comparação entre alunos.
- Sem menção ou link ao Be My Mentor.
- Sem promessa de aprovação e sem porcentagem de chance.
- Não publicar, comprar domínio ou criar contas sem autorização do Cauã.
- Não criar código para o que está "Fora da v1" (spec, seção 1).

## Integridade dos dados
- Nunca inventar, estimar ou completar dado. Desconhecido fica `null` ou ausente.
- `status: "publicado"` só depois de uma pessoa conferir na fonte oficial. **O Claude nunca muda um processo para `publicado`.**
- Nunca salvar nomes ou inscrições de candidatos. De listas de convocados, só o corte.
- Site bloqueou acesso automático: não contornar; pedir ao Cauã para colocar o PDF em `fontes/`.
- Nunca converter posição em pontos.
- Dúvida sobre regra de edital: perguntar. Edital contradiz a spec: o edital vence; registrar em `docs/divergencias.md`.

## Forma de trabalho
- Cada etapa termina com verificação. Passou: seguir. Falhou: corrigir. Só repassar ao Cauã o que exige ação humana.
- `npm run verificar` roda tudo (dados, tipos, motor, build, interface). Rodar antes de declarar qualquer coisa pronta.
- Interface, dados, código e documentação em português do Brasil.
- Solução mais simples. Nada além da spec.

## Mapa
- `src/motor/` funções puras, sem interface. Esquema Zod em `esquema.ts`.
- `src/dados/` leitura dos JSON no build.
- `src/components/` ilhas React; `src/pages/` rotas Astro.
- `data/` dados reais. `tests/fixtures/dados/` dados fictícios (nunca misturar).
- `fontes/` PDFs oficiais, fora do Git.

## Comandos
- `npm run dev` mostra só processos publicados. `npm run dev:rascunhos` inclui rascunhos, com faixa de aviso.
- `npm run validar`, `npm test`, `npm run e2e`, `npm run lighthouse`.
- Variáveis de build: ver `.env.example`.
