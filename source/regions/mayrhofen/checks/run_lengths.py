"""Official vs measured length of every matched run (Verifier D2). Run after build.py (it writes checks/run_model.json).

    python3 source/regions/mayrhofen/checks/run_lengths.py [--write] [--flag]
    --flag marks every run over 5% off `confirm` with the word "length" (the card then drops the official figure and says "about <measured>"),
    except KEEP_OFFICIAL; rebuild afterwards. Idempotent.
   (usage of --write below)   (--write puts the table of runs over 5% off into NOTES.md between the run_lengths markers)

Measured = the app's own model length (longest path through the joined pieces, duplicates never summed; report.run_model). Official = the
mayrhofen.at lift and piste list, rounded to 100 m. The causes are written by hand in CAUSE (judged from the OSM ways of each run, 7 Dec 2026)."""
import json, pathlib, sys, re, unicodedata
H = pathlib.Path(__file__).resolve().parent.parent
norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', str(s)).encode('ascii', 'ignore').decode().lower()).strip()
KEEP_OFFICIAL = {'penken-horberg:28': 'Familienabfahrt: the main chain of ten OSM ref-28 ways is 2054 m (+3% on 2000 m official); the model adds three side spurs (31776902 205 m, 390227676 135 m, 97609414 49 m), so the official figure is kept on the card'}
CAUSE = {
    'penken-horberg:10': 'OSM draws the upper part with unnamed pieces that no name or number ties to the run',
    'penken-horberg:25': 'only the five named ref-25 ways are drawn (1.6 km); the rest of the tour has no OSM way with that name',
    'penken-horberg:25b': 'OSM has two ways named Gschoessalm (0.98 km); the rest of the run is not mapped under that name',
    'penken-horberg:33': 'OSM has about 1.7 km red + 0.6 km black on ref 33, the list gives 700 m + 700 m; model merges both rows (same name and number)',
    'penken-horberg:33b': 'see row 33: same name and number, the model cannot tell the two apart',
    'penken-horberg:34': 'operator page says "2 km" (400 m steep part), the list 1200 m, the drawn run 1.1 km: not settled',
}
mod = {(str(m['no']), norm(m['name'])): m for m in json.loads((H / 'checks/run_model.json').read_text())}
ro = json.loads((H / 'research/runs_official.json').read_text())['runs']
rows, ok, missing = [], 0, []
for o in ro:
    if (o.get('status') or 'current') != 'current' or not o.get('length_m'): continue
    m = mod.get((str(o.get('no')), norm(o['name'])))
    if not m: missing.append(o['name']); continue
    d = (m['len'] - o['length_m']) / o['length_m'] * 100
    if abs(d) <= 5: ok += 1; continue
    rows.append((abs(d), o['key'], o['name'], o['sub_area'], o['length_m'], m['len'], d, o))
rows.sort(reverse=True)
out = [f'{ok} matched runs are within 5% of the official length; {len(rows)} are not ({len(missing)} official runs have no drawn run: ' + ', '.join(missing) + ').', '',
       '| Run | Official m | Measured m | Difference | Cause |', '|---|---|---|---|---|']
for _, k, n, a, off, me, d, _o in rows:
    out.append(f"| {n} ({k.split(':')[1]}, {a}) | {off} | {me} | {d:+.0f}% | {CAUSE.get(k, 'OSM piece coverage: the run is drawn from fewer or shorter ways than the official line (unnamed or differently named pieces are not tied to it)')} |")
if '--flag' in sys.argv:
    doc = json.loads((H / 'research/runs_official.json').read_text()); by = {o['key']: o for o in doc['runs']}; n = 0
    for _, k, nm, a, off, me, d, _o in rows:
        if k in KEEP_OFFICIAL: continue
        o = by[k]
        if 'Drawn length differs' in (o.get('confirm_note') or ''): continue
        o['confirm'] = True; n += 1
        o['confirm_note'] = ((o.get('confirm_note') or '') + f' Drawn length differs from the official length: official {off} m, measured {me} m ({d:+.0f}%): the card shows the measured length, "about".').strip()
    (H / 'research/runs_official.json').write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n'); print('flagged', n)
for k, why in KEEP_OFFICIAL.items(): out.append(f'\nKept official: {why}.')
txt = '\n'.join(out)
print(txt)
if '--write' in sys.argv:
    f = H / 'NOTES.md'; t = f.read_text(); a, b = '<!-- run_lengths:start -->', '<!-- run_lengths:end -->'
    blk = f'{a}\n{txt}\n{b}'
    t = re.sub(re.escape(a) + '.*?' + re.escape(b), lambda _: blk, t, flags=re.S) if a in t else t.replace('<!-- build_region:start -->', blk + '\n\n<!-- build_region:start -->', 1)
    f.write_text(t)
