"""Point-in-polygon proof of the avalanche region ids for Soelden, with the REAL lift and run coordinates (OSM, as built).

    python3 source/regions/soelden/checks/avalanche_proof.py <AT-07.geojson>

Polygons: EAWS micro-regions (https://gitlab.com/eaws/eaws-regions/-/raw/master/public/micro-regions/AT-07_micro-regions.geojson.json, CC0 repo https://gitlab.com/eaws/eaws-regions; Sölden is wholly in Tirol, so only AT-07 is read).
Points: both end stations of every OSM lift way the build drew (data.json lifts carry the OSM way id; official names) and every node of every downhill piste way
drawn in the area (data.json run pieces), from source/.cache/osm/soelden-ski-*.json. Prints, per region, the lifts and the run nodes; and the closest approach to another region."""
import json, sys, glob, math, pathlib
H = pathlib.Path(__file__).resolve().parent.parent
polys = []
for fn in sys.argv[1:2]:
    for f in json.load(open(fn))['features']:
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
    hit = [rid for rid, poly in polys if inside((lon, lat), poly[0]) and not any(inside((lon, lat), h) for h in poly[1:])]
    return sorted(hit, key=len)[-1] if hit else None      # the micro-region (longest id) when a parent shape also matches
def dist_to(rid_not, lat, lon):
    best = 1e9
    for rid, poly in polys:
        if rid == rid_not or rid_not.startswith(rid + '-') or rid.startswith(rid_not + '-'): continue
        r = poly[0]
        for i in range(len(r) - 1):
            ax, ay = (r[i][0] - lon) * 75600, (r[i][1] - lat) * 111200; bx, by = (r[i + 1][0] - lon) * 75600, (r[i + 1][1] - lat) * 111200
            dx, dy = bx - ax, by - ay; t = 0 if dx == dy == 0 else max(0, min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy)))
            best = min(best, math.hypot(ax + t * dx, ay + t * dy))
    return best
d = json.load(open(H / 'data.json'))
osm = json.load(open(sorted(glob.glob(str(H.parent.parent / '.cache/osm/soelden-ski-*.json')))[-1]))['data']['elements']
nodes = {e['id']: (e['lat'], e['lon']) for e in osm if e['type'] == 'node'}
ways = {e['id']: e for e in osm if e['type'] == 'way'}
import re, unicodedata
def norm(x):
    x = unicodedata.normalize('NFKD', str(x or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', x).strip()
lo = json.load(open(H / 'research/lifts_official.json'))['lifts']
by_nm = {norm(L['n']): L for L in d['lifts']}
by_id = {o['osm_id']: by_nm[norm(o['name'])] for o in lo if o.get('osm_id') and norm(o['name']) in by_nm}
lift_osm = {}
for e in ways.values():
    t = e.get('tags', {})
    if t.get('aerialway') and t['aerialway'] not in ('station', 'pylon', 'magic_carpet', 'goods', 'proposed', 'explosive') and not (t.get('name') or '').startswith('(Projekt)'):
        L = by_id.get(e['id']) or by_nm.get(norm(t.get('name')))
        if L: lift_osm[e['id']] = L
# Rotkoglbahn: OSM draws two gondola sections (Rotkogl I 1547800361 is in by_id, Rotkogl II 30247801 is the chained second section)
lift_osm[30247801] = by_nm['rotkoglbahn']
# Zentrum Shuttle: OSM railway=funicular way 197790814 (build.py FUNI), end nodes below
FUNI = {'bottom': (46.9657038, 11.006632), 'top': (46.9639648, 11.0048073)}
print('lifts drawn (data.json):', len(d['lifts']), '; OSM lift ways matched by official name or OSM id:', len(lift_osm), '(+ the funicular)')
byreg, ends = {}, {}
for oid, L in lift_osm.items():
    e = ways.get(oid)
    if not e: continue
    for lab, n in (('bottom', e['nodes'][0]), ('top', e['nodes'][-1])):
        la, lo = nodes[n]; r = region(la, lo); byreg.setdefault(r, []).append(f"{L.get('no') or ''} {L['n']} ({lab} {la:.4f}, {lo:.4f})")
for lab, (la, lo_) in FUNI.items():
    r = region(la, lo_); byreg.setdefault(r, []).append(f"Zentrum Shuttle (funicular, {lab} {la:.4f}, {lo_:.4f})")
print('regions holding lift end stations:')
for r, v in sorted(byreg.items(), key=lambda x: str(x[0])): print(' ', r, len(v), '|', '; '.join(v))
cnt = {}
removed = {r['osm'] for r in json.load(open(H / 'patches.json'))['removeRuns']}
frame = json.load(open(H / 'region.json'))['bbox']
run_osm = {i for i, e in ways.items() if e.get('tags', {}).get('piste:type') in ('downhill', 'snow_park', 'connection') and i not in removed
           and any(frame['s'] <= nodes[n][0] <= frame['n'] and frame['w'] <= nodes[n][1] <= frame['e'] for n in e['nodes'] if n in nodes)}
for i in run_osm:
    e = ways.get(i)
    for n in (e['nodes'] if e else []):
        r = region(*nodes[n]); cnt[r] = cnt.get(r, 0) + 1
print('run nodes per region (OSM downhill piste ways kept in the area box, foreign pistes in patches.json removeRuns excluded):', cnt, '(ways:', len(run_osm), ')')
mind = {}
for oid, L in lift_osm.items():
    e = ways.get(oid)
    for n in (e['nodes'] if e else []):
        la, lo = nodes[n]; r = region(la, lo)
        if r is None: continue
        dd = dist_to(r, la, lo)
        k = L['n']
        if k not in mind or dd < mind[k][0]: mind[k] = (dd, r)
print('closest approach of a lift node to another region (m), 12 nearest:')
for k, (dd, r) in sorted(mind.items(), key=lambda x: x[1][0])[:12]: print(f'  {k.strip():40s} {dd:7.0f} m  (in {r})')
