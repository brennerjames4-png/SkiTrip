"""Re-derive the level fit of every run in source/regions/<slug>/run_facts.json from the numbers already in the file (no
terrain re-run), after a change to the level bands in run_facts.py (fit_of, BANDS).

    source/.venv/bin/python source/pipeline/refit_run_facts.py [slug ...]     (default: every area with a run_facts.json)

Only `fit` and `method.bands` change; everything else is written back byte-for-byte in the same compact format."""
import sys, json, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from run_facts import fit_of, BANDS

REG = HERE.parent / 'regions'
slugs = sys.argv[1:] or sorted(p.parent.name for p in REG.glob('*/run_facts.json'))
for slug in slugs:
    p = REG / slug / 'run_facts.json'
    rf = json.loads(p.read_text())
    data = json.loads((REG / slug / 'data.json').read_text())
    assert len(data['runs']) == len(rf['facts']), f'{slug}: run_facts.json does not match data.json'
    changed = 0
    for r, f in zip(data['runs'], rf['facts']):
        new = list(fit_of(r['k'], f['max'], f['pitch50'], f['src']))
        if new[0] != f['fit'][0]: changed += 1
        f['fit'] = new
    rf['method']['bands'] = BANDS
    p.write_text(json.dumps(rf, ensure_ascii=False, separators=(',', ':')))
    print(f'{slug}: {len(rf["facts"])} runs, level changed on {changed}')
