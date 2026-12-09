"""Where the drawn network is split (Builder check): components of run pieces joined the way the app's router joins them
(runs within 32 m, lift stations within 110/130 m of a run vertex, lift ends within 150 m of each other, roads.json links),
ignoring direction. Prints each component with its lifts and the closest pair of vertices between the biggest components.
   python3 checks/graph_gaps.py"""
import json, math, pathlib
D = pathlib.Path(__file__).resolve().parents[1]
d = json.load(open(D / 'data.json')); roads = json.load(open(D / 'roads.json'))
V = []; owner = []
for i, r in enumerate(d['runs']):
    p = r['p']
    for k in range(0, len(p), 2 if len(p) % 2 == 0 else 3): V.append((p[k], p[k+1])); owner.append(('r', i))
LV = [((l['p'][0], l['p'][1]), (l['p'][-2], l['p'][-1])) for l in d['lifts']]
par = list(range(len(V) + 2 * len(LV)))
def f(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
def u(a, b): par[f(a)] = f(b)
pts = V + [q for pr in LV for q in pr]
cell = 150; H = {}
for i, (x, z) in enumerate(pts): H.setdefault((int(x // cell), int(z // cell)), []).append(i)
def near(x, z, r):
    for a in range(int(x // cell) - 1, int(x // cell) + 2):
        for b in range(int(z // cell) - 1, int(z // cell) + 2):
            for j in H.get((a, b), []):
                if math.hypot(pts[j][0] - x, pts[j][1] - z) <= r: yield j
for i in range(len(V)):
    if i + 1 < len(V) and owner[i + 1] == owner[i]: u(i, i + 1)
    for j in near(*V[i], 32):
        if j < len(V): u(i, j)
for li, (b, t) in enumerate(LV):
    ib, it = len(V) + 2 * li, len(V) + 2 * li + 1
    for e, ie in ((b, ib), (t, it)):
        for j in near(*e, 130):
            if j < len(V): u(ie, j)
    u(ib, it)                       # the lift joins its two ends (direction ignored here)
for a in range(len(LV) * 2):
    for j in near(*pts[len(V) + a], 150):
        if j >= len(V): u(len(V) + a, j)
names = {'%s|%s' % (l['n'], k): len(V) + 2 * i + k for i, l in enumerate(d['lifts']) for k in (0, 1)}
for l in roads['links']:
    a = names.get(l['a'] + '|0'); b = names.get(l['b'] + '|0')
    if a is not None and b is not None: u(a, b)
comp = {}
for i in range(len(par)): comp.setdefault(f(i), []).append(i)
big = sorted(comp.values(), key=lambda c: -len(c))
for c in big[:8]:
    ls = sorted({d['lifts'][(i - len(V)) // 2]['n'] for i in c if i >= len(V)})
    runs = {owner[i][1] for i in c if i < len(V)}
    print(len(c), 'vertices,', len(runs), 'runs,', len(ls), 'lifts:', ', '.join(ls)[:400])
if len(big) > 1:
    a, b = big[0], big[1]; best = (1e9,)
    A = [i for i in a if i < len(V)]; B = [i for i in b if i < len(V)]
    for i in A:
        for j in B:
            dd = math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])
            if dd < best[0]: best = (dd, i, j)
    print('closest run vertices between the two biggest components: %.0f m' % best[0], pts[best[1]], pts[best[2]], d['runs'][owner[best[1]][1]]['n'], '|', d['runs'][owner[best[2]][1]]['n'])
