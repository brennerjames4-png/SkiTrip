"""Count the research records still marked confirm (Builder check; confirm / confirm_note are never changed here).
    python3 source/regions/portes-du-soleil/checks/confirm_counts.py (copied from SkiWelt)
For each research file: records with confirm set, and what their confirm_note says is missing or unsure (by keyword)."""
import json, pathlib, collections, re
RS = pathlib.Path(__file__).resolve().parent.parent / 'research'
KEYS = [('base/top altitude', r'base_m/top_m not'), ('ride time', r'ride_min not'), ('opening hours', r'no opening hours|hours'),
        ('coordinates', r'no (start )?coordinates'), ('vertical drop', r'drop not published|drop_m not|drop \d+ m on'),
        ('length', r'length not'),
        ('elevation', r'ele_m'), ('nearest lift/run', r'near'), ('phone', r'phone'), ('kind/name inferred', r'inferred|kind'),
        ('position', r'position|lat|lon')]
out = []
for f, key in (('lifts_official.json', 'lifts'), ('runs_official.json', 'runs'), ('huts.json', 'huts'), ('spots.json', 'spots')):
    rows = json.loads((RS / f).read_text())[key]
    c = [r for r in rows if r.get('confirm')]
    k = collections.Counter()
    for r in c:
        note = str(r.get('confirm_note') or r.get('confirm') or '').lower()
        hit = [n for n, rx in KEYS if re.search(rx, note)]
        for n in hit or ['other']: k[n] += 1
    out.append(f"{f}: {len(c)} of {len(rows)} marked confirm. confirm_note mentions: " + ', '.join(f'{n} {v}' for n, v in k.most_common()))
A = json.loads((RS / 'area_info.json').read_text())
def walk(o, p=''):
    if isinstance(o, dict):
        if o.get('confirm') not in (None, False): yield p or '(top)'
        for kk, v in o.items(): yield from walk(v, f'{p}.{kk}' if p else kk)
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from walk(v, f'{p}[{i}]')
a = list(walk(A)); out.append(f"area_info.json: {len(a)} entries marked confirm: " + ', '.join(a))
print('\n'.join(out))
