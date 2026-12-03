"""Cross-check the in-repo research (the build source) against the outside research pack in research/pack-s6/ (Session 6,
checked 3 Dec 2026). Reads only; prints tables and writes checks/crosscheck_pack_s6.json. Nothing from the pack is run.

    python3 -I source/regions/sella-ronda/checks/crosscheck_pack_s6.py

Compares: lift station altitudes (more than 15 m apart), lift closing times, run colours, hut coordinates (more than 100 m
apart) and the 17 Session 6 corrections (S6_corrections.json) against the same records here."""
import json, math, re, unicodedata, pathlib
HERE = pathlib.Path(__file__).resolve().parent.parent
RS, PK = HERE / 'research', HERE / 'research/pack-s6'
J = lambda p: json.loads(p.read_text())
KX = 111320 * math.cos(math.radians(46.52)); KY = 111190


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\b(rifugio|ristorante|baita|utia|hutte|hut|rif|restaurant|bar|malga|chalet|alm|the|la|al|da|de|di)\b', ' ', s)
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def valley(v): return {'Arabba-Marmolada': 'Arabba–Marmolada'}.get(v, v)


def first_close(o):
    c = o.get('closes')
    if isinstance(c, str): return c
    return next((r.get('time') for r in (c or []) if r and r.get('time')), None)


out = {}
# ---------- lifts
L = J(RS / 'lifts_official.json')['lifts']; PL = J(PK / 'research/lifts_official.json')['lifts']
def find_lift(p):
    c = [o for o in L if o['valley'] == valley(p['sub_area']) and str(o.get('no')) == str(p.get('no'))]
    if len(c) > 1: c = [o for o in c if norm(o['name']) == norm(p['name'])] or c[:1]
    if not c: c = [o for o in L if norm(o['name']) == norm(p['name'])]
    return c[0] if c else None
alt, close, unmatched = [], [], []
for p in PL:
    o = find_lift(p)
    if not o: unmatched.append(f"{p['sub_area']} {p.get('no')} {p['name']}"); continue
    for f in ('base_m', 'top_m'):
        if p.get(f) is not None and o.get(f) is not None and abs(p[f] - o[f]) > 15:
            alt.append(dict(lift=f"{o['key']} {o['name']}", field=f, here=o[f], here_src=o.get('altitude_source'), pack=p[f],
                            pack_src=p.get('base_top_source') or p.get('elevation_source') or (p.get('sources') or [None])[0]))
    a, b = first_close(o), p.get('closes')
    if a and b and a != b or (bool(a) != bool(b)):
        close.append(dict(lift=f"{o['key']} {o['name']}", here=a, pack=b, pack_src=(p.get('sources') or [None])[0], pack_note=p.get('confirm_note') or '; '.join(p.get('flags') or [])))
out['lift_altitudes'] = alt; out['lift_closing'] = close; out['lifts_unmatched'] = unmatched
# ---------- runs
R = J(RS / 'runs_official.json')['runs']; PR = J(PK / 'research/runs_official.json')['runs']
def find_run(p):
    v = valley(p['sub_area'])
    c = [o for o in R if o['valley'] == v and p.get('no') and str(o.get('no')) == str(p['no']) and norm(o['name']) == norm(p['name'])]
    if not c: c = [o for o in R if o['valley'] == v and norm(o['name']) == norm(p['name'])]
    if not c and p.get('no'): c = [o for o in R if o['valley'] == v and str(o.get('no')) == str(p['no'])]
    return c
col, runs_un = [], []
for p in PR:
    c = find_run(p)
    if not c: runs_un.append(f"{p['sub_area']} {p.get('no') or ''} {p['name']}".replace('  ', ' ')); continue
    if p.get('colour') and all((o.get('colour') or '') != p['colour'] for o in c):
        col.append(dict(run=f"{c[0]['key']} {c[0]['name']}", here=c[0].get('colour'), here_src=c[0].get('colour_source'), pack=p['colour'],
                        pack_src=(p.get('sources') or [None])[0]))
out['run_colours'] = col; out['runs_unmatched'] = runs_un
# ---------- huts
H = J(RS / 'huts.json')['huts']; PH = J(PK / 'research/huts.json')['huts']
def find_hut(p):
    k = norm(p['name'])
    c = [h for h in H if norm(h['name']) == k or k in [norm(a) for a in h.get('aliases') or []]]
    if not c: c = [h for h in H if len(k) > 4 and len(norm(h['name'])) > 4 and (k in norm(h['name']) or norm(h['name']) in k)]
    if len(c) > 1: c = sorted(c, key=lambda h: math.hypot((p['lat'] - h['lat']) * KY, (p['lon'] - h['lon']) * KX) if p.get('lat') and h.get('lat') else 9e9)
    return c[0] if c else None
hut, huts_un = [], []
for p in PH:
    h = find_hut(p)
    if not h: huts_un.append(p['name']); continue
    if p.get('lat') and h.get('lat'):
        d = math.hypot((p['lat'] - h['lat']) * KY, (p['lon'] - h['lon']) * KX)
        if d > 100: hut.append(dict(hut=h['name'], pack_name=p['name'], metres=round(d), here=[h['lat'], h['lon']], here_src=h.get('coord_source'),
                                    pack=[p['lat'], p['lon']], pack_src=p.get('coords_source')))
out['hut_coords'] = hut; out['huts_unmatched'] = huts_un
# ---------- S6 corrections
C = J(PK / 'S6_corrections.json')['corrections']
here_files = {'research/huts.json': ('huts', H), 'research/spots.json': ('spots', J(RS / 'spots.json')['spots']),
              'research/transport.json': ('lines', J(RS / 'transport.json')['lines'])}
corr = []
for c in C:
    loc = c['locate']; f = c['file']
    m = (loc.get('match') or {})
    if f in here_files and loc.get('list') == here_files[f][0]:
        key, val = next(iter(m.items()))
        rows = here_files[f][1]
        hit = [r for r in rows if norm(r.get(key)) == norm(val) or (len(norm(r.get(key))) > 4 and (norm(val) in norm(r.get(key)) or norm(r.get(key)) in norm(val)))] if key == 'name' else [r for r in rows if r.get(key) == val]
        corr.append(dict(file=f, record=val, in_repo=bool(hit), here_name=hit[0].get('name') if hit else None, set=c.get('set'), append=c.get('append_text')))
    else:
        corr.append(dict(file=f, record=m or loc.get('path'), in_repo=False, set=c.get('set'), append=c.get('append_text') or c.get('append_text_self')))
out['s6_corrections'] = corr
(HERE / 'checks/crosscheck_pack_s6.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(f"lifts: {len(alt)} altitude differences > 15 m, {len(close)} closing-time differences, {len(unmatched)} pack lifts not matched: {unmatched}")
for a in alt: print('  ALT', a['lift'], a['field'], 'here', a['here'], 'pack', a['pack'])
for a in close: print('  CLOSE', a['lift'], 'here', a['here'], 'pack', a['pack'], '|', a['pack_note'][:80])
print(f"runs: {len(col)} colour differences, {len(runs_un)} pack runs not matched")
for a in col: print('  COL', a['run'], 'here', a['here'], 'pack', a['pack'])
print(f"huts: {len(hut)} coordinate differences > 100 m, {len(huts_un)} pack huts not matched")
for a in hut: print('  HUT', a['hut'], a['metres'], 'm')
print('S6 corrections:')
for c in corr: print('  ', c['file'], c['record'], 'in repo' if c['in_repo'] else 'NOT in repo', c.get('here_name') or '')
