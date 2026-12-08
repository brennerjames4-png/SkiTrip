"""One Overpass query: named food, drink, hut and ski places in the Bansko box (cached; prep_research.py places() uses it for hut/spot coordinates).
Run under the Overpass lock:  scratchpad/build_locked.sh bansko <python> source/regions/bansko/poi_query.py"""
import sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'pipeline'))
from regionkit.fetch import overpass, OVERPASS
OVERPASS[:] = ['https://overpass-api.de/api/interpreter']
Q = ('[out:json][timeout:240][bbox:41.735,23.375,41.855,23.52];(nwr["amenity"~"^(restaurant|bar|pub|cafe|fast_food|nightclub|biergarten|casino)$"]["name"];'
     'nwr["tourism"~"^(alpine_hut|wilderness_hut|chalet)$"]["name"];nwr["leisure"="casino"]["name"];nwr["shop"="ski"]["name"];);out center tags;')
d, m = overpass(Q, 'bansko-pois')
print('pois', len(d['elements']), m)
