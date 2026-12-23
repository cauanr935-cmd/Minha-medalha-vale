# Minha Medalha Vale: especificação da versão 1

> Nome provisório; falta checar domínio e marca. Frase de apoio: **"Descubra onde suas medalhas entram."**
> Dono do projeto: Cauã. Documento escrito em 22/12/2026.
> Divergências entre edital e spec são registradas em [`divergencias.md`](divergencias.md). O edital vence.

## 1. O que é

Um site gratuito e open source em que um aluno do 3º ano do ensino médio coloca suas medalhas de olimpíadas científicas e vê em quais universidades e cursos pode concorrer por vagas olímpicas, com uma estimativa de chance explicada.

**A pergunta que o site responde:** "Com as medalhas que eu tenho, onde eu provavelmente entro?"

**Sucesso da v1:** o aluno chega ao resultado em menos de 1 minuto, no celular, sem cadastro, e entende de onde veio cada estimativa.

### Público
- **Principal:** aluno do 3º ano que já tem medalhas e vai se inscrever agora.
- Outros públicos (1º e 2º ano, formados, professores) podem usar, mas não guiam nenhuma decisão da v1.

### O que o projeto NÃO é
Estas proibições valem para a v1 e para qualquer versão futura, salvo decisão explícita do dono:
- Sem login, cadastro, e-mail ou qualquer dado pessoal pedido ao aluno.
- Sem anúncio, plano pago, link de afiliado ou patrocínio.
- Sem ranking ou comparação entre alunos.
- Sem nenhuma menção ou link ao Be My Mentor.
- Sem promessa de aprovação e sem porcentagem de chance.

### Fora da v1 (ideias para depois)
Planejador de medalhas para 1º e 2º ano, calendário de olimpíadas, mural de oportunidades, treino de questões, alertas de edital, outros idiomas. Não crie telas, rotas ou código de preparação para isso.

**Medalha como parte da seleção** (pedido do Cauã em 23/12/2026): entram também instituições em que a medalha é só uma etapa. O campo `outrasEtapas` lista o resto e aparece em destaque no cartão do curso e na página da universidade. `unidade: "acertos"` vale para editais que não usam pontos (Inteli).

## 2. Fatos do domínio que definem a arquitetura

Cada universidade tem uma regra diferente. **Não existe uma fórmula única.** O motor precisa ser guiado por dados.

| | Edital lido | Como pontua | Anos aceitos | Máx. de cursos | Desempate |
|---|---|---|---|---|---|
| **Unicamp** | Ingresso 2027, por resumo de terceiros | Uma premiação por opção de curso | 2025 e 2026 | 2 | Prioridade da olimpíada no curso, depois Enem, depois idade |
| **USP** | Ingresso 2027 | Pontos com **mínimo por curso** (de 1,00 a 6,00 nos cursos lidos) | A confirmar | 3 | Nº de premiações, depois idade |
| **UFC** | Ingresso 2026 | **Soma** todas as premiações válidas; tabela **varia por curso** | 2022 a 2025 | 1 | Escola pública, bônus por ano recente, idade |
| **UFABC** | Ingresso 2026 | **Só a maior** pontuação | 2023 a 2025 | 4 | Soma das pontuações, com bônus de 30% para escola pública, depois idade |
| **Unesp** | Ingresso 2025 | Uma olimpíada por opção de curso, sem somar | A confirmar | 2 | Idade |

Consequências obrigatórias:
1. **A mesma medalha vale pontos diferentes** em cada universidade, e na UFC também em cada curso.
2. **Nem toda universidade publica corte em pontos.** A Unicamp publica a *posição* do último convocado por chamada. Posição não se converte em pontos. Nunca faça essa conversão.
3. **Muitas medalhas não contam em lugar nenhum.** Mandacaru e BIMAP não foram encontradas nos editais lidos. O site precisa tratar isso com respeito (seção 5.4).
4. **O edital mais novo pode ainda não existir.** Nesse caso, usa-se o anterior com aviso (seção 4.3).

## 3. Fluxo do usuário

### 3.1 Tela inicial (`/`)
A tela inicial já é a ferramenta. O quadro de medalhas vazio aparece com um botão "Adicionar medalha".

Para cada medalha:
- **Olimpíada:** busca por sigla ou nome, tolerante a acento e a erro de digitação ("obmep", "canguru", "astronomia"). Há a opção "Não achei a minha".
- **Ano da edição.**
- **Prêmio:** ouro, prata, bronze, menção honrosa ou participação.
- **Estava no ensino médio?** Sim por padrão. Vários editais não aceitam medalha do ensino fundamental.

Uma pergunta única e opcional fica abaixo do quadro: "Fez todo o ensino médio em escola pública?" (sim, não, prefiro não dizer). Ela só afeta a explicação do desempate.

A medalha aparece no quadro assim que é adicionada. Dá para editar, remover e adicionar várias em sequência sem fechar o seletor. Medalha idêntica (mesma olimpíada, ano e prêmio) pede confirmação.

### 3.2 Resultado (`/resultado`)
Ordem da página:
1. **Resumo:** "Suas medalhas abrem portas em 4 universidades e 37 cursos." Use a contagem real; os números aqui são exemplo.
2. **Filtros:** universidade, área, cidade e "só inscrições abertas". Busca por curso.
3. **Lista por faixa, juntando as universidades:** Alta, Média, Baixa e, por último, Pode concorrer, com o aviso de que isso não significa falta de chance, só falta de nota de corte pública. Dentro de cada faixa, os cursos ficam agrupados por universidade. Os não elegíveis ficam recolhidos em "Por que não outros cursos?". (Ordem pedida pelo Cauã em 23/12/2026.)
4. **Medalhas que não contaram,** com o motivo de cada uma.

Cabeçalho de cada universidade:
- situação da inscrição: aberta até, abre em, encerrada ou data não publicada;
- máximo de cursos que se pode escolher;
- selo do edital usado (seção 4.3);
- link para o edital e para a página oficial de inscrição.

Cartão de curso:
- nome, cidade, turno e vagas;
- faixa de chance e uma frase com o porquê;
- "Ver a conta": medalhas usadas, pontos de cada uma, regra aplicada, histórico usado com ano e link da fonte.

### 3.3 Compartilhar
- **Imagem:** PNG vertical (1080×1920) gerado no navegador, com o quadro de medalhas e o número de universidades e cursos. Sem nome do aluno e sem faixas de chance.
- **Link:** as medalhas vão codificadas no fragmento da URL (`#m=...`), que não é enviado ao servidor. Quem abre vê o resultado, sem sobrescrever as medalhas que já tinha salvas.

### 3.5 Meu plano (`/plano`, pedido do Cauã em 23/12/2026)
O aluno salva cursos pelo cartão do resultado. Ficam só no aparelho (`minha-medalha-vale:plano:v1`, separado das medalhas). Por universidade: prazo, link oficial, limite de cursos com aviso, documentos marcáveis, taxa e isenção. Botão de calendário `.ics` (abertura e fim, lembretes 7 dias e 1 dia antes; nada de data de ano anterior) e versão para impressão. Documentos e taxa só aparecem depois de conferidos por uma pessoa (`fontePlano`).

### 3.6 E se eu ganhar…? (`/e-se`, pedido do Cauã em 23/12/2026)
Medalhas imaginadas ficam só na memória da página: nunca vão para o quadro, o link ou a imagem. Contam como da última edição encerrada e do ensino médio; só entram se forem melhores que a real da mesma edição. A comparação usa o motor do resultado e mostra cursos novos, mudanças de faixa e onde só os pontos sobem. Busca inversa: por nome de curso, o que cada universidade aceita, da maior pontuação para a menor, sem comparar escalas entre universidades.

### 3.7 Calendário e guia (`/calendario` e `/olimpiadas/<id>`, pedido do Cauã em 23/12/2026)
Dados em `data/guia/<olimpiadaId>.json`, só dos sites oficiais, com link e item. Sem `conferidoPor`, o site mostra apenas os links. Datas de edição anterior ao ciclo são sempre identificadas. Filtros por área, série, rede e custo; informação desconhecida não esconde a olimpíada. Provas e materiais: só links.

### 3.4 Páginas de conteúdo
Geradas dos mesmos dados, para quem chega pelo Google:
- `/universidades/[slug]`: regras, cursos, olimpíadas aceitas, datas e fontes.
- `/olimpiadas/[slug]`: onde essa medalha é aceita.
- `/sobre-os-dados`: como a estimativa funciona, limites, data da última conferência e como corrigir um erro.

## 4. Motor de cálculo

Funções puras em TypeScript, sem dependência de interface, em `src/motor/`. Entrada: medalhas e dados. Saída: um resultado por curso, com a explicação estruturada.

### 4.1 Passos, por curso
1. **Filtrar** as medalhas válidas: olimpíada aceita no curso, ano dentro da janela, nível de ensino e prêmio que pontua. Guarde o motivo de cada exclusão.
2. **Pontuar** cada medalha pela tabela daquele processo e curso.
3. **Combinar** conforme a estratégia: `melhor` (só a maior), `soma`, ou `uma_por_opcao` (a melhor para aquele curso).
4. **Checar requisitos:** pontuação mínima do curso e exigências como "ao menos uma medalha de ouro, prata ou bronze".
5. **Classificar** na faixa.

### 4.2 Faixas de chance
Use só cortes em pontos dos últimos 3 ingressos que tenham a **mesma tabela de pontuação** do edital usado. "Corte" é a pontuação do último convocado na última chamada disponível.

| Situação | Faixa |
|---|---|
| Não cumpre algum requisito | **Não elegível**, com o que falta |
| Elegível, sem corte em pontos comparável | **Pode concorrer** |
| Pontos acima do maior corte do período | **Alta** |
| Pontos abaixo do menor corte do período | **Baixa** |
| Todo o resto, inclusive empate com o corte | **Média** |

- Com só um ano de histórico, a regra é a mesma, e o texto diz "com base em apenas um ano".
- Em empate, a frase explica qual critério de desempate decide.
- Se só houver *posição* do último convocado, a faixa é "Pode concorrer" e o fato é mostrado: "Em 2023, a lista andou até o 58º colocado."
- Vaga que sobrou no ano anterior é um fato útil. Mostre se houver fonte, mas não mude a faixa por isso.

### 4.3 Edital antigo
Premissa do dono: enquanto o edital novo não sair, supomos que ele será igual ao anterior, **e o site avisa**.

- Cada processo declara `ingresso` (ano do edital) e o site tem um `CICLO_ATUAL` (2027).
- Se `ingresso < CICLO_ATUAL`, mostre no cabeçalho da universidade e em cada conta: **"Estimativa baseada no edital de 2026. O de 2027 ainda não está aqui e pode mudar."**
- Desloque a janela de anos pela diferença. Exemplo: a UFC para ingresso 2026 aceitou 2022 a 2025. Na projeção para 2027, use 2023 a 2026.
- **Nunca projete datas de inscrição.** Mostre "data ainda não publicada" e, à parte, "no ano passado foi de 6 a 12 de janeiro".

### 4.4 Textos
Os textos são modelos fixos preenchidos com dados. Sem IA em produção.
- Sim (números de exemplo): "Chance alta: você soma 340 pontos, e o corte de 2026 foi 200."
- Não: "Você vai passar", "vaga garantida", "78% de chance".
- Rodapé fixo do resultado: "Isto é uma estimativa, não uma garantia. Confira sempre o edital antes de se inscrever."

## 5. Dados

### 5.1 Estrutura
Arquivos JSON versionados no repositório, validados com Zod no build e no CI. Dado inválido quebra o build.

```
data/
  olimpiadas.json
  universidades/
    ufc/
      universidade.json
      processo-2026.json
      cortes.json
```

### 5.2 Esquema
```ts
type Premio = 'ouro' | 'prata' | 'bronze' | 'mencao' | 'participacao';

type Fonte = {
  url: string;
  pagina?: string;          // "Anexo III, p. 12"
  oficial: boolean;
  conferidoEm: string;      // AAAA-MM-DD
  conferidoPor: string;     // usuário do GitHub
};

type Olimpiada = {
  id: string;               // "obmep"
  sigla: string;
  nome: string;
  apelidos: string[];       // alimentam a busca
  area: 'matematica' | 'fisica' | 'quimica' | 'biologia' | 'informatica'
      | 'astronomia' | 'humanas' | 'linguagens' | 'ciencias' | 'outra';
  abrangencia: 'regional' | 'nacional' | 'iberoamericana' | 'internacional';
};

type Processo = {
  universidadeId: string;
  ingresso: number;         // 2026
  estrategia: 'melhor' | 'soma' | 'uma_por_opcao';
  anosAceitos: { de: number; ate: number };
  exigeEnsinoMedio: boolean;
  exigeMedalha: boolean;    // menção ou participação sozinha não basta
  maxCursos: number;
  maxPremiacoes?: number;
  inscricao: { abre?: string; fecha?: string; url: string };  // ISO com fuso -03:00
  tabelas: Record<string, Partial<Record<Premio, number>>>;
  desempate: string[];      // na ordem do edital, em texto curto
  cursos: Curso[];
  fontes: Fonte[];
  status: 'rascunho' | 'publicado';
};

type Curso = {
  id: string;
  nome: string;
  campus: string;
  cidade: string;
  turno: string;
  area: string;
  vagas: number | null;
  pontuacaoMinima?: number;
  // cada olimpíada aceita aponta para a tabela de pontos que vale NESTE curso
  aceitas: { olimpiadaId: string; tabela: string; prioridade?: number }[];
};

type Corte = {
  cursoId: string;
  ingresso: number;
  chamada: number | 'final';
  tipo: 'pontos' | 'posicao';
  valor: number;
  fonte: Fonte;
};
```

### 5.3 Regras de integridade (inegociáveis)
1. **Nunca invente, estime ou complete um dado por conta própria.** Campo desconhecido fica `null` ou ausente.
2. Só entra no site processo com `status: "publicado"`. Para publicar, todo dado precisa de fonte **oficial** conferida por uma pessoa.
3. Resumo de site de cursinho serve de pista, nunca de fonte final.
4. Listas de convocados têm nomes de alunos. Extraia só o corte por curso. **Nunca salve nomes, inscrições ou documentos no repositório,** nem em arquivo temporário versionado.
5. Se um site bloquear acesso automático, não contorne. Peça ao Cauã para baixar o PDF e colocá-lo em `fontes/`, pasta fora do Git.

### 5.4 Medalha que não conta
Mensagem: "A Mandacaru não aparece em nenhum edital que conferimos até agora. A conquista continua no seu quadro." A medalha segue bonita no quadro e nunca aparece como erro.

"Não achei a minha" permite digitar o nome. A medalha entra no quadro como não reconhecida, sem pontuar, com link para sugerir a inclusão.

### 5.5 Dados iniciais já levantados
Use como ponto de partida. **Tudo precisa de conferência no documento oficial antes de `publicado`.**

**USP, ingresso 2027**
- Edital: https://www.fuvest.br/wp-content/uploads/olimpiadas2027-resolucao.pdf
- Retificação: https://www.fuvest.br/wp-content/uploads/olimpiadas2027-retificacao-17-12-2026.pdf (só muda isenção de taxa)
- Inscrição: 04/01/2027 às 8h até 15/01/2027 às 12h, em https://www.fuvest.br/olimpiadas
- Só premiação individual.
- Nacionais: OBB, OBF, OBFEP, OBG, OBI, OBL, OBM, OBMEP, OBN, OBQ, OBR (teórica), ONC, ONHB.
- Internacionais: IBB, IBO, IChO, IGeo, IOL, IMO, IOI, IPhO, OIAB, OIBF, OII, OIM, OIAQ.
- Pontos noticiados para 2026: nacional 1 / 2 / 3 e internacional 4 / 5 / 6 (bronze / prata / ouro).
- **Conferir:** se os pontos de 2027 são os mesmos, se as medalhas somam, anos aceitos e se há olimpíadas específicas por curso.

**Unicamp, ingresso 2027**
- Edital: Deliberação CEPE-A-14/2026, https://www.comvest.unicamp.br/wp-content/uploads/2026/09/Deliberacao-A-14-26-Edital-Olimpiadas-de-Conhecimento-assinado.pdf (**bloqueia leitura automática: o Cauã precisa baixar**)
- Inscrição: até 08/01/2027 às 17h. 136 vagas em 40 opções.
- Pontos, segundo terceiros (bronze / prata / ouro): brasileiras 140 / 170 / 200; ibero-americanas 280 / 340 / 400 (participação 240); internacionais 420 / 510 / 600 (participação 360); categoria "escola pública ou afim" 70 / 85 / 100.
- **Conferir:** quais olimpíadas caem na categoria de 70 / 85 / 100. A OBMEP e a OBFEP aparecem em categoria própria.
- Histórico de 2023, em posição: https://www.comvest.unicamp.br/ingresso-2023/vagas-olimpicas-2023/lista-dos-convocados/classificacao-dos-ultimos-convocados-vagas-olimpicas/

**UFC, ingresso 2026 (usar como edital antigo)**
- Edital: https://prograd.ufc.br/wp-content/uploads/2025/12/edital-olimpiadas-17dez2025-versao-final-ajustes-2-assinado.pdf
- 104 vagas em 41 cursos. Inscrição no ano passado: 6 a 12/01/2026.
- Pontos mais comuns (honra ao mérito / bronze / prata / ouro): nacionais 60 / 140 / 170 / 200; internacionais 180 / 420 / 510 / 600; cearenses 30 / 70 / 85 / 100. Física e Matemática têm escalas próprias.
- Exige ao menos uma medalha de ouro, prata ou bronze.
- Canguru aparece só em Estatística.
- **Conferir:** se o edital 2027 já saiu.

**UFABC, ingresso 2026 (usar como edital antigo)**
- Edital: https://prograd.ufabc.edu.br/pdf/edital_58_2025_ingresso_vagas_olimpicas_2026.pdf
- Edital anterior, com tabelas legíveis: https://prograd.ufabc.edu.br/pdf/edital_47_2024_vagas_olmpicas_ingresso_2025.pdf
- 20 vagas. Bronze 140, prata 170, ouro 200 no edital anterior. Menção honrosa não conta. Até 6 premiações.
- **Conferir:** Anexos II e III do edital de 2026.

**Unesp, ingresso 2025 (há edital mais novo)**
- Manual: https://vestibular.unesp.br/Modulos/Noticias/71/manual_do_candidato_olimpiadas_cientificas_unesp_2025.pdf
- Pontos (bronze / prata / ouro): regional 70 / 85 / 100; nacional 140 / 170 / 200; ibero-americana 280 / 340 / 400 (participação 240); internacional 420 / 510 / 600 (participação 360).
- Ingresso 2027: 461 vagas, inscrição até 03/01/2027. Manual em vestibular.unesp.br.
- **Conferir:** trocar tudo pelo manual de 2027. A Unesp prevê publicar a classificação por pontuação final, então é a melhor candidata a ter corte em pontos.

**Próximas:** IMPA Tech, UFMS, Unifei, IFSULDEMINAS. Pesquisar outras federais.

## 6. Contribuição da comunidade
- Botão "Achou um erro?" em cada universidade e curso. Abre uma issue do GitHub já preenchida com o curso e o dado.
- Para quem não tem GitHub, um link alternativo configurável em `CONTATO_URL`. Se a variável estiver vazia, o link não aparece.
- Modelos de issue: corrigir dado, nova universidade, nova olimpíada, novo edital. Todos exigem link da fonte oficial.
- `CODEOWNERS` põe o Cauã como aprovador de `data/`. Nada entra sem a revisão dele.
- `CONTRIBUTING.md` em português simples, com um exemplo completo de como adicionar uma universidade.

## 7. Visual: o cantinho das medalhas

> Identidade refeita a pedido do Cauã em 23/12/2026. Substitui o quadro de feltro verde e o resultado em papel claro.

**Ideia central:** uma sala de troféus à noite. As medalhas do aluno ficam penduradas em trilhos, iluminadas sobre fundo escuro. O cantinho é o elemento principal da página e da imagem compartilhada.

- **Cores:** noite `#0B0D18`, painel `#161A2F`, texto `#F4F2EA`, destaque verde-limão `#C6FF3D`. Faixas: alta limão, média `#FFD84D`, baixa `#FFAB8A`, pode concorrer `#9DBCFF`.
- **Tipografia:** Unbounded nos títulos e Manrope no texto, hospedadas no próprio site.
- **Medalha:** desenho próprio em SVG (`src/lib/arte.ts`), igual na tela e na imagem. Formato, símbolo e fita variam por olimpíada ou área; ouro, prata e bronze com relevo. Menção e participação viram flâmula sem disco.
- **Fidelidade:** os modelos em `src/lib/modelos.ts` foram redesenhados de forma simplificada a partir de fotos das medalhas reais (formato, fita e o que vai gravado), sem patrocinadores. Alguns evocam a marca da organizadora (anéis, órbita, canguru); a da OBMEP traz o símbolo oficial, vetorizado da logo. As fotos ficam só em `fontes/medalhas/`, fora do Git e do site. Sem foto (OBB, OBL, OBN, Ibero-americana de Matemática e as demais), vale o desenho genérico da área.
- **Resultado:** contagem de cursos por faixa no topo, com atalho para cada seção. A faixa sempre tem texto, além da cor.
- **Movimento:** a medalha desce e balança ao ser pendurada, e balança ao passar o cursor ou receber foco. Respeite `prefers-reduced-motion`.
- **Evite:** confete, degradê roxo, emoji como ícone, troféu genérico, arquivos de logotipo de olimpíadas e universidades.
- **Tom:** colega que já passou por isso. Direto, caloroso, sem gíria forçada.

**Celular primeiro:** projetar em 360 px. Com muitas medalhas, o cantinho cresce em linhas, sem rolagem lateral.

**Acessibilidade (WCAG AA):** a faixa sempre tem texto, nunca só cor. Tudo funciona por teclado, com foco visível, e cada medalha tem rótulo como "Ouro, OBMEP, 2025".

## 8. Técnica

- **Astro + TypeScript,** com ilhas em React para o quadro e o resultado. Tailwind para estilo.
- **Site 100% estático.** Sem backend, banco ou API em produção.
- **Hospedagem:** Cloudflare, plano gratuito, com deploy a partir da branch principal.
- **Medalhas salvas** em `localStorage`, com `try/catch` e botão "Apagar tudo". Se falhar, o site segue funcionando em memória.
- **Métricas:** Cloudflare Web Analytics, sem cookies. O número de uso é o de visitas a `/resultado`. Nenhuma medalha é enviada, e a URL registrada não pode conter o fragmento.
- **Resultado curto** (pedido do Cauã em 23/12/2026): até 8 cursos em destaque (inscrição aberta, maior faixa, prazo mais próximo, 2 por universidade quando há variedade; mínimo de 5) e o restante recolhido por universidade. Os filtros ficam na URL.
- **Contador público** (pedido do Cauã em 23/12/2026): o rodapé mostra quantos aparelhos já acessaram, via GoatCounter (`GOATCOUNTER_URL`), sem cookies. Cada navegador é contado uma vez, por uma marca no `localStorage`. Só o caminho fixo `/aparelho` é enviado.
- **Desempenho:** Lighthouse mobile de 95 ou mais em desempenho e acessibilidade. O JSON de uma universidade só carrega se for necessário.
- **Licença:** MIT para o código e CC BY 4.0 para os dados.
- **SEO:** título, descrição, sitemap e imagem de compartilhamento por página.

## 9. Testes obrigatórios

### Motor (Vitest)
Use dados fictícios de teste com estas regras, separados dos dados reais:

| # | Entrada | Esperado |
|---|---|---|
| 1 | Estratégia `melhor`: ouro nacional (200) e prata nacional (170) | 200 |
| 2 | Estratégia `soma`: ouro nacional (200) e bronze nacional (140) | 340 |
| 3 | Só honra ao mérito, com `exigeMedalha` | Não elegível, com motivo |
| 4 | Medalha de 2024, janela de 2025 a 2026 | Excluída, motivo "ano" |
| 5 | Edital de 2026 com janela de 2022 a 2025, ciclo 2027 | Janela usada: 2023 a 2026, com aviso |
| 6 | Olimpíada fora da lista do curso | Excluída, motivo "não aceita" |
| 7 | Cortes 170 e 200, aluno com 200 | Média (empate com o maior corte) |
| 8 | Cortes 170 e 200, aluno com 340 | Alta |
| 9 | Cortes 170 e 200, aluno com 140 | Baixa |
| 10 | Só histórico em posição | Pode concorrer, com a posição mostrada |
| 11 | Mínimo de 5 pontos, aluno com 3 | Não elegível, "faltam 2 pontos" |
| 12 | Corte de ano com outra tabela de pontos | Corte ignorado |
| 13 | Mesma medalha em dois cursos com tabelas diferentes | Pontos diferentes |
| 14 | Medalha do ensino fundamental, com `exigeEnsinoMedio` | Excluída, motivo "nível" |

### Interface (Playwright, em 360 px e em desktop)
- Adicionar 3 medalhas, ver o resultado, recarregar e manter as medalhas.
- Abrir link compartilhado sem apagar as medalhas salvas.
- Medalha não reconhecida aparece no quadro e em "não contaram".
- Aviso de edital antigo visível quando aplicável.
- Fluxo completo só com teclado.
- Nenhuma requisição de rede contém dados das medalhas.

## 10. Ordem de construção

1. **Motor e esquema:** tipos, validação, motor e os 14 testes passando. Sem interface.
2. **Dados:** preencher USP, UFC, Unicamp, UFABC e Unesp como `rascunho`, nessa ordem, a partir dos documentos oficiais. Entregar ao Cauã uma lista de conferência por universidade, com valor, página do edital e dúvidas.
3. **Quadro e resultado:** o fluxo principal, em celular e desktop.
4. **Lançamento:** publicar com as universidades já conferidas, mesmo que sejam duas. A tela diz quais estão incluídas e quais vêm a seguir.
5. **Compartilhamento e páginas de conteúdo.**
6. **Comunidade:** modelos de issue, guia de contribuição e README com capturas de tela.
7. **Mais universidades e cortes históricos.**

> Instrução posterior do Cauã (22/12/2026), que substitui o "pare ao fim de cada etapa": verificar cada etapa com testes; se passar, seguir; se falhar, corrigir; só repassar ao Cauã o que depender de ação humana.

**Prazos reais que pressionam o lançamento:** Unesp fecha em 03/01, Unicamp em 08/01 e USP em 15/01/2027. Se faltar tempo, corte as etapas 5 a 7, nunca a conferência dos dados.

### Pronto para lançar quando
- [ ] Todos os testes passam e o CI valida os dados.
- [ ] Pelo menos duas universidades conferidas pelo Cauã em fonte oficial.
- [ ] Cinco ex-olímpicos ou alunos testaram no próprio celular, e o resultado bateu com a leitura deles do edital.
- [ ] Todo curso exibido tem fonte, ano do edital e data de conferência.
- [ ] Nenhum item da seção "O que o projeto NÃO é" foi violado.

## 11. Instruções para o Claude Code
- Leia este documento inteiro antes de começar e siga a ordem da seção 10.
- Se um edital contradisser esta spec, o edital vence. Avise e atualize o documento.
- Em dúvida sobre regra de edital, pergunte. Não escolha a interpretação mais conveniente.
- Interface, dados e documentação em português do Brasil.
- Prefira a solução mais simples. Não adicione funcionalidade que não esteja aqui.
- Não publique, não compre domínio e não crie contas sem autorização do Cauã.
