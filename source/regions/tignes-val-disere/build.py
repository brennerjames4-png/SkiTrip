"""Build Tignes–Val d'Isère: build_region.py plus the two funiculars.

    python3 source/regions/tignes-val-disere/build.py [--refresh-osm]

The shared pipeline asks Overpass for way["aerialway"] only. Tignes' Perce-Neige funicular (Val Claret -> Grande Motte
glacier, the only way up to the glacier) and Val d'Isère's Funival (La Daille -> Bellevarde) are mapped in OSM as
railway=funicular, so build_region.py would leave both out. This wrapper runs build_region.py unchanged, with its ski
query extended by the funicular ways in the area's box: the pieces of each funicular are joined end to end into one way
(Funival is a bridge piece plus a tunnel piece) and tagged aerialway=funicular, which the pipeline already reads as a
gondola-type lift ('g'). Everything else (matching to the official list by OSM id, orientation by official altitude,
validation report, links) is build_region.py's own.

Area Builder workaround, 2 Dec 2026. Delete this file once build_region.py fetches railway=funicular itself (request in
STATUS.md, "Requests for the Lead")."""
import sys, json, pathlib
SLUG = 'tignes-val-disere'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
import build_region as B
from regionkit.fetch import overpass as _overpass

REG = json.loads((HERE / 'region.json').read_text())
# only the funiculars the official lift list names by OSM id (OSM also has a short railway=funicular way 224880916 called
# 'Brévières' in the village, which is not the Brévières gondola and would take its place by name)
OFF_IDS = {int(i) for L in json.loads((HERE / 'research/lifts_official.json').read_text())['lifts'] if L.get('type') == 'funicular'
           for i in ([L.get('osm_id')] + list(L.get('osm_ids') or [])) if i}
bb = REG['bbox']
FQ = f'[out:json][timeout:120][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];way["railway"="funicular"];(._;>;);out body qt;'


def _chain(ways):
    """join ways that share an end node into one node list (keeps the first way's id and tags)"""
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
        w['tags'] = dict(w['tags'], aerialway='funicular')
        data['elements'].append(w)
        print(f"  funicular {w['tags'].get('name')}: OSM {', '.join(str(x['id']) for x in ways)} joined as way {w['id']} ({len(w['nodes'])} nodes)")
    return data, meta


B.overpass = overpass
sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
B.main()
