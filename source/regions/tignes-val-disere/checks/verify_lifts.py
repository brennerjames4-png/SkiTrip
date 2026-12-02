"""Verifier (card G): lift direction and station altitudes, independent of the Builder's build report.
For every drawn lift in data.json: terrain height at the first and last point of its line (hm.txt, bilinear, as the app),
the lift's own zb/zt, and Lumiplan's fresh static data (checks/live_static_20261202.json): departure / arrival altitude and
which end of Lumiplan's own drawn path sits lower on the panorama picture (bigger y). A lift is drawn the right way when the
line starts at the low end on the terrain AND Lumiplan's departure is below its arrival.
Run: python3 source/regions/tignes-val-disere/checks/verify_lifts.py"""
import json, base64, struct, os, math
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(H, 'data.json'))); R = json.load(open(os.path.join(H, 'region.json')))
G = D['grid']; NX, NY = G['nx'], G['ny']; DX = (G['x1'] - G['x0']) / (NX - 1); DZ = (G['y1'] - G['y0']) / (NY - 1)
raw = base64.b64decode(open(os.path.join(H, 'hm.txt')).read().strip()); hm = struct.unpack('<%dH' % (len(raw) // 2), raw)
HB = R['hBase']
def hAt(x, z):
    gx = min(max((x - G['x0']) / DX, 0), NX - 1.0001); gy = min(max((G['y1'] + z) / DZ, 0), NY - 1.0001)
    i, j = int(gx), int(gy); fx, fy = gx - i, gy - j; k = j * NX + i
    a, b, c, d = (hm[k] / 10 + HB, hm[k + 1] / 10 + HB, hm[k + NX] / 10 + HB, hm[k + NX + 1] / 10 + HB)
    return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy
S = {str(i['data']['id']): i['data'] for i in json.load(open(os.path.join(H, 'checks/live_static_20261202.json')))['items']}
rows = []; bad = []; off = []
for L in D['lifts']:
    p = L['p']; h0, h1 = hAt(p[0], p[1]), hAt(p[-2], p[-1]); s = S.get(L['id'], {})
    dep, arr = s.get('departureAltitude'), s.get('arrivalAltitude')
    pts = [q for path in s.get('paths', []) for q in path.get('points', [])]
    ylow = None
    if pts: ylow = 'first' if pts[0]['y'] > pts[-1]['y'] else 'last'
    terrain_up = h1 > h0; lumi_up = (dep is not None and arr is not None and arr > dep)
    ok = terrain_up and (L['zt'] > L['zb']) and (lumi_up or dep is None)
    rows.append(dict(n=L['n'], t=L['t'], id=L['id'], h0=round(h0), h1=round(h1), zb=L['zb'], zt=L['zt'], dep=dep, arr=arr, picture_low_end=ylow, ok=ok,
                     db=round(h0 - L['zb']), dt=round(h1 - L['zt']), cl=L.get('cl'), lumi_name=s.get('name'),
                     lumi_hours=(s.get('openingTimesTheoretic') or [{}])[0]))
    if not ok: bad.append(rows[-1])
    if abs(h0 - L['zb']) > 15 or abs(h1 - L['zt']) > 15: off.append(rows[-1])
print('drawn lifts', len(rows), '| drawn the wrong way:', len(bad), '| stations off >15 m:', len(off))
for r in bad: print('  WRONG WAY?', r)
for r in off: print('  OFF', r['n'], 'base', r['zb'], '->', r['h0'], '(%+d)' % r['db'], 'top', r['zt'], '->', r['h1'], '(%+d)' % r['dt'], '| Lumiplan', r['dep'], r['arr'])
pic = [r for r in rows if r['picture_low_end'] == 'last']
print('Lumiplan picture: lifts whose path is drawn top->bottom on the panorama:', len(pic), [r['n'] for r in pic])
dif = [r for r in rows if r['dep'] is not None and (abs(r['dep'] - r['zb']) > 0.5 or abs(r['arr'] - r['zt']) > 0.5)]
print('Published zb/zt differing from fresh Lumiplan dep/arr:', len(dif))
for r in dif: print('  ', r['n'], 'published', r['zb'], r['zt'], '| Lumiplan', r['dep'], r['arr'])
json.dump(rows, open(os.path.join(H, 'checks/verify_lifts.json'), 'w'), ensure_ascii=False, indent=1)
