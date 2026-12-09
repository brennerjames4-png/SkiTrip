"""Build Soelden: build_region.py plus area-local changes (shared code untouched).

    <python with rasterio> source/regions/soelden/build.py [--refresh-osm]

1. Overpass endpoints: full-planet instances only (the shared list tries overpass.osm.ch second, which holds Switzerland only).
2. CHAIN / DROP: OSM ways that one official lift is drawn as, joined into one lift line (CHAIN), and foreign OSM lifts removed (DROP), before the
   shared build_lifts runs.
3. CONNECT (round 2 stopgap): one short straight connector piece (unnamed, blue, flagged `stopgap` in data.json) from the end of the village valley run (Piste 21) to
   the Zentrum Shuttle base, so the bars beside it can start a route (see the comment above CONNECT).
Area Builder F, round 1 and 2, 7 Dec 2026."""
import sys, pathlib, copy
SLUG = 'soelden'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']
_lifts = pistes.build_lifts
CHAIN = {1547800361: [30247801]}        # Rotkoglbahn (C38): OSM draws two gondola sections, Rotkogl I (valley to the Rotkogl mid station) and Rotkogl II (mid station to the top); one official lift
DROP = {}         # OSM way id -> why


def join(osm, first, rest):
    w = dict(osm.ways[first]); nodes = list(w['nodes'])
    for i in rest:
        nxt = osm.ways[i]['nodes']
        assert nxt[0] == nodes[-1], f'OSM {i} does not start where the chain from {first} ends'
        nodes += nxt[1:]
    w['nodes'] = nodes
    return w


# Zentrum Shuttle: OSM draws the funicular as railway=funicular (way 197790814, ref B20, Talstation 1350 m in Dorfstrasse, Bergstation 1457 m in Unterwaldstrasse), which
# the shared build_lifts does not read (aerialway tags only). The way is added here as a funicular lift (ODbL, OpenStreetMap contributors, read 7 Dec 2026).
FUNI = (197790814, 'Zentrum Shuttle', [(46.9657038, 11.006632), (46.9654837, 11.0064015), (46.9648211, 11.0057078), (46.9642138, 11.005072), (46.9639648, 11.0048073)])


def build_lifts(osm, fr, ter, official, cfg, patches, log, **kw):
    view = copy.copy(osm); view.ways = dict(osm.ways); view.nodes = dict(osm.nodes)
    wid, nm, pts = FUNI
    ids = []
    for k, (la, lo) in enumerate(pts):
        view.nodes[-(wid + k)] = {'type': 'node', 'id': -(wid + k), 'lat': la, 'lon': lo, 'tags': {}}; ids.append(-(wid + k))
    view.ways[wid] = {'type': 'way', 'id': wid, 'nodes': ids, 'tags': {'aerialway': 'funicular', 'name': nm, 'ref': 'B20'}}
    log.append(('lift', 'added', f'OSM way {wid} {nm} (railway=funicular) drawn as a funicular lift (build.py FUNI)'))
    for i, why in DROP.items():
        if i in view.ways: del view.ways[i]; log.append(('lift', 'dropped', f'OSM {i} {why} (build.py DROP)'))
    for first, rest in CHAIN.items():
        if first in view.ways and all(i in view.ways for i in rest):
            view.ways[first] = join(osm, first, rest)
            for i in rest: del view.ways[i]
            log.append(('lift', 'joined', f"OSM {first} + {', '.join(map(str, rest))}: one lift line (build.py CHAIN)"))
    return _lifts(view, fr, ter, official, cfg, patches, log, **kw)


# --- Round 2 stopgap: 15 bars and restaurants along the village end of Piste 21 could not start a route. A spot binds to the nearest graph vertex of any kind; for these 15
# it is a point of the Piste 21 valley run (OSM way, ends in Dorfstrasse at (2889, -2638)), whose end is 352 m from the Zentrum Shuttle base (the router joins a run end to a lift
# within 110 m only), so the run was a dead end. A straight unnamed connector piece (blue, flagged `stopgap`) from the run end to the Zentrum Shuttle base (Dorfstrasse, the
# village's main street; the "Soelden" town place binds to the same base, ground 1352 m to 1355 m): a measured straight line, NOT a mapped path. Shared fix requested instead
# (bind a spot to the nearest lift bottom, as a town place does); remove this when it lands. Sonnblick (Hochsoelden) is not connected: its run pocket is 520 m from the nearest
# station and no faithful path exists in OSM, so it stays documented.
_runs = pistes.build_runs
CONNECT = [((2889, -2638), 'Zentrum Shuttle', 'the end of Piste 21 in the village (Dorfstrasse) to the Zentrum Shuttle base')]


def build_runs(osm, fr, ter, runs_doc, lifts, cfg, scheme, patches, log):
    runs, rep = _runs(osm, fr, ter, runs_doc, lifts, cfg, scheme, patches, log)
    base = {}
    for l in lifts:
        if l.get('p'): base[l['n']] = (l['p'][0], l['p'][1])
    for (ex, ez), lift, why in CONNECT:
        src = next((r for r in runs if abs(r['p'][-2] - ex) <= 3 and abs(r['p'][-1] - ez) <= 3), None)
        if not src or lift not in base: log.append(('run', 'patch', f'connector {why}: run end or lift not found, skipped')); continue
        bx, bz = base[lift]; x0, z0 = src['p'][-2], src['p'][-1]; d = ((bx - x0) ** 2 + (bz - z0) ** 2) ** .5; n = max(2, int(d // 40) + 1)
        p = [v for k in range(n + 1) for v in (round(x0 + (bx - x0) * k / n), round(z0 + (bz - z0) * k / n))]
        runs.append(dict(n='', no=None, k='B', a=src['a'], L=round(d), osm=None, p=p, stopgap=why))
        log.append(('run', 'connector', f'{why}: {d:.0f} m straight line added so the spots beside it can start a route (build.py CONNECT, stopgap)'))
    return runs, rep


def setup():
    fetch.OVERPASS[:] = FULL
    pistes.build_lifts = build_lifts
    pistes.build_runs = build_runs


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
