"""Build Zell am See-Kaprun: build_region.py plus area-local changes (shared code untouched).

    <python with rasterio> source/regions/zell-am-see-kaprun/build.py [--refresh-osm]

1. Overpass endpoints: full-planet instances only (the shared list tries overpass.osm.ch second, which holds Switzerland only).
2. CHAIN / DROP / FUNI: OSM ways that one official lift is drawn as, joined into one lift line (CHAIN), foreign OSM lifts removed (DROP) and a funicular
   drawn as railway=funicular added as a lift (FUNI), before the shared build_lifts runs.
Area Builder F, round 1, 7 Dec 2026."""
import sys, pathlib, copy
SLUG = 'zell-am-see-kaprun'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']
_lifts = pistes.build_lifts
CHAIN = {}      # first OSM way -> [following ways]: one official lift drawn as several OSM ways
DROP = {}       # OSM way id -> why
FUNI = None     # (OSM way id, name, [(lat, lon) ...]) of a funicular that OSM draws as railway=funicular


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
    fetch.OVERPASS[:] = FULL
    pistes.build_lifts = build_lifts


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
