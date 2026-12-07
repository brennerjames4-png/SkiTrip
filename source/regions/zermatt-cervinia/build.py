"""Build Zermatt-Cervinia: build_region.py with area-local settings (shared code untouched).

    <python with rasterio> source/regions/zermatt-cervinia/build.py [--refresh-osm]

1. Overpass endpoints: full-planet instances only (overpass-api.de, maps.mail.ru, overpass.private.coffee); the shared list tries
   overpass.osm.ch second, which holds Switzerland and its borders only, and a partial reply is cached as complete (this area
   crosses the border, so the Italian half would be missing).
2. Two-section gondola Kumme: CHAIN joins the two OSM ways (as Ischgl-Samnaun's build.py does); drop when regionkit/pistes.py joins osm_id chains.
Area Builder, 7 Dec 2026."""
import sys, pathlib, copy
SLUG = 'zermatt-cervinia'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']


_lifts = pistes.build_lifts
CHAIN = {660153038: [903540908]}      # Kumme gondola: two OSM sections that share the middle-station node


def join(osm, first, rest):
    w = dict(osm.ways[first]); nodes = list(w['nodes'])
    for i in rest:
        nxt = osm.ways[i]['nodes']
        assert nxt[0] == nodes[-1], f'OSM {i} does not start where the chain from {first} ends'
        nodes += nxt[1:]
    w['nodes'] = nodes
    return w


def build_lifts(osm, fr, ter, official, cfg, patches, log, *args, **kw):
    view = copy.copy(osm); view.ways = dict(osm.ways)
    for first, rest in CHAIN.items():
        if first in view.ways and all(i in view.ways for i in rest):
            view.ways[first] = join(osm, first, rest)
            for i in rest: del view.ways[i]
            log.append(('lift', 'joined', f"OSM {first} + {', '.join(map(str, rest))}: one lift line (build.py CHAIN)"))
    return _lifts(view, fr, ter, official, cfg, patches, log, *args, **kw)


def setup():
    fetch.OVERPASS[:] = FULL
    pistes.build_lifts = build_lifts


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
