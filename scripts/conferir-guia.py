# Só uma pessoa roda, depois de conferir nos sites (docs/conferencia/guia.md). Uso: python3 -I scripts/conferir-guia.py SeuNome obmep obi ...
import json, sys
from datetime import date
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent / 'data/guia'
nome, ids = sys.argv[1], sys.argv[2:]
for i in ids:
    p = RAIZ / f'{i}.json'
    d = json.loads(p.read_text())
    d.update(conferidoEm=date.today().isoformat(), conferidoPor=nome)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    print(i, 'conferido')
