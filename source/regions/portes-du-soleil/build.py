"""Build Les Portes du Soleil: build_region.py plus two area-local changes to what it reads.

    <python with rasterio> source/regions/portes-du-soleil/build.py [--refresh-osm]

1. Overpass endpoints. The shared list tries overpass.osm.ch second. That instance holds Switzerland and its borders only:
   for this box it answers with the Swiss side and Châtel but nothing west of about 6.69 E (no Les Gets, half of Morzine),
   and a non-empty reply is cached as if it were complete. Here only full-planet instances are used (overpass-api.de,
   then maps.mail.ru, then overpass.private.coffee), for the ski query and the village queries alike.

2. "Other" lines on the official list. The research keeps 39 slope rows that are not runs (snow parks, boardercross,
   snowcross, sledging areas, touring routes, night-skiing lines, a fun slope) with status "other" and no colour.
   build_region.py's run index counts every row that is not obsolete, so they would be "official runs missing from OSM"
   and could take the name of an OSM way. Here they are left out of the run index only; the research file keeps them, and
   OSM ways with those names stay on the map with their OSM colour (as any piste not on the official list does).
   The run index's name table is also left empty: OSM ways are matched to official runs by the osm_ids that prep_research.py
   assign_runs writes (resort-aware, checks/run_assign.txt) and by Swiss run number, never by name alone. build_runs' name
   and prefix match works across the whole area and gave Les Gets runs (Marmotte, Ourson, Mélèzes, Le Lac, Les Lanches)
   the official rows, colours and sub-areas of same-named runs in Châtel, La Chapelle, Avoriaz and Morzine.

3. Lift lines. build_lifts walks the OSM ways by id and takes the first that matches an official lift by osm_id, ref or name;
   a later way for the same lift is a "duplicate" and left out. Two things go wrong here:
   - Corbeau: the research gives the Morgins chair its OSM way (24898742), but a Châtel platter also tagged "Corbeau"
     (24898740, a lower id) matches by name first, so the platter was drawn as the Morgins chair. Here, an aerialway that is
     no official lift's own osm_id but carries the name of a lift that has one is hidden from lift matching (logged).
   - Dromonts 1 and 2 (Avoriaz) are each three OSM ways end to end; only the first, about 250 of about 400 m, was drawn. CHAIN
     joins the follow-on ways onto the research's way (they share end nodes; checked in join()).
   build_lifts gets a copy of the OSM index with those ways changed; runs and everything else read the original.

4. Walk links in the villages. research/transport.json has bus lines but no stops, times or lift_access, so build_region.py makes
   no links and every lift bottom more than 150 m from the next is cut off: Morzine (Pleney side vs Super Morzine), Les Gets
   (Chavannes vs Mont-Chéry), Morgins (Corbeau and the beginner lifts vs the Morgins chair) and Châtel (Petit-Châtel) were
   islands for the route planner (checks/islands.txt). WALK adds a walk link (roads.json links, kind walk; the app times it
   at distance / 1.1 m/s + 30 s) between named lift bottoms in the same village box, 150 m to build.json walkLinkM apart
   (checked here; a pair that fails is logged and left out). No bus link is made: the research has no stops or times.

Area Builder, 3 Dec 2026. Drop 2 once regionkit/pistes.py skips status "other", and 3 once build_lifts prefers an official
osm_id over a name match and joins osm_ids chains (requests in STATUS.md, "Builder")."""
import sys, pathlib, copy, json, math
SLUG = 'portes-du-soleil'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes, places
from regionkit.geo import Frame

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']
_index = pistes._official_index
_lifts = pistes.build_lifts
_links = places.links
WALK = [('Du Pleney', 'Super', 'Morzine'),                   # Pleney gondola <-> Super Morzine gondola
        ('Chavannes', 'Mont-Chéry gondola', 'Les Gets'),
        ('Morgins', 'Corbeau', 'Morgins'), ('Morgins', 'Geant', 'Morgins'),
        ('Baby Planachaux', 'Marcheuson', None)]             # no village box: same plateau, bottoms within 40 m height
# De Barbossine - Petit-Châtel removed after VERIFY.md: 727 m and 230 m down beside the chair, no piste (4 Dec 2026)
CHAIN = {317027129: [704966470, 704966473],   # Dromonts 1
         30685905: [704966471, 704966472]}    # Dromonts 2


def official_index(runs_doc):
    cur, alias, numbered = _index(dict(runs_doc, runs=[r for r in runs_doc['runs'] if r.get('status') != 'other']))
    return cur, {}, numbered


def join(osm, first, rest):
    w = dict(osm.ways[first]); nodes = list(w['nodes'])
    for i in rest:
        nxt = osm.ways[i]['nodes']
        assert nxt[0] == nodes[-1], f'OSM {i} does not start where the chain from {first} ends'
        nodes += nxt[1:]
    w['nodes'] = nodes
    return w


def build_lifts(osm, fr, ter, official, cfg, patches, log):
    own = {i for o in official for i in pistes.osm_ids(o)}
    named = {pistes.norm(o['name']) for o in official if pistes.osm_ids(o)}
    view = copy.copy(osm); view.ways = dict(osm.ways)
    for first, rest in CHAIN.items():
        if first in view.ways and all(i in view.ways for i in rest):
            view.ways[first] = join(osm, first, rest)
            for i in rest: del view.ways[i]
            log.append(('lift', 'joined', f"OSM {first} + {', '.join(map(str, rest))}: one lift line (build.py CHAIN)"))
    for i, w in list(view.ways.items()):
        t = w['tags']
        if t.get('aerialway') and i not in own and pistes.norm(t.get('name')) in named:
            del view.ways[i]
            log.append(('lift', 'name-only', f"OSM {i} {t['aerialway']} '{t.get('name')}': same name as an official lift that has its own OSM way: not that lift, left out"))
    return _lifts(view, fr, ter, official, cfg, patches, log)


def links(transport, lifts, cfg, log):
    out, sus = _links(transport, lifts, cfg, log)
    reg = json.loads((HERE / 'region.json').read_text()); fr = Frame(reg, cfg['step'])
    box = {v['n']: v['box'] for v in cfg['villages']}; by = {L['n']: L for L in lifts}
    def inbox(L, b):
        la, lo = fr.ll(L['p'][0], -L['p'][1]); return b[0] - .004 <= la <= b[2] + .004 and b[1] - .006 <= lo <= b[3] + .006
    for a, b, v in WALK:
        A, B = by.get(a), by.get(b)
        d = math.dist(A['p'][:2], B['p'][:2]) if A and B else None
        flat = v is None and A and B and abs(A.get('zb', 0) - B.get('zb', 999)) < 40
        if d is None or not (150 < d <= cfg.get('walkLinkM', 1200)) or not (flat or (v and inbox(A, box[v]) and inbox(B, box[v]))):
            log.append(('transport', 'walk', f'WALK {a} - {b} ({v}): not both drawn, in the village box and 150 m to walkLinkM apart: left out')); continue
        out.append(dict(a=a, b=b, kind='walk'))
        log.append(('transport', 'walk', f'{a} - {b} ({v}, {d:.0f} m): walk link between the bottom stations (build.py WALK)'))
    return out, sus


def setup():
    fetch.OVERPASS[:] = FULL
    pistes._official_index = official_index
    pistes.build_lifts = build_lifts
    places.links = links


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
