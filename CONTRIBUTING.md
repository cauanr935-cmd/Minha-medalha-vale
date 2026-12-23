# Como contribuir

Toda contribuição de dado precisa de **fonte oficial** (edital, manual ou resolução da universidade). Site de cursinho ou notícia serve de pista, nunca de fonte.

## Regras que não mudam
- Não invente, não estime e não complete dado. O que o documento não diz fica `null` ou fora do arquivo.
- Nunca converta posição (colocação) em pontos.
- Nunca coloque nomes, inscrições ou documentos de candidatos no repositório.
- Processo novo entra como `"status": "rascunho"`. Só vira `publicado` depois que o dono do projeto conferir.
- Se o site da universidade bloquear acesso automático, baixe o PDF pelo navegador e deixe em `fontes/` (fora do Git).

## Corrigir um dado
Abra uma issue "Corrigir um dado" ou mande um pull request mudando o arquivo em `data/`.

## Adicionar uma universidade: exemplo completo
Exemplo **fictício** de uma universidade `exemplo`, ingresso 2027.

### 1. `data/universidades/exemplo/universidade.json`
<!-- esquema: Universidade -->
```json
{ "id": "exemplo", "sigla": "UEX", "nome": "Universidade de Exemplo", "site": "https://exemplo.invalid/" }
```

### 2. Olimpíadas
Confira se cada olimpíada do edital já está em `data/olimpiadas.json`. Se faltar, acrescente:
<!-- esquema: Olimpiada -->
```json
{ "id": "olimpiada-exemplo", "sigla": "OEX", "nome": "Olimpíada de Exemplo", "apelidos": ["exemplo"], "area": "matematica", "abrangencia": "regional" }
```

### 3. `data/universidades/exemplo/processo-2027.json`
<!-- esquema: Processo -->
```json
{
  "universidadeId": "exemplo",
  "ingresso": 2027,
  "estrategia": "soma",
  "anosAceitos": { "de": 2025, "ate": 2026 },
  "exigeEnsinoMedio": true,
  "exigeMedalha": true,
  "maxCursos": 2,
  "inscricao": { "abre": "2027-01-04T08:00-03:00", "fecha": "2027-01-15T23:59-03:00", "url": "https://exemplo.invalid/inscricao" },
  "tabelas": { "nacional": { "ouro": 200, "prata": 170, "bronze": 140 } },
  "desempate": ["Maior idade"],
  "cursos": [
    {
      "id": "computacao-noturno",
      "nome": "Ciência da Computação",
      "campus": "Centro",
      "cidade": "Exemplópolis",
      "turno": "Noturno",
      "area": "computacao",
      "vagas": 4,
      "aceitas": [{ "olimpiadaId": "obmep", "tabela": "nacional" }]
    }
  ],
  "fontes": [{ "url": "https://exemplo.invalid/edital.pdf", "pagina": "Anexo I, p. 8", "oficial": true }],
  "status": "rascunho"
}
```

Campos que costumam gerar dúvida:
- `estrategia`: `melhor` (só a maior pontuação), `soma` ou `uma_por_opcao` (uma olimpíada por curso escolhido).
- `anosAceitos`: `null` se o edital não limitar o ano.
- `pontuacaoMinima` (no curso): só se o edital exigir.
- `mencao` e `participacao`: só entram na tabela se pontuarem.

### 4. `data/universidades/exemplo/cortes.json` (opcional)
Apenas números publicados. `tipo` é `pontos` ou `posicao`.
<!-- esquema: Corte -->
```json
{ "cursoId": "computacao-noturno", "ingresso": 2027, "chamada": 1, "tipo": "pontos", "valor": 340, "fonte": { "url": "https://exemplo.invalid/resultado.pdf", "oficial": true } }
```
(no arquivo, os cortes ficam dentro de uma lista `[ ... ]`).

### 5. Conferir
```bash
npm install
npm run validar          # diz o arquivo e o campo com problema
npm run dev:rascunhos    # veja a universidade no site
npm run verificar        # roda tudo, como no CI
```

## Código
Interface, dados e documentação em português do Brasil. A especificação está em `docs/especificacao.md`; nada além dela entra sem conversa antes.
