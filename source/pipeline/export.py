import json, math, re, base64, numpy as np
import pathlib; R=pathlib.Path(__file__).resolve().parent.parent; DATA=R/'regions/campiglio-dolomiti'; RAW=DATA/'raw'  # Campiglio's region folder (Phase 1 makes the slug an argument)
H = np.load(RAW/'H2.npy'); M = json.load(open(DATA/'meta.json'))
NX, NY, X0, X1, Y0, Y1, ST = M['grid']
LAT0, LON0, KX, KY = 46.2297, 10.8262, 77.03, 111.19
xy = lambda la, lo: ((lo - LON0) * KX, (la - LAT0) * KY)
H = np.clip(H, 745, 3200)
# pull terrain back onto known lift-station / summit altitudes (smoothing flattened some tops)
_ctrl = []
for L in M['lifts']:
    _ctrl.append((*xy(*L['c'][0]), L['le'][0])); _ctrl.append((*xy(*L['c'][-1]), L['le'][1]))
for p in M['peaks']: _ctrl.append((*xy(p[1], p[2]), p[3]))
_gx, _gy = np.meshgrid(np.linspace(X0, X1, NX), np.linspace(Y1, Y0, NY))
for _it in range(3):
    num = np.zeros_like(H); den = np.full_like(H, .25)
    for x, y, z in _ctrl:
        gx = (x - X0) / ST; gy = (Y1 - y) / ST; i = int(np.clip(gx, 0, NX - 2)); j = int(np.clip(gy, 0, NY - 2)); fx = gx - i; fy = gy - j
        h = H[j, i] * (1 - fx) * (1 - fy) + H[j, i + 1] * fx * (1 - fy) + H[j + 1, i] * (1 - fx) * fy + H[j + 1, i + 1] * fx * fy
        w = np.exp(-((_gx - x) ** 2 + (_gy - y) ** 2) / (2 * 0.33 ** 2)); num += w * (z - h); den += w
    H = H + num / den
def hs(x, y):
    gx = (x - X0) / ST; gy = (Y1 - y) / ST
    i = int(np.clip(gx, 0, NX - 2)); j = int(np.clip(gy, 0, NY - 2)); fx = gx - i; fy = gy - j
    return float(H[j, i] * (1 - fx) * (1 - fy) + H[j, i + 1] * fx * (1 - fy) + H[j + 1, i] * (1 - fx) * fy + H[j + 1, i + 1] * fx * fy)
def area(la, lo):
    if la < 46.205: return 'Pinzolo'
    if la > 46.262: return 'Marilleva' if lo < 10.826 else 'Folgarida'
    if lo > 10.855: return 'Grostè'
    if la < 46.240 and lo > 10.834: return 'Spinale'
    if la >= 46.236 or (lo >= 10.826 and la > 46.233): return 'Pradalago'
    return '5 Laghi'
AREA_OF_LIFT = {}
F = json.load(open(RAW/'all.json'))
inb = lambda la, lo: 46.15 < la < 46.335 and 10.73 < lo < 10.935
def resample(c, step=0.02):
    P = [xy(*p) for p in c]; out = [P[0]]; acc = 0
    for a, b in zip(P, P[1:]):
        d = math.hypot(b[0] - a[0], b[1] - a[1]); t = step - acc
        while t <= d:
            out.append((a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d)); t += step
        acc = (acc + d) % step if d else acc
        acc = d - (t - step)
    if math.hypot(out[-1][0] - P[-1][0], out[-1][1] - P[-1][1]) > 0.004: out.append(P[-1])
    return out
runs = []
for f in F:
    if f['kind'] not in ('downhill', 'snow_park'): continue
    c = f['coords']
    if not all(inb(*p) for p in c): continue
    d = f.get('difficulty'); nm = (f.get('name') or '').strip()
    if d == 'freeride': continue
    if nm.lower() == 'junction': nm = ''
    no = None; m = re.match(r'\((\d+)\)\s*(.*)', nm)
    if m: no, nm = int(m.group(1)), m.group(2)
    if f['kind'] == 'snow_park': k = 'P'
    elif d in ('easy', 'novice'): k = 'B'
    elif d == 'intermediate': k = 'R'
    elif d in ('advanced', 'expert'): k = 'K'
    elif 'skiweg' in nm.lower(): k = 'S'
    else: k = 'B'
    if 'skiweg' in nm.lower() and k == 'B': k = 'S'
    pts = resample(c)
    if len(pts) < 2: continue
    if hs(*pts[0]) < hs(*pts[-1]) - 3: pts = pts[::-1]
    mid = c[len(c) // 2]
    L = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))
    runs.append(dict(n=nm, no=no, k=k, a=area(*mid), L=round(L * 1000), p=[v for q in pts for v in (round(q[0] * 1000), round(-q[1] * 1000))]))
print('runs', len(runs), sum(r['L'] for r in runs) / 1000, 'km')
OFFICIAL_NO = {'Spinale Direttissima': 70, 'Spinale diretta': 73, 'Graffer': 60, 'Pozza vecia': 66, 'Corna Rossa': 61, 'Cima Grostè': 63, 'Lame': 64, 'Vagliana': 65,
               'Boch': 71, 'Variante Boch': 72, "Nube d'oro": 74, 'Variante marchi': 75, "Nube d'argento": 76, 'Ursus Snowpark': 62, 'Pradalago facile': 50,
               'Pradalago diretta': 53, 'Pradalago provetti': 52, 'Amazzonia': 57, 'Zeledria': 49, 'Malga Zeledria - Fortini': 54, 'Fortini': 77, 'Genziana': 45,
               'Genziana bassa': 46, 'Fiocco di neve': 48, 'Skiweg Campiglio': 56, '5 Laghi': 85, 'Fis 3 TRE': 88, 'Miramonti': 91, 'Nambino': 89, 'Pancugolo': 90,
               'Centenario': 93, 'Patascoss': 94, '5 Laghi Variante 1': 86, 'Canalino 5 Laghi': 87, 'Tulot': 105, 'Grual Nera': 106, 'Grual Rossa': 107}
for r in runs:
    if r['no'] is None and r['n'] in OFFICIAL_NO: r['no'] = OFFICIAL_NO[r['n']]
lifts = []
for L in M['lifts']:
    c = L['c']; zb, zt, mins, typ, close = L['le']
    pts = [xy(*p) for p in c]
    la, lo = c[0]
    lifts.append(dict(n=L['name'], t=typ, zb=zb, zt=zt, m=mins, cl=close, a=area(*c[len(c) // 2]) if 'Pinzolo' not in L['name'] else 'Pinzolo',
                      p=[v for q in pts for v in (round(q[0] * 1000), round(-q[1] * 1000))]))
for l in lifts:
    if l['n'].startswith('Pinzolo Campiglio express'): l['a'] = 'Link'
    if l['n'] in ('Genziana Express',): l['a'] = 'Pradalago'
    if l['n'] in ('Malghette', 'Vigo', 'Orso Bruno'): l['a'] = 'Marilleva' if l['n'] == 'Orso Bruno' else 'Folgarida'
HB = json.load(open(DATA/'region.json'))['hBase']   # heightmap base, the same value the app decodes with
q = np.round((H - HB) * 10).astype('<u2')
TOWNS = [t for t in M['towns']]
HUTS = json.load(open(DATA/'huts.json'))
for h in HUTS:
    if 'run' in h:
        best = None
        for r in runs:
            if r['n'] != h['run']: continue
            for i in range(0, len(r['p']), 2):
                X, Z = r['p'][i], r['p'][i + 1]; e = hs(X / 1000, -Z / 1000)
                if best is None or abs(e - h['atE']) < best[0]: best = (abs(e - h['atE']), X, Z)
        h['x'], h['z'] = best[1], best[2]
    else:
        x, y = xy(h['lat'], h['lon']); h['x'] = round(x * 1000); h['z'] = round(-y * 1000)
    for k in ('lat', 'lon', 'run', 'atE'): h.pop(k, None)
D = dict(grid=dict(nx=NX, ny=NY, x0=round(X0 * 1000, 1), x1=round(X1 * 1000, 1), y0=round(Y0 * 1000, 1), y1=round(Y1 * 1000, 1)),
         runs=runs, lifts=lifts, huts=HUTS,
         towns=[dict(n=t[0], x=round(xy(t[1], t[2])[0] * 1000), z=round(-xy(t[1], t[2])[1] * 1000), e=t[3], k=t[4]) for t in TOWNS],
         peaks=[dict(n=p[0], x=round(xy(p[1], p[2])[0] * 1000), z=round(-xy(p[1], p[2])[1] * 1000), e=p[3]) for p in M['peaks']])
json.dump(D, open(DATA/'data.json', 'w'), separators=(',', ':'))
open(DATA/'hm.txt', 'w').write(base64.b64encode(q.tobytes()).decode())
print('data.json', len(open(DATA/'data.json').read()), 'hm', len(open(DATA/'hm.txt').read()))
