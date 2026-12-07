"""Build Kitzbuehel: build_region.py plus one area-local change (shared code untouched).

    <python with rasterio> source/regions/kitzbuehel/build.py [--refresh-osm]

1. Overpass endpoints: full-planet instances only (the shared list tries overpass.osm.ch second, which holds Switzerland only).
2. CHAIN: OSM ways that one official lift is drawn as (first way -> following ways), joined into one lift line before the shared build_lifts runs.
Area Builder F, 7 Dec 2026."""
import sys, pathlib, copy
SLUG = 'kitzbuehel'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']
_lifts = pistes.build_lifts
CHAIN = {30854793: [759139666]}        # Wagstaettbahn (F1): OSM draws two sections, valley to the mid station and mid station to the top; one official lift


DROP = {237374495: "Harschbichl II (St. Johann in Tirol, a different ski area): its OSM ref H2 collides with Hornbahn II's official code"}


def join(osm, first, rest):
    w = dict(osm.ways[first]); nodes = list(w['nodes'])
    for i in rest:
        nxt = osm.ways[i]['nodes']
        assert nxt[0] == nodes[-1], f'OSM {i} does not start where the chain from {first} ends'
        nodes += nxt[1:]
    w['nodes'] = nodes
    return w


def build_lifts(osm, fr, ter, official, cfg, patches, log, **kw):
    view = copy.copy(osm); view.ways = dict(osm.ways)
    for i, why in DROP.items():
        if i in view.ways: del view.ways[i]; log.append(('lift', 'dropped', f'OSM {i} {why} (build.py DROP)'))
    for first, rest in CHAIN.items():
        if first in view.ways and all(i in view.ways for i in rest):
            view.ways[first] = join(osm, first, rest)
            for i in rest: del view.ways[i]
            log.append(('lift', 'joined', f"OSM {first} + {', '.join(map(str, rest))}: one lift line (build.py CHAIN)"))
    return _lifts(view, fr, ter, official, cfg, patches, log, **kw)


# --- Round 3 stopgap (Verifier D1): two valley run ends that no lift station is within the router's 110 m of, so the bars beside them could not start a route.
# Straight connector pieces (unnamed, blue) from the end of the run to the lift base, 170 m and 225 m: measured straight-line distances, not mapped paths.
# Shared fix requested instead (bind a spot to the nearest lift bottom); remove these when it lands.
_runs = pistes.build_runs
CONNECT = [((194, -8246), 'Hahnenkammbahn', 'the Streif finish (Zielhang) to the Hahnenkammbahn base'),
           ((-3541, -8972), 'Fleckalmbahn', 'the unnamed valley run west of Kirchberg to the Fleckalmbahn base')]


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

