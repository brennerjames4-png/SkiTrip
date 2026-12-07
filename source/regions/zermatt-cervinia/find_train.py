"""Pick the OSM ways of ONE track of the Gornergrat rack railway for build.json trainWays (Area Builder, 7 Dec 2026).
One cached Overpass query (railway=narrow_gauge ways near the line); ways with a `service` tag (sidings, yards, spurs, crossovers) are
dropped; the shortest path through the rest from the way nearest Zermatt GGB station to the way nearest the Gornergrat terminus takes
one side of every passing loop. Prints the ids and what was dropped. Result is copied into build.json by hand (checked by build_region)."""
import sys, pathlib, heapq, math, json
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch
fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
q = '[out:json][timeout:120];way["railway"~"^(narrow_gauge|rack)$"](45.975,7.735,46.03,7.79);out body;>;out skel qt;'
data, meta = fetch.overpass(q, 'zermatt-cervinia-ggb-ways')
nodes = {e['id']: e for e in data['elements'] if e['type'] == 'node'}
ways = [e for e in data['elements'] if e['type'] == 'way']
print(len(ways), 'ways', meta['endpoint'], meta['osm_base'])
def xy(n): return ((n['lat'] - 46) * 111000, (n['lon'] - 7.75) * 77000)
START, END = (46.02394, 7.74867), (45.98332, 7.78220)
def d(a, b): return math.hypot((a[0] - b[0]) * 111000, (a[1] - b[1]) * 77000)
keep = [w for w in ways if 'service' not in w.get('tags', {}) and not w['tags'].get('tunnel') == 'building_passage']
drop = [w['id'] for w in ways if w not in keep]
print('dropped (service tagged):', drop)
adj = {}
for w in keep:
    ns = w['nodes']; L = sum(math.dist(xy(nodes[a]), xy(nodes[b])) for a, b in zip(ns, ns[1:]))
    for i in (0, -1):
        adj.setdefault(ns[i], []).append((ns[-1 - i if i == 0 else 0], L, w['id']))
def near(pt):
    return min(adj, key=lambda n: d((nodes[n]['lat'], nodes[n]['lon']), pt))
s, t = near(START), near(END)
print('start node', s, d((nodes[s]['lat'], nodes[s]['lon']), START), 'm from GGB; end node', t, d((nodes[t]['lat'], nodes[t]['lon']), END), 'm from terminus')
dist, prev, pq = {s: 0}, {}, [(0, s)]
while pq:
    c, u = heapq.heappop(pq)
    if u == t: break
    if c > dist.get(u, 1e18): continue
    for v, L, wid in adj.get(u, []):
        if c + L < dist.get(v, 1e18): dist[v] = c + L; prev[v] = (u, wid); heapq.heappush(pq, (c + L, v))
path, u = [], t
while u != s:
    u, wid = prev[u][0], prev[u][1]; path.append(wid)
path.reverse()
print(len(path), 'ways, track length', round(dist[t]), 'm')
print(json.dumps(path))
