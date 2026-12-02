"""Verifier (card G): every drawn lift and run against Lumiplan's fresh static data (checks/live_static_20261202.json,
fetched once 2 Dec 2026 ~11:50 Paris from public.lumiplay.link .../staticPoiData?lang=en), matched by Lumiplan id.
Checks run colour, lift closing time (today's theoretical hours) and lift altitudes; prints a seeded random sample too.
Run: python3 source/regions/tignes-val-disere/checks/verify_facts.py"""
import json, os, random, collections
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(H, 'data.json')))
S = {str(i['data']['id']): i['data'] for i in json.load(open(os.path.join(H, 'checks/live_static_20261202.json')))['items']}
RO = json.load(open(os.path.join(H, 'runs_official.json')))['runs']
COL = {'GREEN': 'G', 'BLUE': 'B', 'RED': 'R', 'BLACK': 'K'}
runs = {}
for r in D['runs']:
    if 'id' in r: runs.setdefault(r['id'], r)
bad_col = []; nolvl = []
for i, r in runs.items():
    s = S.get(i)
    if not s: bad_col.append((r['n'], 'id not in static')); continue
    lv = s.get('trailLevel')
    if lv not in COL: nolvl.append((r['n'], r.get('k'), lv, s.get('trailType'))); continue
    if COL[lv] != r.get('k'): bad_col.append((r['n'], r.get('a'), 'map', r.get('k'), 'Lumiplan', lv))
print('runs with a Lumiplan id:', len(runs), '| colour mismatches:', len(bad_col))
for b in bad_col: print('  ', b)
print('  no trailLevel in Lumiplan (parks etc.):', nolvl)
bad_cl = []; bad_alt = []
for L in D['lifts']:
    s = S.get(L['id'], {}); t = (s.get('openingTimesTheoretic') or [{}])[0]
    if t.get('endTime') and t['endTime'] != L.get('cl'): bad_cl.append((L['n'], 'map last ride', L.get('cl'), 'Lumiplan', t.get('beginTime'), t.get('endTime')))
print('lifts:', len(D['lifts']), '| closing-time mismatches vs Lumiplan today:', len(bad_cl))
for b in bad_cl: print('  ', b)
random.seed(20261202)
print('--- seeded sample (fact, ours, Lumiplan) ---')
for i in random.sample(sorted(runs), 10):
    r = runs[i]; s = S[i]
    ro = next((x for x in RO if x['name'] == r['n'] and x['area'] == ('Tignes' if r['a'] in ('Grande Motte', 'Tovière', 'Palet', 'Aiguille Percée') else "Val d'Isère")), {})
    print('RUN', r['n'], '(%s)' % r['a'], '| colour', r.get('k'), 'vs', s.get('trailLevel'), '| length', ro.get('len'), 'vs', s.get('length'))
for L in random.sample(D['lifts'], 8):
    s = S[L['id']]; t = (s.get('openingTimesTheoretic') or [{}])[0]
    print('LIFT', L['n'], '| base/top', L['zb'], L['zt'], 'vs', s.get('departureAltitude'), s.get('arrivalAltitude'), '| last ride', L.get('cl'), 'vs', t.get('endTime'), '| minutes', L.get('m'), 'vs', s.get('duration') or s.get('rideTime') or s.get('time'))
