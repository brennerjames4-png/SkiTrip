"""Build Mayrhofen: build_region.py plus one area-local change (shared code untouched).

    <python with rasterio> source/regions/mayrhofen/build.py [--refresh-osm]

2. Möslbahn: OSM draws it as "Möslbahn I" + "Möslbahn II"; build_lifts would draw the first section only. CHAIN joins them.
1. Overpass endpoints: full-planet instances only (overpass-api.de, maps.mail.ru, overpass.private.coffee). The shared list tries
   overpass.osm.ch second, which holds Switzerland and its borders only, and an empty or partial reply is cached as complete.
3. EXTRA_WALKS: two practice drags (Kinderland Horberg, Hinteranger) have a bottom station nothing reaches; a walk link each.
Area Builder, 7 Dec 2026."""
import sys, pathlib, copy
SLUG = 'mayrhofen'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
import math
from regionkit import fetch, pistes, places

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']


_lifts = pistes.build_lifts
_links = places.links
# practice drags whose bottom station nothing reaches (OSM: 230 m and 450 m from the valley station of the same village): a walk link
# to the valley station of the neighbouring gondola, so the router can ride them (the shared link builder only links lifts named in transport.json lift_access)
EXTRA_WALKS = [('Horbergbahn', 'Kinderland Horberg'), ('Eggalm', 'Hinteranger')]
CHAIN = {1547790150: [655440326]}        # Moeslbahn I + II (valley - middle station - top), one official lift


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


def links(transport, lifts, cfg, log):
    out, sus = _links(transport, lifts, cfg, log)
    at = {L['n']: (L['p'][0], L['p'][1]) for L in lifts}
    for a, b in EXTRA_WALKS:
        if a in at and b in at:
            d = math.dist(at[a], at[b])
            if d <= 600:
                out.append(dict(a=a, b=b, kind='walk'))
                log.append(('transport', 'walk', f'{b}: bottom station {d:.0f} m from {a} (OSM), walk link added by build.py EXTRA_WALKS: nothing else reaches it'))
    return out, sus


def setup():
    fetch.OVERPASS[:] = FULL
    pistes.build_lifts = build_lifts
    places.links = links


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
