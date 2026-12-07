"""Official vs measured length of every matched run (Verifier D2). Run after build.py (it writes checks/run_model.json).

    python3 source/regions/gudauri/checks/run_lengths.py [--write]
    --write puts the table into NOTES.md between the run_lengths markers.

Measured = the app's own model length (longest path through the joined pieces, duplicates never summed; report.run_model). Official = the operator
catalogue (mta.ski, research/runs_official.json), whole metres. The operator publishes lengths only, no drop, so the drop cannot be compared.
Causes are written by hand (judged from the OSM ways of each run, 7 Dec 2026). Runs are told apart by name (the operator numbers none)."""
import json, pathlib, sys, re, unicodedata
H = pathlib.Path(__file__).resolve().parent.parent
norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', str(s)).encode('ascii', 'ignore').decode().lower()).strip()
CAUSE = {
    'gudauri:sportuli-1': 'OSM names only one way (1912 m) of the run; Sportuli 2 has the same shortfall',
    'gudauri:kikilo-1': 'two OSM ways named Kikilo 1 (1149 m + 609 m); the catalogue line is longer, the rest is not tied to the name',
    'gudauri:kudebi-1': 'several OSM ways named Kudebi 1 (parallel and chained: pieces sum to 2504 m, longest path 1947 m) against 1366 m in the catalogue: not reconcilable',
    'gudauri:sadzele-3': 'the OSM ways named Sadzele 3 chain to 2.6 km against 1500 m in the catalogue (catalogue and operator map also disagree on this run\'s colour); the Sadzele lift is idle',
    'gudauri:kudebi-2': 'OSM ways named Kudebi 2: 643 m + 470 m; the rest of the catalogue line is not tied to the name',
}
mod = {norm(m['name']): m for m in json.loads((H / 'checks/run_model.json').read_text())}
ro = json.loads((H / 'research/runs_official.json').read_text())['runs']
rows, ok, miss = [], [], []
for o in ro:
    if (o.get('status') or 'current') != 'current' or not o.get('length_m'): continue
    m = mod.get(norm(o['name']))
    if not m: miss.append(o['name']); continue
    d = (m['len'] - o['length_m']) / o['length_m'] * 100
    (ok if abs(d) <= 5 else rows).append((o['key'], o['name'], o['length_m'], m['len'], d))
out = [f'{len(ok) + len(rows)} matched runs with an official length compared; {len(ok)} within 5% ({", ".join(f"{n} {d:+.0f}%" for _, n, _, _, d in ok)}); {len(rows)} are not.', '',
       '| Run | Official m | Measured m | Difference | Cause |', '|---|---|---|---|---|']
for k, n, off, me, d in sorted(rows, key=lambda r: -abs(r[4])):
    out.append(f"| {n} | {off} | {me} | {d:+.0f}% | {CAUSE.get(k, 'OSM names only part of the run (pieces not tied to it by name)')} |")
txt = '\n'.join(out); print(txt)
if '--write' in sys.argv:
    f = H / 'NOTES.md'; t = f.read_text(); a, b = '<!-- run_lengths:start -->', '<!-- run_lengths:end -->'
    blk = f'{a}\n{txt}\n{b}'
    if a in t: t = t[:t.index(a)] + blk + t[t.index(b) + len(b):]
    else: t = t.replace('## Gaps', f'## Run lengths: official vs measured (round 2)\n{blk}\n\n## Gaps', 1)
    f.write_text(t)
