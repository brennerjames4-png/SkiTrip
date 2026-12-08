"""Build Bansko: build_region.py plus area-local changes (shared code untouched).

    <python with rasterio> source/regions/bansko/build.py [--refresh-osm]

Run under the Overpass lock script (see STATUS.md); one server only (overpass-api.de).
Area-local changes (each is logged into the mismatch log of NOTES.md):
1. EXCLUDE: OSM piste ways whose middle point is in a box that is not Bansko's ski area (cross-country / biathlon tracks, Dobrinishte side) are dropped.
2. NOT_RUNS: OSM ways named as an off-piste / touring / cross-country / sledging route are not runs on this map.
3. The seven member ways of the Ski road No. 1 route relation that have no piste:type are added as downhill pieces (osm_extra.py fetches them, cached).
"""
import sys, pathlib, copy
SLUG = 'bansko'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

SKIROAD_Q = '[out:json][timeout:120];relation(12734496);way(r);(._;>;);out body qt;'   # same text as osm_extra.py (cached answer)
EXCLUDE = []        # (label, s, w, n, e): filled in from the first OSM answer (see NOTES.md, Builder decisions)
NOT_RUNS = set()    # lower-case OSM piste names that are not groomed downhill runs
_runs = pistes.build_runs


def build_runs(osm, fr, ter, runs_doc, lifts, cfg, scheme, patches, log):
    view = copy.copy(osm); view.ways = {}; view.nodes = dict(osm.nodes)
    # member ways of the Ski road No. 1 route relation that carry no piste:type in OSM (highway=track with piste:difficulty/grooming): drawn as downhill pieces
    extra, _ = fetch.overpass(SKIROAD_Q, 'bansko-skiroad')
    k = 0
    for e in extra['elements']:
        e.setdefault('tags', {})
        if e['type'] == 'node': view.nodes[e['id']] = e
        elif e['type'] == 'way' and not osm.ways.get(e['id'], {}).get('tags', {}).get('piste:type'):
            w = dict(e); w['tags'] = dict(e['tags'], **{'piste:type': 'downhill'}); view.ways[e['id']] = w; k += 1
    log.append(('run', 'skiroad-added', f'{k} member ways of OSM relation 12734496 (route ref 1 = Ski road No. 1) have no piste:type in OSM: drawn as pieces of the ski road (build.py)'))
    n = {x[0]: 0 for x in EXCLUDE}
    for i, w in osm.ways.items():
        t = w['tags']
        if t.get('piste:type'):
            if (t.get('name') or '').strip().lower() in NOT_RUNS:
                log.append(('run', 'not-a-run', f"OSM {i} '{t.get('name')}' is not a groomed downhill run: left out (build.py NOT_RUNS)")); continue
            c = osm.coords(w)
            if c:
                la, lo = c[len(c) // 2]
                hit = next((x for x in EXCLUDE if x[1] <= la <= x[3] and x[2] <= lo <= x[4]), None)
                if hit: n[hit[0]] += 1; continue
        view.ways[i] = w
    for k, v in n.items(): log.append(('run', 'excluded', f'{v} OSM piste ways with their middle point in the box "{k}" are not Bansko: left out (build.py EXCLUDE)'))
    return _runs(view, fr, ter, runs_doc, lifts, cfg, scheme, patches, log)


def setup():
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter']
    pistes.build_runs = build_runs


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
