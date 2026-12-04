"""Count the research records still marked confirm (Builder check; confirm / confirm_note are never changed here).
    python3 source/regions/skicircus-saalbach/checks/confirm_counts.py
For each research file: records with confirm set, and what their confirm_note says is missing or unsure (by keyword)."""
import json, pathlib, collections, re
RS = pathlib.Path(__file__).resolve().parent.parent / 'research'
KEYS = [('sub-area inferred', r'sub_area'), ('run name, length, drop not published', r'name, length, drop'),
        ('ski route: only the code published', r'only the code'), ('base/top altitude', r'altitude|base_m|top_m'),
        ('ride time', r'ride'), ('opening hours', r'hour|clos|opens|start'), ('coordinates', r'coordinat'), ('phone', r'phone'),
        ('elevation', r'ele_m|elevation'), ('length', r'length'), ('exists / official page', r'no official page|no .*page|archived'),
        ('dates inferred', r'dates|inferred from the combined')]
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
