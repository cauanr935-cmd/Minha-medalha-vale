# Proposta: relatos de aprovados (NÃO implementada)

Objetivo: ter mais notas de corte reais (pontos, curso, ano) sem guardar dado pessoal, sabendo que muitos alunos são menores.

## Recomendação
Não receber comprovante. Aceitar como prova apenas **lista oficial de convocados** publicada pela universidade.

1. O aluno (ou qualquer pessoa) informa só: universidade, curso, ano, chamada e o link da lista oficial. Sem nome, inscrição, e-mail, print ou certificado.
2. Uma pessoa mantenedora abre a lista, lê **só o corte** e registra em `cortes.json`, como hoje. Nenhum nome é copiado.
3. Se a lista não traz pontos, o relato não vira corte. Posição nunca vira ponto.

Canal: issue no GitHub (quem tem conta) ou formulário sem identificação apontado por `CONTATO_URL`. O formulário não pode pedir e-mail nem aceitar arquivo.

## Alternativa descartada: relato com comprovação pessoal
Receber print do resultado daria cortes onde não há lista pública, mas exigiria:
- coletar dado pessoal de menor, com consentimento do responsável (LGPD, art. 14);
- guardar arquivo, controlar quem vê, apagar depois e responder pedidos de exclusão;
- um servidor, o que quebra o "sem cadastro, nada sai do aparelho" e a proibição do projeto de coletar dado pessoal.

E um print é fácil de adulterar. O custo e o risco são maiores que o ganho.

## Riscos que continuam na recomendação
- Link para lista com nomes de candidatos: não copiar a lista para o repositório nem colar nomes na issue (avisar isso no modelo).
- Corte informado errado: só entra depois de conferido por uma pessoa, com `conferidoPor`.

## Antes de fazer
Decidir se o formulário sem identificação vale a pena ou se a issue basta. Se houver formulário de terceiros, ler a política de privacidade dele.
