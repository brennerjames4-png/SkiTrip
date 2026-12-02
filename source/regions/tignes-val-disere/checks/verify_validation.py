"""Verifier (card G): the 3 validation runs measured independently from the published data.json + hm.txt (as the app draws
them), against the official figures (fresh Lumiplan static data, and the World Cup race course for Face).
Plan length = sum of the run's pieces in 2D; slope length = the same in 3D on the terrain grid (densified every 10 m).
Top / bottom = highest / lowest terrain point on the run's pieces.
Run: python3 source/regions/tignes-val-disere/checks/verify_validation.py"""
import json, os, math, base64, struct
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(H, 'data.json'))); R = json.load(open(os.path.join(H, 'region.json')))
G = D['grid']; NX, NY = G['nx'], G['ny']; DX = (G['x1'] - G['x0']) / (NX - 1); DZ = (G['y1'] - G['y0']) / (NY - 1)
raw = base64.b64decode(open(os.path.join(H, 'hm.txt')).read().strip()); hm = struct.unpack('<%dH' % (len(raw) // 2), raw); HB = R['hBase']
def hAt(x, z):
    gx = min(max((x - G['x0']) / DX, 0), NX - 1.0001); gy = min(max((G['y1'] + z) / DZ, 0), NY - 1.0001)
    i, j = int(gx), int(gy); fx, fy = gx - i, gy - j; k = j * NX + i
    a, b, c, d = (hm[k] / 10 + HB, hm[k + 1] / 10 + HB, hm[k + NX] / 10 + HB, hm[k + NX + 1] / 10 + HB)
    return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy
S = {str(i['data']['id']): i['data'] for i in json.load(open(os.path.join(H, 'checks/live_static_20261202.json')))['items']}
OFF = {'Sache': ('5263', None), 'Double M': ('5325', None), 'Face': ('5384', (2988, 959, 2807, 1848))}
pct = lambda a, b: 100.0 * (a - b) / b
for name, (lid, race) in OFF.items():
    s = S[lid]; pieces = [r for r in D['runs'] if r.get('id') == lid]
    plan = slope = 0; hs = []
    for r in pieces:
        p = r['p']
        for k in range(0, len(p) - 2, 2):
            x0, z0, x1, z1 = p[k], p[k + 1], p[k + 2], p[k + 3]; d = math.hypot(x1 - x0, z1 - z0); plan += d
            n = max(1, int(d / 10))
            for t in range(n):
                xa, za = x0 + (x1 - x0) * t / n, z0 + (z1 - z0) * t / n; xb, zb = x0 + (x1 - x0) * (t + 1) / n, z0 + (z1 - z0) * (t + 1) / n
                ha, hb = hAt(xa, za), hAt(xb, zb); slope += math.sqrt((d / n) ** 2 + (hb - ha) ** 2); hs.append(ha)
        hs.append(hAt(p[-2], p[-1]))
    top, bot = max(hs), min(hs)
    off_len = race[0] if race else s.get('length'); off_top = race[2] if race else s.get('departureAltitude'); off_bot = race[3] if race else s.get('arrivalAltitude')
    off_drop = off_top - off_bot
    print(f"{name}: {len(pieces)} pieces; Lumiplan now: length {s.get('length')}, {s.get('departureAltitude')} -> {s.get('arrivalAltitude')}" + (f"; race course {race}" if race else ''))
    print(f"   plan {plan:.0f} m ({pct(plan, off_len):+.1f}%), slope {slope:.0f} m ({pct(slope, off_len):+.1f}%) vs official {off_len}")
    print(f"   terrain top {top:.0f} / bottom {bot:.0f}, drop {top - bot:.0f} m ({pct(top - bot, off_drop):+.1f}%) vs official {off_top} -> {off_bot} = {off_drop}")
    if race: print(f"   vs Lumiplan's own Face length {s.get('length')}: plan {pct(plan, s['length']):+.1f}%, slope {pct(slope, s['length']):+.1f}%")
    for r in pieces: print('     piece', len(r['p']) // 2, 'pts, L', r.get('L'), 'ends', round(hAt(r['p'][0], r['p'][1])), '->', round(hAt(r['p'][-2], r['p'][-1])))
