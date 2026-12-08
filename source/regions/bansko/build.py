"""Build Bansko: build_region.py plus area-local changes (shared code untouched).

    <python with rasterio> source/regions/bansko/build.py [--refresh-osm]

Run under the Overpass lock script (see STATUS.md); one server only (overpass-api.de).
Area-local changes (each is logged into the mismatch log of NOTES.md):
1. EXCLUDE: OSM piste ways whose middle point is in a box that is not Bansko's ski area (cross-country / biathlon tracks, Dobrinishte side) are dropped.
2. NOT_RUNS: OSM ways named as an off-piste / touring / cross-country / sledging route are not runs on this map.
3. The seven member ways of the Ski road No. 1 route relation that have no piste:type are added as downhill pieces .
"""
import sys, pathlib, copy
SLUG = 'bansko'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes, places

SKIROAD_REL = 12734496
EXCLUDE = []        # (label, s, w, n, e): filled in from the first OSM answer (see NOTES.md, Builder decisions)
NOT_RUNS = set()    # lower-case OSM piste names that are not groomed downhill runs
_runs = pistes.build_runs


def build_runs(osm, fr, ter, runs_doc, lifts, cfg, scheme, patches, log):
    view = copy.copy(osm); view.ways = {}; view.nodes = dict(osm.nodes)
    # 3. member ways of the Ski road No. 1 route relation (OSM 12734496) that carry no piste:type of their own (highway=track with piste:difficulty / grooming; the
    #    main query pulls them in as members of the relation): drawn as downhill pieces
    patched = {i: dict(w, tags=dict(w['tags'], **{'piste:type': 'downhill'})) for i, w in osm.ways.items()
               if not w['tags'].get('piste:type') and any(r['id'] == SKIROAD_REL for r in osm.way_rels.get(i, []))}
    k = len(patched)
    log.append(('run', 'skiroad-added', f'{k} member ways of OSM relation {SKIROAD_REL} (route ref 1 = Ski road No. 1) have no piste:type in OSM: drawn as pieces of the ski road (build.py)'))
    n = {x[0]: 0 for x in EXCLUDE}
    for i, w in osm.ways.items():
        t = patched.get(i, w)['tags']
        if t.get('piste:type'):
            if (t.get('name') or '').strip().lower() in NOT_RUNS:
                log.append(('run', 'not-a-run', f"OSM {i} '{t.get('name')}' is not a groomed downhill run: left out (build.py NOT_RUNS)")); continue
            c = osm.coords(w)
            if c:
                la, lo = c[len(c) // 2]
                hit = next((x for x in EXCLUDE if x[1] <= la <= x[3] and x[2] <= lo <= x[4]), None)
                if hit: n[hit[0]] += 1; continue
        view.ways[i] = patched.get(i, w)
    for i, w in patched.items(): view.ways.setdefault(i, w)
    for k, v in n.items(): log.append(('run', 'excluded', f'{v} OSM piste ways with their middle point in the box "{k}" are not Bansko: left out (build.py EXCLUDE)'))
    return _runs(view, fr, ter, runs_doc, lifts, cfg, scheme, patches, log)


BG = dict(zip('абвгдежзийклмнопрстуфхцчшщъьюя', ['a','b','v','g','d','e','zh','z','i','y','k','l','m','n','o','p','r','s','t','u','f','h','ts','ch','sh','sht','a','y','yu','ya']))
_peaks = places.peaks


def latin(n):
    """OSM peak names are Cyrillic: name:en / int_name / name:latin when OSM has one, else the Bulgarian streamlined transliteration (2009 law), digits kept"""
    out = ''.join(BG.get(c.lower(), c).capitalize() if c.lower() in BG and c.isupper() else BG.get(c, c) for c in n)
    return out


def peaks(osm, fr, ter, cfg):
    view = copy.copy(osm); view.nodes = {}
    for i, nd in osm.nodes.items():
        t = nd['tags']
        if t.get('natural') == 'peak' and t.get('name'):
            nm = t.get('name:en') or t.get('int_name') or t.get('name:latin') or latin(t['name'])
            nd = dict(nd, tags=dict(t, name=nm))
        view.nodes[i] = nd
    return _peaks(view, fr, ter, cfg)


def setup():
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter']
    pistes.build_runs = build_runs
    places.peaks = peaks


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
