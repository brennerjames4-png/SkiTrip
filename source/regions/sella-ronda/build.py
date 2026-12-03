"""Build Sella Ronda: build_region.py plus two area-local fixes to the OSM data it reads.

    python3 source/regions/sella-ronda/build.py [--refresh-osm]

1. Funiculars. The shared pipeline asks Overpass for way["aerialway"] only. Sella's two funiculars (Ferata Gran Risa in
   La Villa and Gherdëina Ronda in Selva) are mapped in OSM as railway=funicular, so build_region.py would leave them out.
   As in Tignes' build.py, the funicular ways in the box are fetched too, the pieces of each are joined end to end and
   tagged aerialway=funicular (read by the pipeline as a gondola-type lift, 'g'). Only ways the official lift list names
   by osm_id are added.
2. Lift numbers repeat across the four valleys (Val Gardena, Alta Badia, Arabba-Marmolada and Val di Fassa each number
   their own lifts: there are four lifts "5"). build_region.py matches an OSM lift by OSM id, then by its ref, then by
   name, and its number table keeps one lift per number, so an OSM ref would pick a lift in the wrong valley. Every official
   lift carries its OSM way id (research/lifts_official.json osm_id, see builder_edits there), so the ref tag of OSM
   aerialways is dropped here and lifts match by OSM id (then name). The official numbers stay in the data.

Everything else (orientation by official altitude, runs, validation report, links) is build_region.py's own.
Area Builder workaround, 3 Dec 2026. Drop part 1 once build_region.py fetches railway=funicular itself, and part 2 once
its lift matching can key numbers by valley (requests in STATUS.md, "Builder")."""
import sys, json, pathlib
SLUG = 'sella-ronda'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
import build_region as B
from regionkit.fetch import overpass as _overpass

REG = json.loads((HERE / 'region.json').read_text())
LIFTS = json.loads((HERE / 'research/lifts_official.json').read_text())['lifts']
OFF_IDS = {int(i) for L in LIFTS if L.get('type') == 'funicular' for i in ([L.get('osm_id')] + list(L.get('osm_ids') or [])) if i}
bb = REG['bbox']
FQ = f'[out:json][timeout:120][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];way["railway"="funicular"];(._;>;);out body qt;'


def _chain(ways):
    """join ways that share an end node into one node list (keeps the longest way's id and tags)"""
    ways = sorted(ways, key=lambda w: -len(w['nodes']))
    base = dict(ways[0]); nodes = list(base['nodes']); rest = ways[1:]
    while rest:
        for w in rest:
            n = w['nodes']
            if nodes[-1] == n[0]: nodes += n[1:]
            elif nodes[-1] == n[-1]: nodes += n[::-1][1:]
            elif nodes[0] == n[-1]: nodes = n + nodes[1:]
            elif nodes[0] == n[0]: nodes = n[::-1] + nodes[1:]
            else: continue
            rest.remove(w); break
        else:
            break
    base['nodes'] = nodes
    return base


def overpass(q, name, refresh=False):
    data, meta = _overpass(q, name, refresh)
    if not name.endswith('-ski'): return data, meta
    nref = 0
    for e in data['elements']:
        t = e.get('tags') or {}
        if e['type'] == 'way' and t.get('aerialway') and 'ref' in t:
            e['tags'] = {k: v for k, v in t.items() if k != 'ref'}; nref += 1
    print(f'  {nref} OSM aerialway refs dropped (lift numbers repeat across the valleys; lifts match by OSM id)')
    fd, _ = _overpass(FQ, f'{SLUG}-funicular', refresh)
    have = {(e['type'], e['id']) for e in data['elements']}
    groups = {}
    for e in fd['elements']:
        if e['type'] == 'way': groups.setdefault(e['tags'].get('name') or e['id'], []).append(e)
        elif (e['type'], e['id']) not in have: data['elements'].append(e)
    for ways in groups.values():
        if not OFF_IDS & {x['id'] for x in ways}:
            print(f"  funicular {ways[0]['tags'].get('name')}: OSM {', '.join(str(x['id']) for x in ways)} not an official lift: left out")
            continue
        w = _chain(ways)
        w['tags'] = {k: v for k, v in dict(w['tags'], aerialway='funicular').items() if k != 'ref'}
        data['elements'].append(w)
        print(f"  funicular {w['tags'].get('name')}: OSM {', '.join(str(x['id']) for x in ways)} joined as way {w['id']} ({len(w['nodes'])} nodes)")
    return data, meta


B.overpass = overpass
sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
B.main()
