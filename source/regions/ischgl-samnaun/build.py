"""Build Ischgl-Samnaun: build_region.py plus two area-local changes (shared code untouched).

    <python with rasterio> source/regions/ischgl-samnaun/build.py [--refresh-osm]

1. Overpass endpoints: full-planet instances only (overpass-api.de, maps.mail.ru, overpass.private.coffee). The shared list
   tries overpass.osm.ch second, which holds Switzerland and its borders only, and a partial reply is cached as complete.
2. Two-section gondolas. OSM draws the Silvrettabahn (A1) as "Silvrettabahn I" + "Silvrettabahn II" and the Fimbabahn (A3) as
   "Fimbabahn I" + "Fimbabahn II" (valley - middle station - Idalp). build_lifts takes the first way and drops the second as
   a duplicate, so A1 ended at the middle station (1678 m, official top 2321 m) and A3 began there (1625 m, official base
   1371 m). CHAIN joins the two ways of each (they share the middle-station node; checked in join()).
3. Bus link label: the shared code puts one line's name on a link; here it names both Ischgl Weiler timetables (Verifier D4).
Area Builder, 7 Dec 2026. Drop 2 once regionkit/pistes.py joins osm_id chains (request in STATUS.md)."""
import sys, pathlib, copy
SLUG = 'ischgl-samnaun'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes, places

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']
_lifts = pistes.build_lifts
_links = places.links
BUS_LABEL = ('Ischgl Weiler ski bus, 2026/27 timetables (stand 1 Oct 2026): Piel - Mathon - Ischgl and Ischgl - Mathon - Piel, '
             'the ride time is the shorter of the two')
CHAIN = {22995030: [1547810965],    # A1 Silvrettabahn I + II
         1547810647: [22995063]}    # A3 Fimbabahn I + II


def join(osm, first, rest):
    w = dict(osm.ways[first]); nodes = list(w['nodes'])
    for i in rest:
        nxt = osm.ways[i]['nodes']
        assert nxt[0] == nodes[-1], f'OSM {i} does not start where the chain from {first} ends'
        nodes += nxt[1:]
    w['nodes'] = nodes
    return w


def build_lifts(osm, fr, ter, official, cfg, patches, log):
    view = copy.copy(osm); view.ways = dict(osm.ways)
    for first, rest in CHAIN.items():
        if first in view.ways and all(i in view.ways for i in rest):
            view.ways[first] = join(osm, first, rest)
            for i in rest: del view.ways[i]
            log.append(('lift', 'joined', f"OSM {first} + {', '.join(map(str, rest))}: one lift line (build.py CHAIN)"))
    return _lifts(view, fr, ter, official, cfg, patches, log)


def links(transport, lifts, cfg, log):
    out, sus = _links(transport, lifts, cfg, log)
    for l in out:                       # the shared code names one line; the time comes from both directions' tables
        if l.get('kind') == 'bus' and 'Piel' in (l.get('line') or ''): l['line'] = BUS_LABEL
    return out, sus


def setup():
    fetch.OVERPASS[:] = FULL
    places.links = links
    pistes.build_lifts = build_lifts


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
