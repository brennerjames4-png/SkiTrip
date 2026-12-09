"""Build Cortina d'Ampezzo: build_region.py plus area-local changes (shared code untouched).

    <python with rasterio> source/regions/cortina-dampezzo/build.py [--refresh-osm]

1. Overpass endpoints: full-planet instances only (the shared list tries overpass.osm.ch second, which holds Switzerland only).
2. CHAIN / DROP: OSM ways that one official lift is drawn as, joined into one lift line (CHAIN) and foreign OSM lifts removed (DROP), before the shared
   build_lifts runs.
Area Builder F, round 1, 8 Dec 2026."""
import sys, pathlib, copy
SLUG = 'cortina-dampezzo'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']
_lifts = pistes.build_lifts
CHAIN = {26780550: [1547744398]}   # Freccia nel Cielo: Cortina - Colfiere (OSM 26780550) + Colfiere - Col Druscie (1547744398) are one official lift (ODH 1_228, no. 25)      # first OSM way -> [following ways]: one official lift drawn as several OSM ways
DROP = {}       # OSM way id -> why
FUNI = None     # Cortina has no funicular (the Skyline is a gondola)


def join(osm, first, rest):
    w = dict(osm.ways[first]); nodes = list(w['nodes'])
    for i in rest:
        nxt = osm.ways[i]['nodes']
        assert nxt[0] == nodes[-1], f'OSM {i} does not start where the chain from {first} ends'
        nodes += nxt[1:]
    w['nodes'] = nodes
    return w


def build_lifts(osm, fr, ter, official, cfg, patches, log, **kw):
    view = copy.copy(osm); view.ways = dict(osm.ways); view.nodes = dict(osm.nodes)
    if FUNI:
        wid, nm, pts = FUNI
        ids = []
        for k, (la, lo) in enumerate(pts):
            view.nodes[-(wid + k)] = {'type': 'node', 'id': -(wid + k), 'lat': la, 'lon': lo, 'tags': {}}; ids.append(-(wid + k))
        view.ways[wid] = {'type': 'way', 'id': wid, 'nodes': ids, 'tags': {'aerialway': 'funicular', 'name': nm}}
        log.append(('lift', 'added', f'OSM way {wid} {nm} (railway=funicular) drawn as a funicular lift (build.py FUNI)'))
    for i, why in DROP.items():
        if i in view.ways: del view.ways[i]; log.append(('lift', 'dropped', f'OSM {i} {why} (build.py DROP)'))
    for first, rest in CHAIN.items():
        if first in view.ways and all(i in view.ways for i in rest):
            view.ways[first] = join(osm, first, rest)
            for i in rest: del view.ways[i]
            log.append(('lift', 'joined', f"OSM {first} + {', '.join(map(str, rest))}: one lift line (build.py CHAIN)"))
    return _lifts(view, fr, ter, official, cfg, patches, log, **kw)


def setup():
    import os
    fetch.OVERPASS[:] = FULL[:1] if os.environ.get('OVERPASS_ONLY') else FULL   # OVERPASS_ONLY=1: overpass-api.de only, never the stale mirror
    pistes.build_lifts = build_lifts


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
