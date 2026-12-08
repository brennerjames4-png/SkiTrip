"""Area-local extra Overpass query for Bansko (cached in source/.cache/osm/). Run under the Overpass lock:
    build_locked.sh bansko <python> source/regions/bansko/osm_extra.py
bansko-skiroad: the member ways of OSM relation 12734496 (downhill route ref 1 = the operator's Ski road No. 1). Most members carry no piste:type, so the
main query (way["piste:type"]) does not return them; build.py adds them as pieces of Ski road No. 1."""
import sys, pathlib, json
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'pipeline'))
from regionkit import fetch
from regionkit.fetch import overpass
fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter']
q = '[out:json][timeout:120];relation(12734496);way(r);(._;>;);out body qt;'
d, m = overpass(q, 'bansko-skiroad', '--refresh-osm' in sys.argv)
nodes = {e['id']: e for e in d['elements'] if e['type'] == 'node'}
print('elements', len(d['elements']), m['endpoint'])
for e in d['elements']:
    if e['type'] == 'way':
        g = [nodes[i] for i in e['nodes'] if i in nodes]
        print('way', e['id'], e['tags'], len(g), (g[0]['lat'], g[0]['lon']), (g[-1]['lat'], g[-1]['lon']))
