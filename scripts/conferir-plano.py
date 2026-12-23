# Só uma pessoa roda, depois de conferir no edital (docs/conferencia/plano.md). Uso: python3 -I scripts/conferir-plano.py NOME slug...  (marca documentos e taxa como conferidos)
import json, sys
from datetime import date
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent / 'data/universidades'
nome, slugs = sys.argv[1], sys.argv[2:]
for s in slugs:
    p = RAIZ / s / 'processo-2027.json'
    d = json.loads(p.read_text())
    f = d['fontePlano']
    f.update(conferidoEm=date.today().isoformat(), conferidoPor=nome)
    txt = p.read_text()
    ini = txt.index('"fontePlano": ') + len('"fontePlano": ')
    _, fim = json.JSONDecoder().raw_decode(txt, ini)
    p.write_text(txt[:ini] + json.dumps(f, ensure_ascii=False) + txt[fim:])
    print(s, 'conferido')
