"""Area Builder edits to SkiWelt's research files, so build_region.py can read them. Re-runnable (each edit checks whether
it is already done); every edit is listed in the file's builder_edits, and changed records keep the old value beside the new.
The confirm / confirm_note fields are never touched.

    python3 source/regions/skiwelt/prep_research.py

Edits (3 Dec 2026):
  lifts_official.json  osm_id for two lifts the pipeline cannot match by number or name:
                         26 10er Gondelbahn Hexenwasser = OSM way 19049362 (OSM ref 40, name 'Hexenwasserbahn'; the feed's
                            start point is 68 m from the OSM bottom station and the lengths agree, 1900 m vs 1.8 km)
                         33 Tellerschlepplift Salvista = OSM way 1238600132 ('Tellerlift Salvista', Itter; the only
                            Salvista drag lift in OSM. The feed's start point lies 1.8 km away, so flagged in NOTES.md)
                       out of scope: 39 Pfaringlift, 73 Hochfeldlift-Schwoich and 74 Babylift Schwoich move from 'lifts'
                       to 'lifts_out_of_scope' (records unchanged). The pack marks all three part_of_connected_area: false;
                       Schwoich and the Pfaringlift's site (47.5007 N, 12.0336 E, west of Itter) are not among the nine
                       SkiWelt access villages the pack lists (Brixen, Ellmau, Going, Hopfgarten, Itter, Scheffau, Söll,
                       Westendorf, Kirchberg/Ki-West). See NOTES.md, Scope.
  runs_official.json   validation_runs: sub_area added (Kandleralm 11 Brixen im Thale, Windau 111 and Ki-West 120 Westendorf)
                       so the build report can find them; the official rows give those numbers in those sub-areas. Their
                       number moves to no_official (11 and 120 are shared, and the report would take the first row of that
                       number), so the report finds them by name.
                       out of scope: the three Schwoich rows (73 Hochfeld I and II, 74 Übungspiste) move to
                       'runs_out_of_scope', as their lifts do.
                       osm_ids (with osm_ids_source) on official rows, decided from the OSM data (cached Overpass reply of
                       the build, after scope.py). SkiWelt numbers runs after their lift, and 26 numbers are shared by 2-4
                       official rows (11 Kandleralm downhill and Umfahrung Marast; 60 Hochlechen, Brandstadl, Brandstadl S
                       and Brandstadl Skiroute …). build_region.py keeps one row per number, so every OSM way with that ref
                       would take the last row's name. Here each OSM line way whose ref (or the run number at the start of
                       its name, as build.py reads it) is shared goes to one row of that number, by
                         0. a hand decision (OVERRIDE below), else
                         1. name: the OSM name against the official one, "downhill"/"descent" read as "Abfahrt", the run
                            number and spaces ignored, also with the words in any order: the only row with the same name
                            (several: the only one of those with the OSM colour), or difflib ratio >= 0.8, at least 0.05
                            ahead of the next row and the same colour (any colour at >= 0.9), or ratio >= 0.6 shared by
                            rows of which only one has the OSM colour, else
                         2. colour: when the OSM name says nothing (ratio < 0.5), the only row of that number with the OSM
                            colour whose length fits (OSM length <= 2.5 x official + 300 m), else
                         3. none: the way keeps its OSM name and colour and loses its ref in build.py, so no row's name is
                            guessed onto it.
                       Unnumbered official rows and rows still unmatched get the OSM ways (without a shared ref) whose
                       name matches (ratio >= 0.85 with the same colour, or >= 0.95), plus two German/English name aliases
                       (NAME_ALIAS). Every decision is listed in checks/run_assign.txt.
                       80a Harmstätt: drop_m_map 123 m measured on the map (checks/harmstaett.py); the feed's 700 m stays in drop_m.
  huts.json            village: the three short names (Scheffau, Hopfgarten, Going) written as the long town names the
                       spots and town labels use (village_research keeps the old value).
                       Koasa Hütt`n: lat/lon from OSM node 5422640339 (position_source); the pack has no coordinates for
                       it. Das Brixx and Westalp are not in OSM by name and stay off the map.
"""
import json, pathlib, re, sys, difflib, unicodedata, collections
HERE = pathlib.Path(__file__).resolve().parent
RS = HERE / 'research'
DATE = "3 Dec 2026"
DEBUG = "-v" in sys.argv


def load(f): return json.loads((RS / f).read_text())


def save(f, d): (RS / f).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')


def note(d, text):
    be = d.setdefault('builder_edits', [])
    if text not in be: be.append(text)


def assign_runs(R):
    """osm_ids on official rows (see the docstring). Re-runnable: clears its own earlier osm_ids first."""
    sys.path.insert(0, str(HERE.parent.parent / 'pipeline')); sys.path.insert(0, str(HERE))
    from regionkit.fetch import overpass, OSM
    from regionkit.geo import Frame, plen
    import importlib.util
    spec = importlib.util.spec_from_file_location('swbuild', HERE / 'build.py'); swb = importlib.util.module_from_spec(spec); spec.loader.exec_module(swb)
    reg = json.loads((HERE / 'region.json').read_text()); cfg = json.loads((HERE / 'build.json').read_text()); bb = reg['bbox']
    q = (f'[out:json][timeout:240][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];'
         '(way["piste:type"];relation["piste:type"];way["aerialway"];node["natural"="peak"]["name"];'
         f'way["highway"~"^({"|".join(cfg.get("roadClasses", ["trunk", "primary", "secondary", "tertiary"]))})$"];);(._;>;);out body qt;')
    osm = OSM(overpass(q, 'skiwelt-ski')[0]); fr = Frame(reg, cfg['step'])
    gone = {r['osm'] for r in json.loads((HERE / 'patches.json').read_text()).get('removeRuns', [])}
    rows = R['runs']
    for r in rows:
        if str(r.get('osm_ids_source', '')).startswith('Area Builder'): r.pop('osm_ids', None); r.pop('osm_ids_source', None)
    def key(s):
        s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
        for a, b in (('downhill', 'abfahrt'), ('descent', 'abfahrt'), ('abfahrten', 'abfahrt'), ('talabfahrt', 'abfahrt'), ('bypass', 'umfahrung')):
            s = s.replace(a, b)
        s = re.sub(r'^\s*(skiroute|skiweg)?\s*\d{1,3}[a-z]?\b', '', s)          # the run number at the start
        return re.sub(r'[^a-z]+', '', s)
    def toks(s):
        return ''.join(sorted(re.sub(r'[^a-z ]+', ' ', key_spaced(s)).split()))
    def key_spaced(s):
        s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
        for a, b in (('downhill', 'abfahrt'), ('descent', 'abfahrt'), ('abfahrten', 'abfahrt'), ('talabfahrt', 'abfahrt'), ('bypass', 'umfahrung')):
            s = s.replace(a, b)
        return re.sub(r'^\s*(skiroute|skiweg)?\s*\d{1,3}[a-z]?\b', '', s)
    def sim(a, b):
        """name likeness: the compact key, or the words in any order ('Abfahrt Hochlechen' = 'Hochlechen downhill')"""
        if not key(a) or not key(b): return 0
        return max(difflib.SequenceMatcher(None, key(a), key(b)).ratio(), difflib.SequenceMatcher(None, toks(a), toks(b)).ratio())
    KCOL = {'novice': 'blue', 'easy': 'blue', 'intermediate': 'red', 'advanced': 'black', 'expert': 'black', 'freeride': 'ski route'}
    byno = collections.defaultdict(list)
    for r in rows:
        if r.get('no') not in (None, ''): byno[str(r['no']).lower()].append(r)
    shared = {k for k, v in byno.items() if len(v) > 1}
    got = collections.defaultdict(list); lines = []
    ways = []
    for w in sorted(osm.ways.values(), key=lambda w: w['id']):
        t = w['tags']
        if t.get('piste:type') not in ('downhill', 'snow_park') or t.get('area') == 'yes' or w['id'] in gone: continue
        c = osm.coords(w)
        if len(c) < 2 or not any(fr.inside(*p, 30) for p in c): continue
        ref = (swb.ref_from_name(t) or str(t.get('piste:ref') or t.get('ref') or '')).strip().lower()
        col = 'ski route' if t.get('piste:grooming') == 'backcountry' else KCOL.get(t.get('piste:difficulty'), 'blue')
        ways.append((w['id'], t.get('name') or '', ref, col, round(plen([fr.xy(*p) for p in c]))))
    def by_name(rid):
        return lambda r: (str(r.get('no')).lower(), r['name']) == rid
    for wid, nm, ref, col, L in ways:
        if ref not in shared: continue
        cand = byno[ref]; pick, why = None, None
        if wid in OVERRIDE:
            o = OVERRIDE[wid]
            pick = next((r for r in cand if (str(r.get('no')).lower(), r['name']) == o[:2]), None) if o else None
            why = 'Builder override: ' + OVERRIDE_WHY[wid]
        else:
            exact = [r for r in cand if key(nm) and key(r['name']) == key(nm)]
            if len(exact) == 1: pick, why = exact[0], 'name (same)'
            elif len(exact) > 1:
                cc = [r for r in exact if r.get('colour') == col]
                if len(cc) == 1: pick, why = cc[0], f'name (same on {len(exact)} rows), then colour {col}'
            else:
                sc = sorted(((sim(nm, r['name']), i) for i, r in enumerate(cand)), reverse=True)
                r1, r2 = sc[0][0], (sc[1][0] if len(sc) > 1 else 0); top = cand[sc[0][1]]
                tied = [cand[i] for v, i in sc if r1 - v < .02]
                cc = [r for r in tied if r.get('colour') == col]
                if r1 >= .8 and r1 - r2 >= .05 and (top.get('colour') == col or r1 >= .9): pick, why = top, f'name {r1:.2f}'
                elif r1 >= .6 and len(tied) > 1 and len(cc) == 1: pick, why = cc[0], f'name {r1:.2f} on {len(tied)} rows, then colour {col}'
                elif r1 < .5:
                    cc = [r for r in cand if r.get('colour') == col and (not r.get('length_m') or L <= 2.5 * r['length_m'] + 300)]
                    if len(cc) == 1: pick, why = cc[0], f'colour {col} (OSM name says nothing)'
        if pick: got[id(pick)].append(wid)
        lines.append(f"{ref:>5}  OSM {wid:<11} {nm[:38]:<38} {col:<9} {L:>5} m  ->  " + (f"{pick['name']} ({pick.get('colour')}, {pick.get('length_m')} m) by {why}" if pick else
                     'none (ref dropped in build.py; OSM name and colour kept): ' + '; '.join(f"{r['name']} {r.get('colour')}" for r in cand)))
    used = {w for v in got.values() for w in v}
    numbered_osm = {wid for wid, nm, ref, col, L in ways if ref and ref in byno and ref not in shared}
    open_rows = [r for r in rows if r.get('no') in (None, '') or str(r['no']).lower() in shared and id(r) not in got]
    lines.append('')
    for wid, nm, ref, col, L in ways:
        if not nm or wid in used or wid in numbered_osm or ref in shared: continue
        best = max(((sim(nm, r['name']), r) for r in open_rows), key=lambda x: x[0], default=(0, None))
        if nm in NAME_ALIAS:
            r = next((r for r in rows if (str(r.get('no')), r['name']) == NAME_ALIAS[nm]), None)
            if r:
                got[id(r)].append(wid)
                lines.append(f"  name  OSM {wid:<11} {nm[:38]:<38} {col:<9} {L:>5} m  ->  {r['name']} ({r.get('colour')}) by Builder alias (German OSM name of the English official one)")
                continue
        if DEBUG and best[0] >= .6: print("   cand", round(best[0],2), wid, nm, col, L, "->", best[1]["name"], best[1].get("colour"), best[1].get("no"))
        if best[0] >= .85 and (best[1].get('colour') == col or best[0] >= .95) and best[1]['name'].lower() != nm.lower():
            got[id(best[1])].append(wid)
            lines.append(f"  name  OSM {wid:<11} {nm[:38]:<38} {col:<9} {L:>5} m  ->  {best[1]['name']} ({best[1].get('colour')}) by name {best[0]:.2f}")
    for r in rows:
        if got.get(id(r)):
            r['osm_ids'] = sorted(set(got[id(r)]))
            r['osm_ids_source'] = f'Area Builder {DATE}: OSM ways matched by prep_research.py assign_runs (number shared by several rows, or name); see checks/run_assign.txt'
    (HERE / 'checks').mkdir(exist_ok=True)
    (HERE / 'checks/run_assign.txt').write_text('Run assignment by prep_research.py (Area Builder, ' + DATE + '). ref, OSM way, OSM name, OSM colour, length -> official row.\n'
                                              'Shared run numbers: ' + ', '.join(sorted(shared, key=lambda k: (len(k), k))) + '\n\n' + '\n'.join(lines) + '\n')
    note(R, f'{DATE} Area Builder: osm_ids added to {sum(1 for r in rows if r.get("osm_ids"))} official rows by assign_runs (osm_ids_source on each; '
            'decisions in checks/run_assign.txt)')
    print('  assign_runs:', sum(1 for r in rows if r.get('osm_ids')), 'rows get osm_ids,', len(used), 'shared-number ways assigned of',
          sum(1 for w in ways if w[2] in shared))


# assign_runs: hand decisions for shared-number OSM ways (osm way -> (number, official name), or None = no row)
OVERRIDE = {330857552: ('120', 'Ki-West downhill steep slope Haas Höhe'),
            331505449: ('60', 'Brandstadl downhill S - middle station'),
            207174484: None}
NAME_ALIAS = {'Familienabfahrt': ('110c', 'familiy downhill'),                       # Westendorf; 'family downhill' in the feed's English
              'Verbindung Chor Mittel/Hollernabfahrt': ('None', 'Connection Chor middle/Hollern downhill')}
OVERRIDE_WHY = {330857552: 'the black 317 m piece of the Ki-West run (OSM advanced) is the official black 301 m steep slope Haas Höhe',
                331505449: "OSM 'Brandstadl Talabfahrt Abfahrt S' (black, 631 m) is the S run to the middle station (black, 792 m)",
                207174484: "OSM 'Brandstadl Talabfahrt Schwarzach' (blue, 1221 m) fits none of the four number-60 rows (Hochlechen red, "
                           'Brandstadl black, Brandstadl S black, Brandstadl Skiroute)'}

OSM_IDS = {'26': (19049362, 'OSM way 19049362 (gondola, ref 40, name Hexenwasserbahn): feed start point 68 m from its bottom station, '
                            'length 1900 m vs 1.8 km; OSM ref 40 is the "other source" number in area_info season_conflicts'),
           '33': (1238600132, "OSM way 1238600132 ('Tellerlift Salvista', Itter): the only Salvista drag lift in OSM; the feed's start "
                              'point (47.4719, 12.1486) is 1.8 km from it, so the position comes from OSM')}
OUT = {'39': 'Pfaringlift: part_of_connected_area false in the pack; its site (47.5007 N, 12.0336 E) is west of Itter, outside the '
             'nine SkiWelt access villages; not in OSM',
       '73': 'Hochfeldlift-Schwoich: part_of_connected_area false; Schwoich is a separate village ski hill near Kufstein, not one of '
             'the nine SkiWelt access villages, and not linked to the ski area',
       '74': 'Babylift Schwoich: as 73'}

L = load('lifts_official.json')
for o in L['lifts']:
    n = o.get('num')
    if n in OSM_IDS and o.get('osm_id') != OSM_IDS[n][0]:
        o['osm_id'] = OSM_IDS[n][0]; o['osm_id_source'] = f'Area Builder {DATE}: {OSM_IDS[n][1]}'
note(L, f'{DATE} Area Builder: osm_id added to 26 Hexenwasser and 33 Tellerschlepplift Salvista (osm_id_source on each); '
        'name and number do not match OSM')
out = L.setdefault('lifts_out_of_scope', [])
keep = []
for o in L['lifts']:
    if o.get('num') in OUT:
        o['out_of_scope'] = f'Area Builder {DATE}: {OUT[o["num"]]}'; out.append(o)
    else: keep.append(o)
L['lifts'] = keep
note(L, f'{DATE} Area Builder: 39 Pfaringlift, 73 Hochfeldlift-Schwoich, 74 Babylift Schwoich moved to lifts_out_of_scope '
        '(records unchanged, reason in out_of_scope); the map draws the connected ski area only')
save('lifts_official.json', L)

V = {'11': 'Brixen im Thale', '111': 'Westendorf (incl. Ki-West)', '120': 'Westendorf (incl. Ki-West)'}
R = load('runs_official.json')
for v in R['validation_runs']:
    if v.get('sub_area') is None and str(v.get('no')) in V: v['sub_area'] = V[str(v['no'])]
    if v.get('no') is not None: v['no_official'] = v.pop('no'); v['no'] = None
note(R, f'{DATE} Area Builder: validation_runs given the sub_area of their official run number (was null); their number moved to '
        'no_official (no: null) because numbers 11 and 120 are shared by two rows and the build report would pick the first row '
        'with that number; with no number it finds the run by its name')
OUTR = {'73', '74'}
outr = R.setdefault('runs_out_of_scope', [])
keep = []
for r in R['runs']:
    if str(r.get('no')) in OUTR and 'Schwoich' in r['name']:
        r['out_of_scope'] = f'Area Builder {DATE}: Schwoich Hochfeld, outside the connected SkiWelt (lifts 73 and 74 out of scope)'; outr.append(r)
    else: keep.append(r)
R['runs'] = keep
note(R, f'{DATE} Area Builder: the three Schwoich rows (Hochfeld I, Hochfeld II, Übungspiste) moved to runs_out_of_scope (records unchanged)')
for r in R['runs']:
    if r['name'] == 'Harmstätt' and str(r.get('no')) == '80a' and 'drop_m_map' not in r:
        r['drop_m_map'] = 123
        r['drop_m_map_note'] = (f'Area Builder {DATE}: measured on the map by checks/harmstaett.py: the last 449 m of OSM 155182818 '
                                "('Hartkaiserbahn Talabfahrt', 80a, ending at the Harmstätt houses in Ellmau), 970 m to 847 m on the 50 m "
                                'grid. Reading that piece as Harmstätt is an assumption (OSM has no way of that name; Steilhang 1170 m + '
                                'Harmstätt 449 m is close to the way\'s 1748 m). drop_m (feed, 700 m) left as it is.')
note(R, f'{DATE} Area Builder: 80a Harmstätt drop_m_map 123 (measured on the map, see drop_m_map_note); drop_m unchanged')
assign_runs(R)
save('runs_official.json', R)
print('lifts', len(L['lifts']), 'out of scope', len(L['lifts_out_of_scope']), '| validation runs', [(v['no'], v['sub_area']) for v in R['validation_runs']])

LONG = {'Scheffau': 'Scheffau am Wilden Kaiser', 'Hopfgarten': 'Hopfgarten im Brixental', 'Going': 'Going am Wilden Kaiser'}
H = load('huts.json')
for h in H['huts']:
    if h.get('village') in LONG: h['village_research'] = h['village']; h['village'] = LONG[h['village']]
note(H, f'{DATE} Area Builder: village Scheffau / Hopfgarten / Going written as the long town names (Scheffau am Wilden Kaiser, '
        'Hopfgarten im Brixental, Going am Wilden Kaiser) used by the spots and town labels; old value in village_research')
POS = {'Koasa Hütt`n': (47.5128291, 12.3182018, "OSM node 5422640339 (amenity bar, \"Koasa Hütt'n\"), 35 m from the Astbergbahn "
                                              "(100) valley station in Going; the official list says it is at a lift station")}
for h in H['huts']:
    if h['name'] in POS and h.get('lat') is None:
        h['lat'], h['lon'] = POS[h['name']][:2]; h['position_source'] = f'Area Builder {DATE}: {POS[h["name"]][2]}'
note(H, f"{DATE} Area Builder: Koasa Hütt`n placed from OSM (position_source); Das Brixx and Westalp are not in OSM by name and stay "
        'off the map (no coordinates anywhere in the pack)')
save('huts.json', H)
print('huts', sum(1 for h in H['huts'] if 'village_research' in h), 'village names made long')
