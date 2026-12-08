"""SLF region check (Builder, read-only): every drawn lift end, run end and hut of data.json against the SLF CAAML region polygons.
    python3 source/regions/verbier-4-vallees/checks/slf_polygon.py <slf.geojson>      (one GET of the public SLF region geojson)"""
import json, sys, math, collections, pathlib
HERE = pathlib.Path(__file__).resolve().parents[1]
g = json.load(open(sys.argv[1])); D = json.loads((HERE / 'data.json').read_text()); reg = json.loads((HERE / 'region.json').read_text())
O = reg['origin']; KX = 111320 * math.cos(math.radians(O['lat'])); KY = 111190
ll = lambda x, z: (O['lat'] - z / KY, O['lon'] + x / KX)
def inside(pt, ring):
    x, y = pt; c = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
def region(la, lo):
    for f in g['features']:
        geo = f['geometry']; polys = geo['coordinates'] if geo['type'] == 'MultiPolygon' else [geo['coordinates']]
        if any(inside((lo, la), p[0]) and not any(inside((lo, la), h) for h in p[1:]) for p in polys):
            return (f['properties'].get('regions') or [{}])[0].get('regionID')
    return None
cnt = collections.Counter(); where = collections.defaultdict(set)
def chk(kind, n, x, z):
    r = region(*ll(x, z)); cnt[r] += 1; where[r].add(f'{kind} {n}')
for l in D['lifts']:
    for x, z in ((l['p'][0], l['p'][1]), (l['p'][-2], l['p'][-1])): chk('lift', l['n'], x, z)
for r in D['runs']:
    for x, z in ((r['p'][0], r['p'][1]), (r['p'][-2], r['p'][-1])): chk('run', r['n'] or '(unnamed)', x, z)
for h in D['huts']: chk('hut', h['n'], h['x'], h['z'])
for t in D['towns']: chk('town', t['n'], t['x'], t['z'])
print(dict(cnt)); print('region.json avalanche:', reg.get('avalanche'))
for r, s in where.items():
    if r not in (reg.get('avalanche') or {}).get('regionIds', []): print('NOT LISTED', r, sorted(s)[:12])
