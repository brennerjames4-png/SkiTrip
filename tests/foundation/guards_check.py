"""West areas Phase 0: one-line pipeline guards (additive; nothing changes for the existing areas).
Run: source/.venv/bin/python tests/foundation/guards_check.py
 - regionkit/places.links: a lift_access row with stop null or missing (or no lines) is logged, not a crash (was None.split / KeyError)
 - build_region's run-validation rows: the guarded expressions are present (a row without drop_m / length_m shows "—")"""
import sys, pathlib
W = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(W / 'source/pipeline'))
from regionkit import places
ok = 0
lifts = [{'n': 'Gondola Bansko', 'no': 1, 'p': [0, 0, 0, 0]}]
for row in ({'lift': 'Gondola Bansko', 'stop': None, 'lines': '1'}, {'lift': 'Gondola Bansko'}, {'stop': 'Bansko'}):
    log = []
    out = places.links({'lines': [], 'lift_access': [row]}, lifts, {}, log)
    assert isinstance(out, tuple), row
    assert log, f'logged: {row}'; ok += 1
src = (W / 'source/pipeline/build_region.py').read_text()
for s in ("L0, D0 = v.get('length_m'), v.get('drop_m')", "('no length_m', dl), ('no drop_m', dd)"):
    assert s in src, s; ok += 1
print(f'guard checks passed ({ok})')
