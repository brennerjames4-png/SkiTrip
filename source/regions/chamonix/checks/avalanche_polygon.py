"""Avalanche region check (Builder, read-only): every drawn lift station, run end, hut and town of data.json against the EAWS micro-region
polygons of France and Switzerland (one GET each, 7 Dec 2026):
  https://regions.avalanches.org/micro-regions/FR_micro-regions.geojson.json
  https://regions.avalanches.org/micro-regions/CH_micro-regions.geojson.json
    python3 source/regions/chamonix/checks/avalanche_polygon.py <FR.geojson> <CH.geojson>
Result: which region id each point falls in; anything not FR-03 is listed (the Balme / Col de Balme question: is any lift or run end in Switzerland?)."""
import json, sys, math, collections, pathlib
HERE = pathlib.Path(__file__).resolve().parents[1]
G = [json.load(open(p)) for p in sys.argv[1:3]]
D = json.loads((HERE / 'data.json').read_text()); reg = json.loads((HERE / 'region.json').read_text())
O = reg['origin']; KX = 111320 * math.cos(math.radians(O['lat'])); KY = 111190
ll = lambda x, z: (O['lat'] - z / KY, O['lon'] + x / KX)
def inside(pt, ring):
    x, y = pt; c = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
def region(la, lo):
    for g in G:
        for f in g['features']:
            geo = f['geometry']; polys = geo['coordinates'] if geo['type'] == 'MultiPolygon' else [geo['coordinates']]
            if any(inside((lo, la), p[0]) and not any(inside((lo, la), h) for h in p[1:]) for p in polys): return f['properties']['id']
    return None
cnt = collections.Counter(); out = []
def chk(kind, n, x, z):
    la, lo = ll(x, z); r = region(la, lo); cnt[(kind.split()[0], r)] += 1
    if r != 'FR-03': out.append(f'{kind} {n}: {r} ({la:.4f} N {lo:.4f} E)')
for l in D['lifts']:
    p = l['p']; chk('lift bottom', l['n'], p[0], p[1]); chk('lift top', l['n'], p[-2], p[-1])
for r in D['runs']:
    p = r['p']; chk('run top', r['n'], p[0], p[1]); chk('run bottom', r['n'], p[-2], p[-1])
    for i in range(2, len(p) - 2, 2):                     # every vertex: a run may cross the border between its ends
        la, lo = ll(p[i], p[i + 1])
        if region(la, lo) != 'FR-03': out.append(f'run vertex {r["n"]}: {region(la, lo)} ({la:.4f} N {lo:.4f} E)'); break
for h in D['huts']: chk('hut', h['n'], h['x'], h['z'])
for t in D['towns']: chk('town', t['n'], t['x'], t['z'])
print(dict(cnt)); print('\n'.join(sorted(set(out))) or 'all inside FR-03')
