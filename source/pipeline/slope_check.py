"""Spot-check of the slope grid (slope_grid.py) against run facts (run_facts.py), per area. Prints Markdown.

    python3 source/pipeline/slope_check.py <slug> [--n 10]

Both come from the same terrain source, so this checks the grid's method (smoothing, cell averaging, aspect), not the
terrain itself (run_facts' own spot-checks against published gradients do that).

A run's along-the-line gradient is the terrain's slope only where the run goes straight down the fall line, so the
comparison uses runs that do: named runs over 300 m whose direction stays within 30° of the grid's downhill direction for
at least 70% of their length. For those, the run's average gradient (run_facts avg, as an angle) is compared with the
mean grid slope along the line, and the run's aspect with the grid's mean aspect along it. Picked: the steepest and the
gentlest such runs (n/2 each). Agreement: angle within ±3°, aspect within ±22.5° (the same octant either side).

Also flat places (the biggest OpenStreetMap car parks, squares and lakes in the area's village boxes) that must read as
gentle (band 0)."""
import sys, json, math, pathlib, argparse, base64
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from regionkit import SRC
from slope_grid import decode_rle

COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
AREA_KIND = {0: 'car park', 1: 'square', 2: 'water'}


def flat_places(d, k=6):
    """the biggest OSM car parks, squares and water areas in the village boxes (osm_towns.json "A": [kind, x, z, ...]):
    places that are flat on the ground, so the grid must read them as gentle"""
    p = d / 'osm_towns.json'
    if not p.exists(): return []
    out = []
    for e in json.loads(p.read_text()).get('A', []):
        if not isinstance(e, list) or e[0] not in AREA_KIND or len(e) < 7: continue
        P = np.array(e[1:], float).reshape(-1, 2); x, z = P[:, 0], P[:, 1]
        A = 0.5 * abs(np.dot(x, np.roll(z, 1)) - np.dot(z, np.roll(x, 1)))
        out.append((A, AREA_KIND[e[0]], x.mean(), z.mean()))
    out.sort(key=lambda t: -t[0])
    return out[:k]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('slug'); ap.add_argument('--n', type=int, default=10)
    a = ap.parse_args()
    d = SRC / 'regions' / a.slug
    reg = json.loads((d / 'region.json').read_text()); data = json.loads((d / 'data.json').read_text())
    rf = json.loads((d / 'run_facts.json').read_text()); sg = json.loads((d / 'slope.json').read_text())
    npz = np.load(SRC / '.cache' / f'slope_{a.slug}.npz')
    S, A = npz['slope'], npz['asp']
    x0, z0, cell, nx, nz = sg['x0'], sg['z0'], sg['cell'], sg['nx'], sg['nz']
    codes = decode_rle(base64.b64decode(sg['cells']), nx * nz).reshape(nz, nx)
    o = reg['origin']; KX = reg.get('kx') or 111320 * math.cos(math.radians(o['lat'])); KY = reg.get('ky') or 111190

    def cells(P):
        i = ((P[:, 0] - x0) // cell).astype(int); j = ((P[:, 1] - z0) // cell).astype(int)
        ok = (i >= 0) & (j >= 0) & (i < nx) & (j < nz)
        return i, j, ok

    rows = []
    for k, r in enumerate(data['runs']):
        f = rf['facts'][k]
        if not r.get('n') or f['len'] < 300: continue
        P = np.array(r['p'], float).reshape(-1, 2)
        seg = np.hypot(*np.diff(P, axis=0).T); c = np.r_[0, np.cumsum(seg)]
        s = np.arange(0, c[-1], cell / 2)
        Q = np.c_[np.interp(s, c, P[:, 0]), np.interp(s, c, P[:, 1])]
        i, j, ok = cells(Q)
        if ok.mean() < .98: continue
        sl = S[j[ok], i[ok]]; asp = A[j[ok], i[ok]]
        if np.isnan(sl).any(): continue
        # direction of travel (downhill): the run as drawn, reversed if run_facts' aspect says it was drawn uphill
        t = np.gradient(Q[ok], axis=0); head = (np.degrees(np.arctan2(t[:, 0], -t[:, 1])) + 360) % 360   # x east, -z north
        # downhill sense: the grid's own block heights at the ends
        hh = npz['h'][j[ok], i[ok]]
        if hh[0] < hh[-1]: head = (head + 180) % 360
        dif = np.abs((head - asp + 180) % 360 - 180)
        fall = (dif <= 30).mean()
        if fall < .7: continue
        mean_sl = float(np.degrees(np.arctan(np.mean(np.tan(np.radians(sl))))))
        rad = np.radians(asp); w = np.sin(np.radians(sl))
        gasp = (math.degrees(math.atan2((np.sin(rad) * w).sum(), (np.cos(rad) * w).sum())) + 360) % 360
        rows.append(dict(n=r['n'], k=r['k'], a=r['a'], avg=f['avg'], avgdeg=math.degrees(math.atan(f['avg'] / 100)), grid=mean_sl,
                         rasp=f['asp'], gasp=gasp, fall=fall, bands=np.bincount(codes[j[ok], i[ok]] // 9, minlength=4)[:4]))
    rows.sort(key=lambda r: -r['avgdeg'])
    pick = rows[:a.n - a.n // 2] + rows[-(a.n // 2):] if len(rows) > a.n else rows
    seen = set(); pick = [r for r in pick if not (r['n'] in seen or seen.add(r['n']))]
    good = 0
    print(f'### {reg["name"]} ({sg["src"]}{", approximate" if sg["approx"] else ""})\n')
    print(f'{len(rows)} named runs over 300 m follow the fall line (within 30° for 70% of their length); the {len(pick)} '
          f'steepest and gentlest:\n')
    print('| Run | Colour | Run facts avg % (angle) | Grid mean slope along it | Diff | Run facts aspect | Grid aspect | Diff | Cells by band (<30/30-35/35-40/>40) | Agree |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for r in pick:
        da = r['grid'] - r['avgdeg']; dasp = (r['gasp'] - r['rasp'][1] + 180) % 360 - 180
        ok = abs(da) <= 3 and abs(dasp) <= 22.5; good += ok
        print(f"| {r['n']} ({r['a']}) | {r['k']} | {r['avg']:.0f}% ({r['avgdeg']:.1f}°) | {r['grid']:.1f}° | {da:+.1f}° | "
              f"{r['rasp'][0]} {r['rasp'][1]}° | {COMPASS[int((r['gasp'] + 22.5) // 45) % 8]} {r['gasp']:.0f}° | {dasp:+.0f}° | "
              f"{'/'.join(map(str, r['bands']))} | {'yes' if ok else 'no'} |")
    allok = sum(abs(r['grid'] - r['avgdeg']) <= 3 and abs((r['gasp'] - r['rasp'][1] + 180) % 360 - 180) <= 22.5 for r in rows)
    da_all = np.array([r['grid'] - r['avgdeg'] for r in rows]) if rows else np.zeros(1)
    print(f'\nAgree: **{good} of {len(pick)}** shown; all {len(rows)} fall-line runs: {allok} ({allok / max(1, len(rows)):.0%}); '
          f'angle difference median {np.median(da_all):+.1f}°, 90% within ±{np.percentile(np.abs(da_all), 90):.1f}°.\n')
    fl = []; nflat = 0
    for A, kind, x, z in flat_places(d):
        i, j = int((x - x0) // cell), int((z - z0) // cell)
        if not (0 <= i < nx and 0 <= j < nz) or codes[j, i] == 255: continue
        v = codes[j, i]; nflat += 1
        fl.append(f"{kind} {A / 1e4:.1f} ha at ({x:.0f}, {z:.0f}): {S[j, i]:.1f}°{'' if v // 9 == 0 else ' NOT under 30°'}")
    if fl: print(f'Flat places (the biggest OSM car parks, squares and lakes in the village boxes, at their centre): ' + '; '.join(fl) + '.\n')


if __name__ == '__main__':
    main()
