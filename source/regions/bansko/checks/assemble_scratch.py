"""Assemble the page with every area's data inlined (source/pipeline/assemble.py) but write it to $OUT_HTML instead of source/app/index.html,
so source/app/index.html stays untouched. checks/islands.py needs this page: the committed source/app/index.html does not contain Bansko's data
(a hidden area is only inlined by assemble.py), which is why a plain run loads another region (52 lifts, 'no hub').

    OUT_HTML=/tmp/bansko_index.html python source/regions/bansko/checks/assemble_scratch.py
    PAGE_HTML=/tmp/bansko_index.html python source/regions/bansko/checks/islands.py > source/regions/bansko/checks/islands.txt
(assemble.py also rewrites source/regions/catalogue-like generated files; do not commit them.)"""
import os, pathlib
src = pathlib.Path(__file__).resolve().parents[3] / 'pipeline' / 'assemble.py'
code = src.read_text().replace("(R / 'app/index.html').write_text(s)", f"pathlib.Path({os.environ['OUT_HTML']!r}).write_text(s)")
exec(compile(code, str(src), 'exec'), {'__file__': str(src), '__name__': '__main__'})
