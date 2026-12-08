"""Point-in-polygon proof of the avalanche region ids for Cortina d'Ampezzo, with the REAL lift and run coordinates (OSM, as built into data.json).

    python3 source/regions/zell-am-see-kaprun/checks/avalanche_proof.py <IT-34.geojson> <IT-32-BZ.geojson>

Polygons: EAWS micro-regions (https://regions.avalanches.org/micro-regions/IT-34_micro-regions.geojson.json and IT-32-BZ_..., CC0 repo https://gitlab.com/eaws/eaws-regions).
Points: both end stations and every vertex of every lift drawn in data.json, and every vertex of every run piece drawn (x, z metres from region.origin -> lat/lon with the
app's own frame, KX = 111320 cos(lat0), KY = 111190). Prints, per region, the lifts and the run vertices, and the closest approach of a lift to another region."""
import json, sys, math, pathlib
H = pathlib.Path(__file__).resolve().parent.parent
polys = []
for fn in sys.argv[1:3]:
    for f in json.load(open(fn))['features']:
        g = f['geometry']; rid = f['properties'].get('id') or f['properties'].get('ID')
        for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]): polys.append((rid, poly))
def inside(pt, ring):
    x, y = pt; c = False; j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i][:2]; xj, yj = ring[j][:2]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        j = i
    return c
def region(lat, lon):
    hit = [rid for rid, poly in polys if inside((lon, lat), poly[0]) and not any(inside((lon, lat), h) for h in poly[1:])]
    return sorted(hit, key=len)[-1] if hit else None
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
reg = json.load(open(H / 'region.json')); o = reg['origin']; kx = 111320 * math.cos(math.radians(o['lat'])); ky = 111190
ll = lambda x, z: (o['lat'] + (-z) / ky, o['lon'] + x / kx)
d = json.load(open(H / 'data.json'))
print('lifts drawn (data.json):', len(d['lifts']), '; run pieces:', len(d['runs']))
byreg, mind = {}, {}
for L in d['lifts']:
    P = L['p']; pts = [ll(P[i], P[i + 1]) for i in range(0, len(P), 2)]
    for lab, (la, lo) in (('bottom', pts[0]), ('top', pts[-1])):
        r = region(la, lo); byreg.setdefault(r, []).append(f"{L.get('no') or ''} {L['n']} ({lab} {la:.4f}, {lo:.4f})".strip())
    for la, lo in pts:
        r = region(la, lo)
        if r is None: continue
        dd = dist_to(r, la, lo); k = f"{L.get('no') or ''} {L['n']}".strip()
        if k not in mind or dd < mind[k][0]: mind[k] = (dd, r)
print('regions holding lift end stations:')
for r, v in sorted(byreg.items(), key=lambda x: str(x[0])): print(' ', r, len(v), '|', '; '.join(v))
cnt, sub = {}, {}
for R in d['runs']:
    P = R['p']
    for i in range(0, len(P), 2):
        r = region(*ll(P[i], P[i + 1])); cnt[r] = cnt.get(r, 0) + 1; sub.setdefault(r, set()).add(R.get('a'))
print('run vertices per region:', cnt)
print('sub-areas of the run pieces per region:', {k: sorted(map(str, v)) for k, v in sub.items()})
print('closest approach of a lift vertex to another region (m), 12 nearest:')
for k, (dd, r) in sorted(mind.items(), key=lambda x: x[1][0])[:12]: print(f'  {k:40s} {dd:7.0f} m  (in {r})')
print('runs with vertices outside the main region (vertices / run length by piece):')
byname = {}
for R in d['runs']:
    P = R['p']; rs = [region(*ll(P[i], P[i + 1])) for i in range(0, len(P), 2)]
    for r in set(rs):
        if r != 'IT-34-BL-02':
            e = byname.setdefault((r, R.get('n') or '(unnamed)'), [0, 0]); e[0] += rs.count(r); e[1] += len(rs)
for (r, n), (a, b) in sorted(byname.items(), key=lambda x: (str(x[0][0]), -x[1][0])): print(f'  {r}: {n}: {a} of {b} vertices')
