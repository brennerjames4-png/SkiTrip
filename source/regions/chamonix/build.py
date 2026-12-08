"""Build Chamonix: build_region.py plus area-local changes.

    <python with rasterio> source/regions/chamonix/build.py [--refresh-osm]

1. Overpass: one server only (overpass-api.de), under the Lead's lock (see STATUS.md); wait and retry on 406/429/502.
2. CHAIN: lifts drawn in several OSM ways are joined end to end here (as Alpe d'Huez / Ischgl do) until regionkit/pistes.py joins osm_id chains
   (shared-code request in STATUS.md). Filled in as the OSM answer shows them (see NOTES.md, Builder decisions).
3. An OSM aerialway that is no official lift's own osm_id but carries the name of a lift that has one is hidden from lift matching (as in Paradiski)."""
import sys, pathlib, copy, json
SLUG = 'chamonix'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

CHAIN = {}     # first OSM way id -> [following way ids]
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


# OSM pistes of neighbouring ski areas inside the terrain box: Plaine Joux (Passy), Les Marecottes / Salvan side (Switzerland, north-west corner), and the
# Saint-Gervais side west of the Prarion ridge (Lead's scope decision: Les Houches lift-linked area only). A piste way is dropped when its middle point is in a box.
EXCLUDE = [('Plaine Joux (Passy)', 45.935, 6.60, 45.975, 6.82), ('north-west corner (Vallee du Trient / Salvan side)', 46.0, 6.60, 46.07, 6.88),
           ('Saint-Gervais side, west of the Prarion ridge', 45.86, 6.60, 45.91, 6.7495)]
# off-piste or ski-touring routes that OSM tags as pistes: not runs on this map (Verifier defect 1, 8 Dec 2026; research/runs_official.json scope:
# the Vallee Blanche is off-piste, Point de Vue is a ski-touring route)
OFFPISTE_NAMES = {'vallée blanche classique', 'la vraie vallée blanche', 'la vallée noire', 'moyen envers du plan', 'grand envers du plan',
                  'petit envers du plan', 'les pentes du rognon', 'james bond track', "arête équipée de l'aiguille du midi", 'point de vue',
                  'point de vue (sometimes groomed)',
                  # Grands Montets off-piste itineraries, none on the official run list (Lead, 8 Dec 2026)
                  'pas du chevre', 'pas du chèvre', 'combe des amethystes', 'combe des améthystes', 'la face', 'couloir de poubelle'}
_runs = pistes.build_runs


def build_runs(osm, fr, ter, runs_doc, lifts, cfg, scheme, patches, log):
    view = copy.copy(osm); view.ways = {}
    n = {x[0]: 0 for x in EXCLUDE}; off = 0
    for i, w in osm.ways.items():
        if w['tags'].get('piste:type') and (w['tags'].get('name') or '').strip().lower() in OFFPISTE_NAMES:
            off += 1; log.append(('run', 'offpiste', f"OSM {i} '{w['tags'].get('name')}' is an off-piste or ski-touring route: not a run on this map (build.py OFFPISTE_NAMES)")); continue
        if w['tags'].get('piste:type'):
            c = osm.coords(w)
            if c:
                la, lo = c[len(c) // 2]
                hit = next((x for x in EXCLUDE if x[1] <= la <= x[3] and x[2] <= lo <= x[4]), None)
                if hit: n[hit[0]] += 1; continue
        view.ways[i] = w
    for k, v in n.items(): log.append(('run', 'excluded', f'{v} OSM piste ways with their middle point in the box "{k}" are another ski area: left out (build.py EXCLUDE)'))
    return _runs(view, fr, ter, runs_doc, lifts, cfg, scheme, patches, log)


def setup():
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter']
    pistes.build_lifts = build_lifts
    pistes.build_runs = build_runs


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
