"""Build Soelden: build_region.py plus area-local changes (shared code untouched).

    <python with rasterio> source/regions/soelden/build.py [--refresh-osm]

1. Overpass endpoints: full-planet instances only (the shared list tries overpass.osm.ch second, which holds Switzerland only).
2. CHAIN / DROP: OSM ways that one official lift is drawn as, joined into one lift line (CHAIN), and foreign OSM lifts removed (DROP), before the
   shared build_lifts runs.
Area Builder F, round 1, 7 Dec 2026."""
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


def setup():
    fetch.OVERPASS[:] = FULL
    pistes.build_lifts = build_lifts


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
