"""Build Alpe d'Huez Grand Domaine: build_region.py plus area-local changes.

    <python with rasterio> source/regions/alpe-dhuez/build.py [--refresh-osm]

1. Overpass: one server only (overpass-api.de; the shared list's second entry, overpass.osm.ch, holds Switzerland and its borders only).
   The Lead's rule: no other server on 406/429/502; wait and retry. Take the lock before running (see STATUS.md).
2. Gondolas drawn in 2-3 OSM ways (Huez Express, Alpe Express, Rif Nel, Poutran 1): build_lifts would draw the first way only. CHAIN joins the ways
   end to end (checked in join()), as Ischgl-Samnaun does. Drop once regionkit/pistes.py joins osm_id chains (request in STATUS.md).
3. An OSM aerialway that is no official lift's own osm_id but carries the name of a lift that has one (the 25 m "Pic Blanc" connector between Pic Blanc 1
   and 2) is hidden from lift matching, as in Paradiski.
Further local changes are added below as needed (see NOTES.md, Builder decisions)."""
import sys, pathlib, copy, json
SLUG = 'alpe-dhuez'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

CHAIN = {1453146523: [1453146524, 184653582],    # Huez Express (three ways, Huez village to the resort)
         1454958566: [1454958567, 618246433],    # Alpe Express (three ways)
         184653571: [1453146507, 1453146508],    # Rif Nel (1, the connector, 2)
         23256311: [1453146518]}                 # Poutran 1 + the 25 m connector to the foot of Poutran 2
_lifts = pistes.build_lifts


def join(osm, first, rest):
    w = dict(osm.ways[first]); nodes = list(w['nodes'])
    for i in rest:
        nxt = osm.ways[i]['nodes']
        assert nxt[0] == nodes[-1], f'OSM {i} does not start where the chain from {first} ends'
        nodes += nxt[1:]
    w['nodes'] = nodes
    return w


def build_lifts(osm, fr, ter, official, cfg, patches, log, trains=None):
    view = copy.copy(osm); view.ways = dict(osm.ways)
    for first, rest in CHAIN.items():
        if first in view.ways and all(i in view.ways for i in rest):
            view.ways[first] = join(osm, first, rest)
            for i in rest: del view.ways[i]
            log.append(('lift', 'joined', f"OSM {first} + {', '.join(map(str, rest))}: one lift line (build.py CHAIN)"))
    own = {i for o in official for i in pistes.osm_ids(o)}
    named = {pistes.norm(o['name']) for o in official if pistes.osm_ids(o)}
    for i, w in list(view.ways.items()):
        t = w['tags']
        if t.get('aerialway') and i not in own and pistes.norm(t.get('name')) in named:
            del view.ways[i]
            log.append(('lift', 'name-only', f"OSM {i} {t['aerialway']} '{t.get('name')}': same name as an official lift that has its own OSM way: not that lift, left out"))
    return _lifts(view, fr, ter, official, cfg, patches, log, trains=trains)


def setup():
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter']
    pistes.build_lifts = build_lifts


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
