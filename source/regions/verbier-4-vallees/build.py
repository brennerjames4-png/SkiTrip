"""Build Verbier 4 Vallées: build_region.py plus area-local changes (shared code untouched).

    <python with rasterio> source/regions/verbier-4-vallees/build.py [--refresh-osm]

1. Overpass: overpass-api.de only (the shared list's second entry, overpass.osm.ch, holds Switzerland and its borders only; this box
   is all Swiss, but the lead's rule is one server and a wait on 406/429/502). Take the lock (build_locked.sh) before running.
2. Lifts drawn in several OSM ways: CHAIN joins the ways end to end (checked in join()), as Alpe d'Huez and Ischgl-Samnaun do.
   Drop once regionkit/pistes.py joins osm_id chains (request in STATUS.md).
Area Builder, 7 Dec 2026."""
import sys, pathlib, copy, json, math
SLUG = 'verbier-4-vallees'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

CHAIN = {}   # first OSM way -> following ways (filled from prep_research.py's CHAIN_WAYS, see below)
try:
    CHAIN = {int(k): v for k, v in json.loads((HERE / 'chain.json').read_text()).items()}
except FileNotFoundError:
    pass
_lifts = pistes.build_lifts


def _m(a, b):
    return math.hypot((a['lat'] - b['lat']) * 111200, (a['lon'] - b['lon']) * 77000)


def join(osm, first, rest):
    """the OSM sections of one lift end to end: each follow-on way is turned so its start is the end nearest the line so far; the gap must be < 60 m
    (Chaux-Express: the two sections are drawn in opposite directions and their middle-station nodes are 30 m apart)"""
    w = dict(osm.ways[first]); nodes = list(w['nodes'])
    for i in rest:
        nxt = list(osm.ways[i]['nodes']); end = osm.nodes[nodes[-1]]
        if _m(end, osm.nodes[nxt[-1]]) < _m(end, osm.nodes[nxt[0]]): nxt.reverse()
        gap = _m(end, osm.nodes[nxt[0]])
        assert gap < 60, f'OSM {i} starts {gap:.0f} m from where the chain from {first} ends'
        nodes += nxt[1:] if nxt[0] == nodes[-1] else nxt
    w['nodes'] = nodes
    return w


def build_lifts(osm, fr, ter, official, cfg, patches, log, trains=None):
    view = copy.copy(osm); view.ways = dict(osm.ways)
    for first, rest in CHAIN.items():
        if first in view.ways and all(i in view.ways for i in rest):
            view.ways[first] = join(osm, first, rest)
            for i in rest: del view.ways[i]
            log.append(('lift', 'joined', f"OSM {first} + {', '.join(map(str, rest))}: one lift line (build.py CHAIN)"))
    return _lifts(view, fr, ter, official, cfg, patches, log, trains=trains)


def setup():
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter']
    pistes.build_lifts = build_lifts


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
