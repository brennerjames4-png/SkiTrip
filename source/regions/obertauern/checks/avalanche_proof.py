"""Point-in-polygon proof of the avalanche region ids for Obertauern, with the REAL lift and run coordinates (OSM, as built).

    python3 source/regions/obertauern/checks/avalanche_proof.py <AT-05_micro-regions.geojson.json>

Polygons: EAWS micro-regions AT-05 (https://regions.avalanches.org/micro-regions/AT-05_micro-regions.geojson.json, CC0 repo https://gitlab.com/eaws/eaws-regions).
Points: both end stations of every named OSM lift way and every node of every downhill piste way touching the circuit's box (47.232-47.275 N, 13.52-13.59 E), from source/.cache/osm/obertauern-ski-*.json."""
import json, sys, glob, math, pathlib
H = pathlib.Path(__file__).resolve().parent.parent
geo = json.load(open(sys.argv[1]))
polys = []
for f in geo['features']:
    g = f['geometry']; rid = f['properties'].get('id') or f['properties'].get('ID') or f['properties'].get('name')
    for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]): polys.append((rid, poly))
def inside(pt, ring):
    x, y = pt; c = False; j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i][:2]; xj, yj = ring[j][:2]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        j = i
    return c
def region(lat, lon):
    for rid, poly in polys:
        if inside((lon, lat), poly[0]) and not any(inside((lon, lat), h) for h in poly[1:]): return rid
    return None
def dist_to(rid_not, lat, lon):
    best = 1e9
    for rid, poly in polys:
        if rid == rid_not: continue
        r = poly[0]
        for i in range(len(r) - 1):
            ax, ay = (r[i][0] - lon) * 75600, (r[i][1] - lat) * 111200; bx, by = (r[i + 1][0] - lon) * 75600, (r[i + 1][1] - lat) * 111200
            dx, dy = bx - ax, by - ay; t = 0 if dx == dy == 0 else max(0, min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy)))
            best = min(best, math.hypot(ax + t * dx, ay + t * dy))
    return best
d = json.load(open(H / 'data.json'))
osm = json.load(open(glob.glob(str(H.parent.parent / '.cache/osm/obertauern-ski-*.json'))[0]))['data']['elements']
nodes = {e['id']: (e['lat'], e['lon']) for e in osm if e['type'] == 'node'}
ways = {e['id']: e for e in osm if e['type'] == 'way'}
out = {'lifts': {}, 'runs': {}}
lift_ids = {L['osm'] for L in d['lifts'] if L.get('osm')} or None
for e in ways.values():
    t = e.get('tags', {})
    if t.get('aerialway') and t['aerialway'] not in ('station', 'pylon', 'magic_carpet', 'goods') and t.get('name'):
        for n in (e['nodes'][0], e['nodes'][-1]):
            r = region(*nodes[n]); out['lifts'].setdefault((t.get('ref'), t['name'], r), []).append(nodes[n])
run_ids = {e['id'] for e in ways.values() if e.get('tags', {}).get('piste:type') == 'downhill' and any(47.232 <= nodes[n][0] <= 47.275 and 13.52 <= nodes[n][1] <= 13.59 for n in e['nodes'])}   # downhill pistes of the circuit's own box (the OSM query box is wider)
cnt = {}; far = {}
for i in run_ids:
    e = ways.get(i)
    if not e: continue
    for n in e['nodes']:
        r = region(*nodes[n]); cnt[r] = cnt.get(r, 0) + 1
print('regions holding lift end stations:')
byreg = {}
for (ref, name, r), pts in sorted(out['lifts'].items(), key=lambda x: (str(x[0][2]), str(x[0][0]))):
    byreg.setdefault(r, []).append(f'{ref} {name}')
for r, v in byreg.items(): print(' ', r, len(v), '|', '; '.join(v))
print('run nodes per region (kept run ways):', cnt)
# closest approach of any lift end station or run node to another region
mind = {}
for e in ways.values():
    t = e.get('tags', {})
    if e['id'] in run_ids or (t.get('aerialway') and t.get('name') and t['aerialway'] not in ('station', 'pylon', 'magic_carpet', 'goods')):
        for n in e['nodes']:
            la, lo = nodes[n]; r = region(la, lo)
            if r is None: continue
            dd = dist_to(r, la, lo)
            k = (t.get('ref') or '') + ' ' + (t.get('name') or str(e['id']))
            if k not in mind or dd < mind[k][0]: mind[k] = (dd, r)
print('closest approach to another region (m), 10 nearest ways:')
for k, (dd, r) in sorted(mind.items(), key=lambda x: x[1][0])[:10]: print(f'  {k.strip():40s} {dd:7.0f} m  (in {r})')
