"""Build one ski area's app files from its region folder.

    python3 source/pipeline/build_region.py <slug> [--refresh-osm]

Reads source/regions/<slug>/: region.json (origin, bbox, hBase, difficulty, areas…; showUnconfirmed: true makes the cards tag what the
research marks `confirm`, see regionkit/unconfirmed.py), build.json (pipeline settings: grid
step, lift sub-areas, numbered areas, village boxes, towns, trainWays for rack railways), patches.json (removeRuns, forceFlipLifts; hut fixes are applied
by the app) and research/*.json (runs_official, lifts_official, huts, spots, transport).

Writes: data.json, hm.txt, forest.txt, osm_towns.json, huts.json, spots.json, roads.json, runs_official.json,
lifts_official.json, and the validation report into NOTES.md (between build_region markers).

Data: terrain from Copernicus GLO-30 (no profile fitting), forests from ESA WorldCover, pistes, lifts, towns, peaks and
roads from OpenStreetMap via Overpass. Downloads are cached in source/.cache/ (--refresh-osm fetches OSM again).

Legacy: an area with no build.json but with meta.json and raw/H2.npy (Campiglio) keeps its reconstructed terrain. Its
files are re-made by the old steps (export.py, fix_runs.py, profile_fix.py --write) and checked against what was there."""
import sys, json, base64, hashlib, subprocess, pathlib, math, time
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from regionkit import SRC
from regionkit.geo import Frame, Terrain
from regionkit import dem as demmod, landcover, pistes, towns as townsmod, places, report, unconfirmed as unc
from regionkit.fetch import overpass, OSM

APP_FILES = ['data.json', 'hm.txt', 'osm_towns.json', 'spots.json', 'roads.json', 'patches.json', 'runs_official.json', 'lifts_official.json']


def jdump(p, obj, pretty=False):
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=1 if pretty else None, separators=None if pretty else (',', ':')) + ('\n' if pretty else ''))


def lift_hours(o):
    """research closes [{from, to, opens, time}] and opens (text, or [{from, to, time}]) -> [{from, to, open, close}]: every
    date range with a time, in the research's order (the app picks the shortest range covering the day, then the first)"""
    out = []
    for r in (o.get('closes') if isinstance(o.get('closes'), list) else []):
        h = {k: v for k, v in (('from', (r or {}).get('from')), ('to', (r or {}).get('to')), ('open', (r or {}).get('opens')), ('close', (r or {}).get('time'))) if v}
        if h.get('open') or h.get('close'): out.append(h)
    for r in (o.get('opens') if isinstance(o.get('opens'), list) else []):
        if r and r.get('time'): out.append({k: v for k, v in (('from', r.get('from')), ('to', r.get('to')), ('open', r['time'])) if v})
    return out


def first_open(o):
    """the lift's first ride as one HH:MM (the research gives text, or date ranges)"""
    op = o.get('opens')
    if isinstance(op, str) or op is None: return op
    return next((r['time'] for r in op if r and r.get('time')), None)


def official_row(official, L, r):
    """the research row of a built lift (data.json lift L, its build report row r) for lifts_official.json. A unique name is
    looked up by name, as always; two rows with one name (Paradiski 'Arpette', Mayrhofen 'Lämmerbichl') are told apart by the
    OSM way, official number, sub-area, type and altitudes (pistes.pick_official), never the first row for both."""
    c = [x for x in official if x['name'] == L['n']]
    if len(c) == 1: return c[0]
    return pistes.pick_official(c, osm=r.get('osm'), no=L.get('no'), sub_area=L.get('a'), t=L.get('t'), zb=L.get('zb'), zt=L.get('zt'))


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()[:16] if p.exists() else None


def legacy(slug, D):
    files = ['data.json', 'hm.txt']
    before = {f: sha(D / f) for f in files}
    for step in (['export.py'], ['fix_runs.py'], ['profile_fix.py', '--write']):
        r = subprocess.run([sys.executable, str(HERE / step[0])] + step[1:], capture_output=True, text=True)
        if r.returncode: sys.exit(f'{step[0]} failed:\n{r.stderr}')
        print(f'  {step[0]}: ' + (r.stdout.strip().splitlines() or [''])[-1])
    after = {f: sha(D / f) for f in files}
    for f in files:
        print(f"  {f}: {'identical to before' if before[f] == after[f] else 'CHANGED (' + str(before[f]) + ' -> ' + str(after[f]) + ')'}")
    print('  osm_towns.json, spots.json, roads.json, runs_official.json, lifts_official.json: kept as they are (legacy inputs are not in the bundle)')
    return before == after


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(args) != 1: sys.exit(__doc__)
    slug = args[0]; refresh = '--refresh-osm' in sys.argv
    D = SRC / 'regions' / slug
    reg = json.loads((D / 'region.json').read_text())
    if not (D / 'build.json').exists():
        if (D / 'meta.json').exists() and (D / 'raw/H2.npy').exists():
            print(f'{slug}: legacy area (reconstructed terrain); re-making its files with the old steps')
            sys.exit(0 if legacy(slug, D) else 1)
        sys.exit(f'{slug}: needs build.json')
    cfg = json.loads((D / 'build.json').read_text())
    patches = json.loads((D / 'patches.json').read_text()) if (D / 'patches.json').exists() else {}
    R = lambda f: json.loads((D / 'research' / f).read_text())
    log, t0 = [], time.time()
    fr = Frame(reg, cfg.get('step', 60))
    bb = reg['bbox']
    print(f'{slug}: grid {fr.nx} x {fr.ny} at {fr.step:.0f} m ({fr.nx * fr.ny} nodes)')

    # terrain
    dm = demmod.DEM(bb['s'], bb['w'], bb['n'], bb['e'])
    H = dm.grid(fr); ter = Terrain(fr, H)
    hm = demmod.encode(H, reg['hBase'])
    print(f'  terrain {H.min():.0f}-{H.max():.0f} m from {", ".join(dm.tiles)}; hBase {reg["hBase"]} covers to {reg["hBase"] + 6553} m')
    F = landcover.forest_grid(fr, bb)
    forest = base64.b64encode(np.round(F * 255).astype('u1').tobytes()).decode()

    # OSM: pistes, lifts, peaks, places, roads
    q = (f'[out:json][timeout:240][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];'
         '(way["piste:type"];relation["piste:type"];way["aerialway"];node["natural"="peak"]["name"];'
         f'way["highway"~"^({"|".join(cfg.get("roadClasses", ["trunk", "primary", "secondary", "tertiary"]))})$"];);(._;>;);out body qt;')
    data, ometa = overpass(q, f'{slug}-ski', refresh)
    osm = OSM(data)
    print(f"  OSM {ometa['elements']} elements ({ometa['endpoint']}, data as of {ometa['osm_base']})")

    lifts_off = R('lifts_official.json')
    # research closed [{from, to, why, source}]: mid-season closures (ISO dates), passed to lifts_official.json for the app's liftOpen
    badc = [o['name'] for o in lifts_off['lifts'] for c in (o.get('closed') or []) if not all(isinstance(c.get(k), str) and len(c[k]) == 10 and c[k][4] == '-' and c[k][7] == '-' for k in ('from', 'to'))]
    if badc: sys.exit(f"{slug}: research/lifts_official.json closed needs from and to as YYYY-MM-DD: {', '.join(badc)}")
    # build.json trainWays [{lift, ways: [OSM way ids]}]: rack railways (OSM railway=*, e.g. Gornergrat narrow_gauge + railway:rack=abt; not aerialway, so not in the query above),
    # fetched in one small cached query and drawn as lifts of type t. No key: no query, nothing changes.
    trains = []
    if cfg.get('trainWays'):
        ids = sorted({int(i) for e in cfg['trainWays'] for i in e.get('ways', [])})
        tdata, _ = overpass(f'[out:json][timeout:120];way(id:{",".join(map(str, ids))});(._;>;);out body qt;', f'{slug}-train', refresh)
        trains = pistes.train_lines(OSM(tdata), cfg['trainWays'], lifts_off['lifts'], log)
    lifts, lrep, lmiss = pistes.build_lifts(osm, fr, ter, lifts_off['lifts'], cfg, patches, log, trains=trains)
    runs_doc = R('runs_official.json')
    # unmatched runs take the nearest lift's sub-area; runSubAreaLevel "area" lifts that to its region.json area (a village
    # lift's runs go under the sector), runSubAreaOf maps names one by one (it wins)
    sub = {}
    if cfg.get('runSubAreaLevel') == 'area': sub = {s['name']: s['area'] for s in reg.get('subAreas', []) if s.get('area')}
    sub.update(cfg.get('runSubAreaOf', {}))
    cfg['_runSubAreaOf'] = sub
    # piste colour scheme: an unknown name fails here, loudly (it used to become "it" without a word)
    scheme = reg.get('difficulty', 'it')
    bad = [f"difficulty {scheme!r}"] if scheme not in pistes.SCHEMES else []
    bad += [f"subAreas '{s.get('name')}' difficulty {s['difficulty']!r}" for s in reg.get('subAreas', []) if 'difficulty' in s and s['difficulty'] not in pistes.SCHEMES]
    if bad: sys.exit(f"{slug}: region.json has an unknown piste colour scheme: {'; '.join(bad)} (allowed: {', '.join(sorted(pistes.SCHEMES))})")
    cfg['_subAreaDifficulty'] = {s['name']: s['difficulty'] for s in reg.get('subAreas', []) if s.get('difficulty')}
    runs, rrep = pistes.build_runs(osm, fr, ter, runs_doc, lifts, cfg, scheme, patches, log)
    huts, hrep = places.huts(R('huts.json'), fr, ter, log)
    spots = places.spots(R('spots.json'), log)
    # region.json showUnconfirmed: cards mark what the research could not confirm (u: card keys, see regionkit/unconfirmed.py).
    # Off by default, so areas built before it keep byte-identical files.
    show_unc = bool(reg.get('showUnconfirmed'))
    if show_unc:
        for d, h in zip(huts, [h for h in R('huts.json')['huts'] if h.get('map') is not False and h.get('lat') is not None]):
            if unc.keys(h, 'hut'): d['u'] = unc.keys(h, 'hut')
        for d, o in zip(spots, [o for o in R('spots.json')['spots'] if o.get('lat') is not None]):
            if unc.keys(o, 'spot'): d['u'] = unc.keys(o, 'spot')
    def lift_u(o):
        """unconfirmed card keys of an official lift; a lift with no published closing time shows the default, so 'hrs'"""
        u = set(unc.keys(o, 'lift'))
        if not o.get('closes'): u.add('hrs')
        return {'u': sorted(u)} if show_unc and u else {}
    towns = places.towns(cfg, fr, ter)
    peaks = places.peaks(osm, fr, ter, cfg)
    roads = places.roads(osm, fr, cfg)
    transport = R('transport.json')
    links, sus = places.links(transport, lifts, cfg, log)
    osm_towns, tstats, tmetas = townsmod.build(slug, fr, cfg.get('villages', []), log)

    # build.json fastLoad: far from the pistes, lifts and villages the terrain is stored on a grid twice as coarse (the app
    # draws and paints those blocks coarser, so a big area opens faster); the nodes near anything on the map are unchanged
    fast = cfg.get('fastLoad'); grid = fr.grid_json(); ncoarse = 0
    if fast:
        pts = [(r['p'][k], r['p'][k + 1]) for r in runs + lifts for k in range(0, len(r['p']), 2)]
        pts += [(o['x'], o['z']) for o in huts + towns + peaks]
        for r in runs + lifts:                                   # fill long segments so no gap is left between points
            P = r['p']
            for k in range(0, len(P) - 2, 2):
                d = math.hypot(P[k + 2] - P[k], P[k + 3] - P[k + 1]); m = int(d // (fr.step / 2))
                pts += [(P[k] + (P[k + 2] - P[k]) * t / (m + 1), P[k + 1] + (P[k + 3] - P[k + 1]) * t / (m + 1)) for t in range(1, m + 1)]
        boxes = [(*fr.app(v['box'][0], v['box'][1]), *fr.app(v['box'][2], v['box'][3])) for v in cfg.get('villages', [])]
        Hc, ncoarse = demmod.coarsen_far(H, fr, pts, boxes, reg['hBase'], fast.get('bufferM', 1000))
        hm = demmod.encode(Hc, reg['hBase']); grid['lod'] = 2
        print(f'  fastLoad: {ncoarse} of {((fr.nx - 1) // 2) * ((fr.ny - 1) // 2)} 2x2 blocks stored coarse (more than {fast.get("bufferM", 1000)} m from the map)')

    # write the app files
    jdump(D / 'data.json', dict(grid=grid, runs=[{k: v for k, v in r.items() if k != 'osm'} for r in runs], lifts=lifts,
                                huts=huts, towns=towns, peaks=peaks))
    (D / 'hm.txt').write_text(hm)
    (D / 'forest.txt').write_text(forest)
    jdump(D / 'osm_towns.json', osm_towns)
    jdump(D / 'spots.json', spots, True)
    jdump(D / 'huts.json', [dict(n=h['name'], a=h.get('sub_area'), lat=h['lat'], lon=h['lon'], e=h.get('ele_m'), ap=1 if h.get('apres') else 0,
                                 hrs=h.get('hours') or '', ph=h.get('phone') or '', note=h.get('note') or '')
                            for h in R('huts.json')['huts'] if h.get('lat') is not None and h.get('map') is not False], True)
    jdump(D / 'roads.json', {'_doc': 'roads: main roads outside the village boxes from OSM (trunk to tertiary), [lat, lon] points. links: walk and bus links between the '
                             'bottom stations of two named lifts, both ways (t = seconds: bus ride from the timetable plus half the interval; walks are timed by distance). '
                             'suspendedLinks: shuttles the operator has suspended (not routed; move them to links when they run again). Built by build_region.py from '
                             'OSM and research/transport.json.', 'roads': roads, 'links': links, 'suspendedLinks': sus}, True)
    area_of = lambda a: next((s['area'] for s in reg.get('subAreas', []) if s['name'] == a), a)
    jdump(D / 'runs_official.json', {'_doc': 'Official run lengths (metres) from research/runs_official.json (the lift companies\' own run lists), keyed by area + '
                                     'official number where the area numbers its runs, else area + name. Built by build_region.py.',
                                     'stopWords': cfg.get('stopWords', ['campo', 'skiweg', 'variante', 'pista', 'ill']),
                                     'runs': [dict(area=area_of(o['sub_area']), no=int(o['no']) if str(o.get('no') or '').isdigit() else None, name=o['name'], len=o['length_m'])
                                              for o in runs_doc['runs'] if o.get('length_m') and o.get('status') in (None, 'current')
                                              and not (show_unc and 'len' in unc.keys(o, 'run'))]}, True)
    jdump(D / 'lifts_official.json', {'_doc': 'Official lifts from research/lifts_official.json: number, bottom and top altitude (m), ride minutes (minutesEstimated: '
                                      'from length and a typical speed), type (g gondola, c chairlift, s drag' + (', t rack railway' if any(L['t'] == 't' for L in lifts) else '')
                                      + '), first and last ride, season, hours by date range '
                                      '(hours: [{from, to, open, close}] when they change through the season; the app uses the range for the day). '
                                      'Built by build_region.py.',
                                      'lifts': [dict(n=L['n'], no=L['no'], bottom=L['zb'], top=L['zt'], minutes=L['m'], type=L['t'], open=first_open(o), lastRide=L['cl'],
                                                     season=o.get('season'), **({'hours': lift_hours(o)} if len(lift_hours(o)) > 1 else {}),
                                                     **({'minutesEstimated': True} if r['est'] else {}),
                                                     **{k: o[k] for k in ('rideDown', 'note', 'alsoOpenUntil', 'closed') if o.get(k) not in (None, '', False)},
                                                     **({'altitudesFromTerrain': True} if r['dem_alt'] else {}), **lift_u(o))
                                                for L, r in zip(lifts, lrep) for o in [official_row(lifts_off['lifts'], L, r)]]}, True)

    # validation report
    rows, bad = [], 0
    for r in sorted(lrep, key=lambda r: (len(r['no'] or ''), r['no'] or '')):
        db, dt = r['hb'] - r['zb'], r['ht'] - r['zt']
        flag = [x for x, c in (('base off > 15 m', abs(db) > 15), ('top off > 15 m', abs(dt) > 15), ('reversed in OSM', r['rev']), ('ride time estimated', r['est']),
                               ('no official altitude: terrain used', r['dem_alt'])) if c]
        bad += (abs(db) > 15 or abs(dt) > 15) and not r['dem_alt']
        rows.append([r['no'], r['n'], r['t'], r['zb'], f"{r['hb']:.0f} ({db:+.0f})", r['zt'], f"{r['ht']:.0f} ({dt:+.0f})", ', '.join(flag)])
    lift_tab = report.table(['No', 'Lift', 'Type', 'Official base', 'Terrain base (Δ)', 'Official top', 'Terrain top (Δ)', 'Flags'], rows)
    chk = [r for r in lrep if not r['dem_alt']]          # lifts with official altitudes
    within = sum(1 for r in chk for d in (r['hb'] - r['zb'], r['ht'] - r['zt']) if abs(d) <= 15)
    model = report.run_model(runs, ter, area_of)
    vrows = []
    for v in runs_doc.get('validation_runs', []):
        no = int(v['no']) if str(v.get('no') or '').isdigit() else None
        m = next((x for x in model.values() if x['a'] == v['sub_area'] and ((no and x['no'] == no) or (not no and pistes.norm(x['name']) == pistes.norm(v['name'])))), None)
        L0, D0 = v.get('length_m'), v.get('drop_m')       # a research row may lack one: shown as "—", never a crash
        if not m: vrows.append([v['name'], v['sub_area'], L0 if L0 is not None else '—', '—', '—', '—', D0 if D0 is not None else '—', '—', '—', '—', '—', 'not on the map']); continue
        dl, dd = report.pct(m['len'], L0) if L0 is not None else None, report.pct(m['vert'], D0) if D0 is not None else None
        ok = dl is not None and dd is not None and abs(dl) <= 5 and abs(dd) <= 5
        otb = f"{v['top_m']}–{v['bottom_m']}" if v.get('top_m') else '—'
        res = 'within 5%' if ok else 'outside 5%' if dl is not None and dd is not None else ' and '.join(x for x, y in (('no length_m', dl), ('no drop_m', dd)) if y is None)
        vrows.append([v['name'] + (f" ({v['no']})" if v.get('no') else ''), v['sub_area'], L0 if L0 is not None else '—', f"{m['len']:.0f}", f'{dl:+.1f}%' if dl is not None else '—', f"{m['plan']:.0f}",
                      D0 if D0 is not None else '—', f"{m['vert']:.0f}", f'{dd:+.1f}%' if dd is not None else '—', otb, f"{m['top']:.0f}–{m['bot']:.0f}", res])
    val_tab = report.table(['Run', 'Area', 'Official length', 'Model length', 'Δ', 'Plan length (pieces summed)', 'Official drop', 'Model drop', 'Δ',
                            'Official top–bottom', 'Model top–bottom', 'Result'], vrows)
    hut_tab = report.table(['Hut', 'Published m', 'Terrain m'], [[n, e or '—', f'{d:.0f}'] for n, e, d in hrep])
    town_tab = report.table(['Village box', 'Buildings', 'Streets', 'Areas', 'Box (s, w, n, e)'], [[t['n'], t['buildings'], t['streets'], t['areas'], ', '.join(map(str, t['box']))] for t in tstats])
    kinds = {}
    for r in runs: kinds[r['k']] = kinds.get(r['k'], 0) + r['L']
    sizes = {f: (D / f).stat().st_size for f in APP_FILES + ['forest.txt'] if (D / f).exists()}
    fr_by_band = []
    for b in range(int(H.min() // 100 * 100), int(H.max()) + 1, 100):
        m = (H >= b) & (H < b + 100)
        if m.sum() > 50: fr_by_band.append(f'{b}: {F[m].mean() * 100:.0f}%')
    sec = []
    sec.append('## Build report (build_region.py)\n\n'
               f"Generated {time.strftime('%d %b %Y %H:%M UTC', time.gmtime())} by `python3 source/pipeline/build_region.py {slug}` in {time.time() - t0:.0f} s. "
               'Everything between the build_region markers is rewritten on every build; notes outside them are kept.')
    sec.append('### Sources and attribution\n\n'
               f"- **Terrain:** {demmod.ATTRIBUTION}. Tiles: {', '.join(dm.tiles)} (AWS open data, `copernicus-dem-30m`). Sampled to the {fr.step:.0f} m grid "
               '(no profile fitting; gradients are the DEM\'s). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.\n'
               f"- **Forests:** {landcover.ATTRIBUTION} (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.\n"
               f"- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). "
               f"Overpass ({ometa['endpoint']}), fetched {ometa['fetched']}, OSM data " + (f"as of {ometa['osm_base']}" if 'T' in str(ometa['osm_base']) else f"at replication sequence {ometa['osm_base']} (this instance reports no date)") + '.\n'
               '- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).')
    sec.append('### Terrain\n\n'
               f"- Grid {fr.nx} × {fr.ny} = {fr.nx * fr.ny:,} nodes at {fr.step:.0f} m over bbox s {bb['s']} w {bb['w']} n {bb['n']} e {bb['e']}.\n"
               f"- Height range {H.min():.0f}–{H.max():.0f} m. `hm.txt` is Uint16 of (h − {reg['hBase']}) × 10, so it covers {reg['hBase']}–{reg['hBase'] + 6553} m: no clipping.\n"
               f"- Tree cover by height band (WorldCover): {'; '.join(fr_by_band)}."
               + (f"\n- Fast load (`build.json` fastLoad): {ncoarse:,} of {((fr.nx - 1) // 2) * ((fr.ny - 1) // 2):,} 2 × 2 blocks lie more than "
                  f"{fast.get('bufferM', 1000)} m from every run, lift, hut, town, peak and village box and are stored on the {2 * fr.step:.0f} m grid "
                  f"(their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half "
                  f"resolution. Nodes near the map keep their {fr.step:.0f} m heights." if fast else ''))
    sec.append(f'### Lifts: official altitudes vs terrain\n\n{len(lrep)} of {len(lifts_off["lifts"])} official lifts drawn from OSM. '
               f'{within} of {2 * len(chk)} stations are within ±15 m of the official altitude; {bad} lifts have a station further off. '
               f'{sum(r["rev"] for r in lrep)} drawn the wrong way in OSM (flipped). Terrain = the {fr.step:.0f} m grid at the OSM end point, as the app shows it.\n\n'
               + lift_tab + ('\n\nMissing from OSM (not drawn): ' + ', '.join(f"{o.get('num') or ''} {o['name']}".strip() for o in lmiss) if lmiss else ''))
    sec.append('### Runs\n\n'
               f"- {rrep['segments']} OSM run ways in the box; {rrep['kept']} kept as run pieces ({len(rrep['removed'])} removed as phantoms or duplicates).\n"
               f"- {rrep['matched']} of {rrep['official']} current official runs matched to OSM; {len(rrep['missing'])} missing from OSM: "
               + ', '.join(f"{o['name']} ({o['sub_area']})" for o in rrep['missing']) + '.\n'
               f"- Named OSM runs not on the official list (kept with OSM colour): {', '.join(rrep['osm_not_official']) or 'none'}.\n"
               f"- Piste length on the map by kind: " + ', '.join(f'{k} {v / 1000:.1f} km' for k, v in sorted(kinds.items())) + '.')
    sec.append('### Validation runs (official length and drop vs the model; target ±5%)\n\nModel length = the app\'s run length (pieces joined, '
               'duplicates not summed, slope distance); plan length = the OSM pieces\' map length summed; model drop and top–bottom = the ends of the OSM '
               'run on the terrain grid. Where the model\'s top or bottom differs from the official one, the OSM line does not cover the whole run '
               '(compare the lift-station check above, which tests the terrain itself).\n\n' + val_tab)
    sec.append('### Huts\n\n' + hut_tab)
    sec.append('### Villages (OSM buildings per box)\n\n' + town_tab)
    sec.append('### Transport links\n\n'
               f"{sum(l['kind'] == 'bus' for l in links)} bus and {sum(l['kind'] == 'walk' for l in links)} walk links between lift bottom stations "
               f"(roads.json). {len(sus)} links of suspended shuttles kept in `suspendedLinks`, not routed.")
    sec.append('### Data sizes\n\n' + report.table(['File', 'Bytes'], [[f, f'{n:,}'] for f, n in sizes.items()]))
    sec.append('### Mismatch log\n\n' + report.log_section(log))
    report.write_notes(D / 'NOTES.md', reg.get('name', slug), sec)
    print(f"  lifts {len(lifts)} ({within}/{2 * len(chk)} stations within 15 m, {sum(r['rev'] for r in lrep)} reversed), runs {len(runs)} pieces, "
          f"official matched {rrep['matched']}/{rrep['official']}, huts {len(huts)}, spots {len(spots)}, links {len(links)}, buildings {len(osm_towns['B'])}")
    for v in vrows: print('  validation', v)
    print('  sizes', sizes)


if __name__ == '__main__':
    main()
