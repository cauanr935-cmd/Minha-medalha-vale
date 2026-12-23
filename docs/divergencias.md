# Onde os editais contradizem a spec (o edital vence)

Levantado em 22/12/2026 nos documentos oficiais.

| Spec | O que o documento oficial diz |
|---|---|
| UFC: usar o edital 2026 | O edital 2027 (nº 38/2026) já saiu: 127 vagas, 48 cursos, premiações de 2023 a 2026, inscrições encerradas em 23/11/2026. |
| UFC: cearenses 30/70/85/100 | Vale para a maioria; há outras escalas em Física, Matemática, Química, Psicologia e Geografia. |
| USP: pontos 1/2/3 e 4/5/6 | O edital não traz a tabela. Continua pendente de fonte oficial. |
| USP: anos a confirmar | Sem limite de anos: vale premiação obtida durante o ensino médio. |
| Unesp: ler o manual 2027 | Participação vale 40 (ibero) e 50 (internacional), e não 240/360. 461 vagas em 125 cursos. |
| Unicamp: edital só por terceiros | Publicado em https://www.pg.unicamp.br/norma/32458/0 (acesso livre). Há duas colunas de 70/85/100: "Afins" e "Escola Pública". |
| Unicamp: desempate "prioridade, Enem, idade" | Confirmado; o Enem entra em quatro provas, nesta ordem: LC, MT, CN, CH. |

## Ajustes no esquema (spec, seção 5.2)
- `anosAceitos` aceita `null` (USP e Unesp não limitam o ano).
- `mesmaTabelaQue`: ingressos com a mesma tabela de pontos, para saber quais cortes são comparáveis.
- `conferidoEm` e `conferidoPor` são opcionais em rascunho e obrigatórios para publicar.
- `campus`, `cidade` e `turno` aceitam `null` quando o documento não informa.
- `Corte.vagasSobrando` e `Processo.desempateEscolaPublica`.

## Universidades incluídas em 23/12/2026

O documento de pesquisa do Cauã ("Regras e Cortes") serviu de pista; os dados vieram dos editais oficiais.

| Ponto | O que o documento oficial diz |
|---|---|
| UFCG soma premiações | De cada competição e edição, só a maior conta (item 4.4). Novo campo `umaPorEdicao`. |
| UFMS: 180 vagas | Gestão Comercial (10 vagas) não tem lista de olimpíadas no Anexo III e ficou de fora: 170 no site. |
| Pesquisa: OMU, JJ e PE da Unicamp seriam "Brasileiras" | A Deliberação CEPE-A-014/2026 não classifica essas três. Continuam "a confirmar". |
| Pesquisa: estimar faixas para USP, Unicamp e Unesp a partir de posições e cartilhas | Não implementado: contraria "nunca converter posição em pontos" e "nunca estimar dado". Depende de decisão do Cauã. |
| UENF anuncia 43 vagas (37 + 6) | As tabelas dos Anexos II e III somam 41 (34 + 7). O site usa as tabelas. |
| UENF: art. 7º exige medalha | O Anexo V também pontua honra ao mérito e participação. Cadastrado como "exige medalha"; conferir. |
| Unifei teria vagas olímpicas | A própria Unifei informa que a modalidade foi extinta; o último processo foi para ingresso em 2024. Não incluir. |
| UEPB (Edital 012/2026) | Publica vagas e pontos, mas não a lista de olimpíadas nem o grupo de afinidade (fator 1, 2 ou 3) de cada curso. Sem isso não há como calcular. Fora até ter a lista. A Resolução 015/2025 fala em uma única olimpíada; o edital soma. |
| Spec: só vagas decididas pelas medalhas | A pedido do Cauã (23/12/2026), entram também seleções em que a medalha é uma parte (Inteli, Facens, IMPA Tech, FGV), com `outrasEtapas` destacado na tela. |
| Facens: "até 5 bolsas" | A tabela de cursos mostra 5 vagas por curso. Vagas cadastradas como não informadas. |

## Ainda fora
- Insper: o site bloqueia acesso automático; salvar o edital em `fontes/insper/`.
- UNIFEI: modalidade extinta.
- UEPB: falta a lista de olimpíadas por curso (cpvo.prograd@setor.uepb.edu.br).
- IFSULDEMINAS: o site bloqueia acesso automático; se houver edital, salvar em `fontes/ifsuldeminas/`.
- UECE, UFAM: a pesquisa não achou edital de vagas olímpicas.
| USP não publica os pontos por medalha no edital | Campo `pontuacaoConfirmada: false`: o site mostra quem pode concorrer, sem pontos nem faixa. |
| UFMS não informa o horário de encerramento (e usa o fuso de MS) | Campo `inscricao.horarioNaoInformado`: o site mostra só o dia. |
