# Como conferir uma universidade

1. Abra o arquivo da universidade nesta pasta e o documento oficial listado em "Fontes".
2. Resolva as dúvidas do topo. Depois confira regras, tabelas e cursos (por amostragem, no mínimo 1 em cada 5, e todos os cursos que você conhece).
3. Corrija o que estiver errado em `data/universidades/<slug>/`.
4. No `processo-AAAA.json`, preencha em **cada fonte** `"conferidoEm": "AAAA-MM-DD"` e `"conferidoPor": "seu-usuario"`, remova ou substitua fontes com `"oficial": false` e mude `status` para `"publicado"`.
5. Para os cortes aparecerem, preencha o mesmo em cada `fonte` de `cortes.json`.
6. Rode `npm run validar`. Ele recusa publicação sem conferência.

Ordem sugerida pelos prazos: **Unesp (03/01)**, **Unicamp (08/01)**, **USP (15/01)**. Depois: **UFCG (11/01)** e **UFMS (13/02)**. UFC, UFABC, IMPA Tech (fechou em 23/12) e FGV (18/12) já estão com inscrições encerradas.
