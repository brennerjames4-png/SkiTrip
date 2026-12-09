"""One Overpass query: named food/drink/hut places in the Verbier 4 Vallées box (cached; prep_research.py places() uses it for hut/spot coordinates).
Run under the Overpass lock:  scratchpad/build_locked.sh verbier-4-vallees <python> source/regions/verbier-4-vallees/poi_query.py"""
import sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'pipeline'))
from regionkit.fetch import overpass
Q = ('[out:json][timeout:240][bbox:46.045,7.17,46.215,7.43];(nwr["amenity"~"^(restaurant|bar|pub|cafe|fast_food|nightclub|biergarten)$"]["name"];'
     'nwr["tourism"~"^(alpine_hut|wilderness_hut|chalet|hotel)$"]["name"];nwr["shop"="ski"]["name"];);out center tags;')
d, m = overpass(Q, 'verbier-4-vallees-pois')
print('pois', len(d['elements']), m)
