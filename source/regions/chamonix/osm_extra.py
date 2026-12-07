"""Area-local extra Overpass queries for Chamonix (cached in source/.cache/osm/). Run under the Overpass lock:
    build_locked.sh chamonix <python> source/regions/chamonix/osm_extra.py
1. chamonix-pois: named restaurants, bars, pubs, cafes, clubs, alpine huts in the box (centre points), used by prep_research.py for hut and spot coordinates.
2. chamonix-rail: rack / narrow-gauge railway ways around Chamonix and Montenvers (the Montenvers rack railway is drawn as railway, not aerialway).
3. chamonix-lh: aerialway ways and named pistes of the Prarion / Bellevue / Col de Voza side with a wide west edge, to see what lies west of the box."""
import sys, pathlib, json
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'pipeline'))
from regionkit import fetch
from regionkit.fetch import overpass
fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter']
S, W, N, E = 45.865, 6.74, 46.06, 6.99
q = (f'[out:json][timeout:240][bbox:{S},{W},{N},{E}];(nwr["name"]["amenity"~"^(restaurant|bar|pub|cafe|nightclub|fast_food|biergarten)$"];'
     'nwr["name"]["tourism"~"^(alpine_hut|wilderness_hut|chalet)$"];);out center tags;')
d, m = overpass(q, 'chamonix-pois', '--refresh-osm' in sys.argv)
print('pois', len(d['elements']), m['endpoint'])
q = '[out:json][timeout:120][bbox:45.905,6.855,45.945,6.935];(way["railway"~"^(rack|narrow_gauge|funicular)$"];way["railway:rack"];);out tags geom;'
d, m = overpass(q, 'chamonix-rail', '--refresh-osm' in sys.argv)
for e in d['elements']:
    g = e.get('geometry') or []
    print('rail', e['id'], e['tags'].get('railway'), e['tags'].get('name'), e['tags'].get('railway:rack'), len(g), g[0] if g else None, g[-1] if g else None)
