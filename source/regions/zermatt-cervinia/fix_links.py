"""Run after build.py: gives the Zermatt bus links their own time per direction (Verifier D6).
The shared links code takes the quicker direction for both. On line 571 the return direction (GTFS direction 1) starts at Spiss and does not stop at
the Bahnhof, so Bahnhof -> Matterhorn Talstation is Bahnhof -> Spiss on direction 0 plus Spiss -> Talstation on direction 1. The app's bus link has one
time for both ways, so `t` is set to the LONGER direction (never promises a quicker bus than the timetable gives) and tAB / tBA keep both
(a -> b, b -> a); a shared request (STATUS.md) would let the app use them. Times: research/transport.json (GTFS 2027, Tue 9 Feb 2027), ride minutes
plus half the gap of each bus taken; every value carries confirm (fare and 2026/27 operation of the Zermatt e-bus are unconfirmed)."""
import json, pathlib
H = pathlib.Path(__file__).resolve().parent
T = json.loads((H / 'research/transport.json').read_text())
roads = json.loads((H / 'roads.json').read_text())
L = {l['id']: l for l in T['lines']}
stop = {a['lift']: a['stop'].split(';')[0].strip() for a in T['lift_access']}
hm = lambda s: int(s[:2]) * 60 + int(s[3:])
def ride(line, a, b):
    names = [s['name'] for s in L[line]['stops']]
    if a in names and b in names and names.index(b) > names.index(a):
        S = L[line]['stops']; return hm(S[names.index(b)]['first']) - hm(S[names.index(a)]['first'])
def leg(a, b):
    """minutes in the bus (ride + half the gap) from stop a to stop b: direct on direction 0 or 1, else via Spiss (end of 0, start of 1)"""
    best = None
    for ln in ('571-d0', '571-d1'):
        r = ride(ln, a, b)
        if r is not None: best = r + L[ln]['every_min'] / 2 if best is None else min(best, r + L[ln]['every_min'] / 2)
    if best is not None: return best
    r0, r1 = ride('571-d0', a, 'Zermatt, Spiss'), ride('571-d1', 'Zermatt, Spiss', b)
    if r0 is None or r1 is None: return None
    return r0 + r1 + L['571-d0']['every_min'] / 2 + L['571-d1']['every_min'] / 2
n = 0
for k in roads['links']:
    if k['kind'] != 'bus' or k['a'] not in stop or k['b'] not in stop: continue
    ab, ba = leg(stop[k['a']], stop[k['b']]), leg(stop[k['b']], stop[k['a']])
    if ab is None or ba is None: continue
    k['tAB'], k['tBA'], k['t'] = round(ab * 60), round(ba * 60), round(max(ab, ba) * 60); k['confirm'] = True; n += 1
(H / 'roads.json').write_text(json.dumps(roads, ensure_ascii=False, indent=1) + '\n')
print('bus links with a time per direction:', n, [(k['a'][:14], k['b'][:14], k.get('tAB'), k.get('tBA'), k.get('t')) for k in roads['links'] if k['kind'] == 'bus'])
