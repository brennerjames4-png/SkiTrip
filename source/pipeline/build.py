import json, math, numpy as np
import pathlib; R=pathlib.Path(__file__).resolve().parent.parent; DATA=R/'regions/campiglio-dolomiti'; RAW=DATA/'raw'  # Campiglio's region folder (Phase 1 makes the slug an argument)
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter, zoom

LAT0, LON0 = 46.2297, 10.8262
KX, KY = 77.03, 111.19
def xy(lat, lon): return ((lon - LON0) * KX, (lat - LAT0) * KY)
BB = dict(s=46.150, n=46.335, w=10.730, e=10.935)
X0, Y0 = xy(BB['s'], BB['w']); X1, Y1 = xy(BB['n'], BB['e'])
STEP = 0.06
NX = int(round((X1 - X0) / STEP)) + 1; NY = int(round((Y1 - Y0) / STEP)) + 1
X1 = X0 + (NX - 1) * STEP; Y1 = Y0 + (NY - 1) * STEP
print('grid', NX, NY, X0, X1, Y0, Y1)

F = json.load(open(RAW/'all.json'))
inb = lambda la, lo: BB['s'] - .01 < la < BB['n'] + .01 and BB['w'] - .01 < lo < BB['e'] + .01
# official bottom/top altitudes (ski.it live lift list) and ride minutes
LE = {
 "Grostè 1 express": (1651, 2085, 11.1, 'g', '16:10'), "Grostè 2 express": (2085, 2444, 7.6, 'g', '16:10'), "Grostè": (2253, 2513, 4.5, 'c', '16:15'),
 "Rododendro express": (1904, 2283, 7.7, 'c', '16:15'), "Spinale Express": (1510, 2098, 5.4, 'g', '16:30'), "Nube d'Argento": (1651, 1801, 3.7, 'g', '16:30'),
 "Nube d'Oro": (1765, 2101, 4.8, 'c', '16:30'), "Boch": (1952, 2065, 2.2, 'c', '16:30'), "Pradalago": (1548, 2110, 6.2, 'g', '16:30'),
 "Fortini Express": (1644, 2100, 6.8, 'g', '16:30'), "Zeledria": (1940, 2100, 3.3, 'c', '16:30'), "Genziana Express": (1780, 2160, 5.3, 'c', '16:30'),
 "5 Laghi": (1520, 2059, 5.5, 'g', '16:30'), "Patascoss": (1706, 2156, 5.9, 'c', '16:30'), "Larici": (1904, 1982, 2.3, 's', '16:30'),
 "Miramonti": (1562, 1745, 3.1, 'c', '16:30'), "Spinale II": (1728, 2096, 7.7, 'c', '16:30'), "Vagliana": (1895, 2080, 5.2, 'c', '16:30'),
 "Pancugolo": (1876, 2088, 3.0, 'c', '16:30'),
 "Pinzolo Campiglio express III": (1508, 1748, 4.0, 'g', '16:30'), "Pinzolo Campiglio express I": (1148, 1665, 4.0, 'g', '16:30'),
 "Pinzolo Campiglio express II": (1148, 1508, 8.0, 'g', '16:30'), "Tulot - Malga Cioca": (853, 1730, 7.0, 'g', '16:30'),
 "Pinzolo - Prà Rodont": (787, 1504, 6.0, 'g', '16:30'), "Prà Rodont - Doss del Sabion": (1500, 2100, 4.5, 'g', '16:30'),
 "Fossadei - Malga Cioca": (1480, 1760, 3.0, 'c', '16:30'), "Malga Cioca - Zapel": (1575, 1972, 7.0, 'c', '16:30'), "Grual - Zapel": (1893, 1972, 3.0, 'c', '16:30'),
 "Malga Grual - Doss del Sabion": (1783, 2100, 5.0, 'c', '16:30'), "Grual - Monte Grual": (1888, 1963, 4.0, 'c', '16:30'), "Puza dai Fò - Monte Grual": (1660, 1963, 5.0, 'c', '16:30'),
 "Folgarida": (1302, 1856, 5.4, 'g', '16:30'), "Belvedere": (1360, 1855, 5.2, 'g', '16:30'), "Spolverino": (1851, 2095, 4.0, 'c', '16:30'),
 "Brenzi": (1861, 2096, 2.9, 'c', '16:30'), "Vigo": (1963, 2167, 3.3, 'c', '16:30'), "Malghette": (1782, 2169, 3.1, 'c', '16:30'),
 "Orso Bruno": (1853, 2171, 4.9, 'c', '16:30'), "Bamby": (1851, 1878, 2.7, 'c', '16:30'), "Malghet Aut - 1": (1878, 1939, 2.3, 's', '16:30'),
 "Malghet Aut - 2": (1878, 1929, 2.1, 's', '16:30'), "Marilleva 900": (932, 1476, 5.0, 'g', '16:30'), "Ometto": (1850, 2124, 5.6, 'c', '16:30'),
 "Albaré": (1363, 1445, 1.0, 'g', '16:30'), "Marilleva": (1460, 1904, 8.9, 'c', '16:30'), "Doss della Pesa": (1771, 2131, 8.0, 'c', '16:30'),
 "Panciana": (1445, 1883, 6.5, 'g', '16:30'), "Sghirlat": (1837, 1923, 1.7, 'c', '16:30'), "Mastellina": (1847, 2044, 6.6, 'c', '16:30'),
 "Bassetta": (1962, 2092, 1.8, 'c', '16:30'), "Daolasa 1": (814, 1376, 5.1, 'g', '16:30'), "Daolasa 2": (1376, 2043, 7.1, 'g', '16:30'),
}
lifts = []
for f in F:
    if f['kind'] != 'lift': continue
    c = f['coords']
    if not any(inb(*p) for p in c): continue
    nm = f.get('name') or ''
    if f.get('liftType') == 'platter' and nm == 'Doss della Pesa': nm = 'Doss della Pesa skilift'
    if nm in LE: lifts.append(dict(name=nm, c=c, le=LE[nm], lt=f.get('liftType')))
    elif f.get('liftType') == 'magic_carpet' or nm in ('Biancaneve',): pass
    else: print('skip lift', nm, f.get('liftType'))
print('lifts', len(lifts))

pts = []  # (x, y, z, weight)
def add(la, lo, z, w=1.0):
    x, y = xy(la, lo); pts.append((x, y, z, w))

# towns, valley floors, passes
TOWNS = [
 ('Pinzolo', 46.1596, 10.7645, 770, 'town'), ('Carisolo', 46.1690, 10.7590, 808, 'town'),
 ("Sant'Antonio di Mavignola", 46.1960, 10.8060, 1123, 'town'), ('Madonna di Campiglio', 46.2307, 10.8263, 1513, 'town'),
 ('Campo Carlo Magno', 46.2450, 10.8429, 1668, 'pass'), ('Folgarida', 46.3010, 10.8650, 1300, 'town'),
 ('Dimaro', 46.3254, 10.8722, 766, 'town'), ('Commezzadura · Daolasa', 46.3192, 10.8362, 814, 'town'),
 ('Marilleva 900', 46.3141, 10.8125, 932, 'town'), ('Marilleva 1400', 46.3020, 10.8118, 1400, 'town'),
 ('Mezzana', 46.3163, 10.7990, 941, 'town'), ('Vallesinella', 46.2061, 10.8522, 1519, 'place'), ('Plaza', 46.1977, 10.8198, 1148, 'place'),
]
for t in TOWNS: add(t[1], t[2], t[3], 3)
VALLEY = [(46.3215, 10.790, 905), (46.3228, 10.810, 885), (46.3240, 10.828, 845), (46.3250, 10.848, 815), (46.3262, 10.866, 780), (46.3275, 10.895, 750),
          (46.3290, 10.925, 735), (46.3200, 10.765, 940), (46.3190, 10.740, 960),
          (46.1520, 10.7660, 760), (46.1650, 10.7620, 790), (46.1720, 10.7480, 800), (46.1760, 10.7340, 860),
          (46.1700, 10.7710, 820), (46.1790, 10.7790, 900), (46.1870, 10.7900, 1010), (46.2040, 10.8090, 1250), (46.2130, 10.8160, 1360), (46.2220, 10.8220, 1460),
          (46.2380, 10.8340, 1600), (46.2540, 10.8500, 1600), (46.2640, 10.8601, 1520), (46.2760, 10.8680, 1380), (46.2880, 10.8740, 1180), (46.3060, 10.8760, 950),
          (46.2000, 10.8350, 1280), (46.2030, 10.8440, 1400)]
for v in VALLEY: add(*v, 2.5)
PEAKS = [('Cima Tosa', 46.1597, 10.8763, 3173), ('Cima Brenta', 46.1890, 10.9070, 3150), ('Pietra Grande', 46.2480, 10.9130, 2937),
         ('Cima Grostè', 46.2225, 10.9160, 2901), ('Monte Spinale', 46.2233, 10.8480, 2104), ('Doss del Sabion', 46.1672, 10.8063, 2101),
         ('Monte Vigo', 46.2755, 10.8280, 2179), ('Monte Zeledria', 46.2600, 10.8100, 2426), ('Monte Pancugolo', 46.2340, 10.8020, 2276),
         ('Cima Sassara', 46.2050, 10.9180, 2894), ('Campanile Basso', 46.1760, 10.8930, 2883), ('Cima Ritorto', 46.2250, 10.7800, 2333)]
for p in PEAKS: add(p[1], p[2], p[3], 2)
# Brenta crest line (approximate), densified
CREST=[(46.1597,10.8763,3173),(46.1680,10.8840,2700),(46.1760,10.8930,2950),(46.1890,10.9070,3150),(46.1980,10.9120,2950),(46.2050,10.9180,2894),
       (46.2140,10.9170,2800),(46.2225,10.9160,2901),(46.2350,10.9150,2750),(46.2480,10.9130,2937),(46.2600,10.9100,2650),(46.2746,10.9041,2503),
       (46.2870,10.9020,2300),(46.3000,10.9000,2050),(46.3120,10.8980,1750)]
for (a,b,z),(c,d,w) in zip(CREST,CREST[1:]):
    n=max(1,int(math.hypot((d-b)*KX,(c-a)*KY)/0.3))
    for k in range(n): t=k/n; add(a+(c-a)*t,b+(d-b)*t,z+(w-z)*t-60*math.sin(math.pi*t)*(k%2),1.5)
# SAT trails
S = json.load(open(RAW/'sat.json'))
def plen(c):
    d = [0]
    for a, b in zip(c, c[1:]): d.append(d[-1] + math.hypot((b[1] - a[1]) * KX, (b[0] - a[0]) * KY))
    return d
for o in S:
    c = o['pts']; add(*c[0], o['qa'], 2); add(*c[-1], o['qb'], 2)
    lo_, hi_ = min(o['qa'], o['qb']), max(o['qa'], o['qb'])
    if o['mn'] >= lo_ - 15 and o['mx'] <= hi_ + 15:
        d = plen(c); L = d[-1]; nxt = 0.25
        for p, dd in zip(c, d):
            if dd >= nxt and dd < L - .1:
                add(*p, o['qa'] + (o['qb'] - o['qa']) * dd / L, .3); nxt = dd + 0.25
for la, lo, z in json.load(open(RAW/'nodes.json')): add(la, lo, z, 2)

def build(points):
    P = np.array(points); xs = np.linspace(X0, X1, NX); ys = np.linspace(Y1, Y0, NY)
    gx, gy = np.meshgrid(xs, ys)
    sm = 0.004 / P[:, 3]
    r = RBFInterpolator(P[:, :2], P[:, 2], kernel='thin_plate_spline', neighbors=48, smoothing=sm)
    return r(np.c_[gx.ravel(), gy.ravel()]).reshape(NY, NX)
def sample(H, x, y):
    gx = (x - X0) / STEP; gy = (Y1 - y) / STEP
    i = int(np.clip(gx, 0, NX - 2)); j = int(np.clip(gy, 0, NY - 2)); fx = gx - i; fy = gy - j
    return H[j, i] * (1 - fx) * (1 - fy) + H[j, i + 1] * fx * (1 - fy) + H[j + 1, i] * (1 - fx) * fy + H[j + 1, i + 1] * fx * fy

H1 = build(pts)
# orient lifts using pass 1, add lift constraints
for L in lifts:
    c = L['c']; a = sample(H1, *xy(*c[0])); b = sample(H1, *xy(*c[-1]))
    if a > b: c = c[::-1]
    L['c'] = c
FORCE_FLIP = {'Vagliana': True, 'Boch': True, 'Bassetta': True, 'Grual - Monte Grual': True}  # name -> True if pass-1 orientation is known wrong
for L in lifts:
    if FORCE_FLIP.get(L['name']): L['c'] = L['c'][::-1]
for L in lifts:
    zb, zt = L['le'][0], L['le'][1]; c = L['c']; d = plen(c); Ln = d[-1]
    add(*c[0], zb, 6); add(*c[-1], zt, 6)
    clr = 14 if L['le'][3] == 'g' else 9
    for p, dd in zip(c[1:-1], d[1:-1]):
        t = dd / Ln; add(*p, zb + (zt - zb) * t - clr * 4 * t * (1 - t) - 4, 1.2)
# runs: snap ends to lift stations, interpolate
ends = [(xy(*L['c'][0]), L['le'][0]) for L in lifts] + [(xy(*L['c'][-1]), L['le'][1]) for L in lifts]
runs = [f for f in F if f['kind'] in ('downhill', 'snow_park') and any(inb(*p) for p in f['coords'])]
def snap(p):
    x, y = xy(*p); best = None
    for (ex, ey), z in ends:
        d = math.hypot(ex - x, ey - y)
        if d < 0.12 and (best is None or d < best[0]): best = (d, z)
    return best[1] if best else None
nrun = 0
for f in runs:
    c = f['coords']; za, zb = snap(c[0]), snap(c[-1])
    if za and zb and za > zb + 20:
        d = plen(c); Ln = d[-1]; nxt = 0.15; nrun += 1
        for p, dd in zip(c, d):
            if nxt <= dd < Ln - .08: add(*p, za + (zb - za) * dd / Ln, .4); nxt = dd + 0.15
print('runs constrained', nrun, 'points', len(pts))
H = build(pts)
# residuals at lift stations
res = [abs(sample(H, *xy(*L['c'][0])) - L['le'][0]) for L in lifts] + [abs(sample(H, *xy(*L['c'][-1])) - L['le'][1]) for L in lifts]
print('lift station error median %.0f max %.0f' % (np.median(res), max(res)))
H = gaussian_filter(H, 1.3); H = np.maximum(H, 745)
# relief detail
rng = np.random.default_rng(7)
def octave(n, amp):
    g = rng.standard_normal((n, int(n * NX / NY) + 2)); z = zoom(g, (NY / g.shape[0] * 1.05, NX / g.shape[1] * 1.05), order=3)[:NY, :NX]; return z * amp
nz = sum(octave(n, a) for n, a in [(30, 14), (60, 9), (120, 5), (240, 2.5)])
tw = sum(octave(n, a) for n, a in [(40, 1), (80, .6), (160, .35)]); tw /= tw.std()
rock = np.clip((H - 2350) / 400, 0, 1); rock = rock * rock * (3 - 2 * rock)
H = H + nz * (1 - rock) + rock * 120 * np.tanh(1.5 * tw)
np.save(RAW/'H2.npy', H)
json.dump(dict(grid=[NX, NY, X0, X1, Y0, Y1, STEP], towns=TOWNS, peaks=PEAKS,
               lifts=[dict(name=L['name'], c=L['c'], le=L['le']) for L in lifts]), open(DATA/'meta.json', 'w'))
