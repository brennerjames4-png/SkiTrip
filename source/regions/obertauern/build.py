"""Build Obertauern: build_region.py plus two area-local changes (shared code untouched).

    <python with rasterio> source/regions/obertauern/build.py [--refresh-osm]

1. Zehnerkar gondola: OSM draws it as two ways, valley station to the corner station ("Kurvenstation", no boarding) and corner station to the
   Bergstation. build_lifts would draw the first leg only (top 140 m too low); CHAIN joins them into one lift line.
2. Overpass endpoints: full-planet instances only (the shared list tries overpass.osm.ch second, which holds Switzerland only).
Area Builder F, 7 Dec 2026."""
import sys, pathlib, copy
SLUG = 'obertauern'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']
_lifts = pistes.build_lifts
CHAIN = {23040142: [1528325487]}        # Zehnerkarbahn: valley station -> Kurvenstation, then Kurvenstation -> Bergstation (one official lift)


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
