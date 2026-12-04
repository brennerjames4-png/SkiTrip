"""Lift direction check (Area Builder, read-only). The research has no altitudes, drops or start points for any lift, so
build_region.py orients every lift uphill on the terrain. This lists, for every drawn lift: the terrain rise bottom -> top,
whether the terrain turned the OSM way round (OSM draws aerialways bottom -> top by convention, so a turned way is worth a
look), and flags lifts that rise less than 25 m (direction to check on the official map) or that the terrain turned.
    python3 source/regions/portes-du-soleil/checks/lift_direction.py > source/regions/portes-du-soleil/checks/lift_direction.txt"""
import json, math, pathlib, re
HERE = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((HERE / 'data.json').read_text())
import sys, glob
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit.geo import Frame
from regionkit.fetch import OSM
reg = json.loads((HERE / 'region.json').read_text()); fr = Frame(reg, 50)
osm = OSM(json.loads(open(glob.glob(str(HERE.parent.parent / '.cache/osm/portes-du-soleil-ski-*.json'))[0]).read())['data'])
ids = {o['name']: o.get('osm_id') for o in json.loads((HERE / 'research/lifts_official.json').read_text())['lifts']}
turned = set()
for L in D['lifts']:
    w = osm.ways.get(ids.get(L['n']))
    if not w: continue
    a = fr.app(*osm.coords(w)[0])
    if math.dist(a, (L['p'][0], L['p'][1])) > math.dist(a, (L['p'][-2], L['p'][-1])): turned.add(L['n'])
rows, flags = [], 0
for L in sorted(D['lifts'], key=lambda L: (L['a'], L['n'])):
    dh = L['zt'] - L['zb']
    P = L['p']; length = sum(math.dist((P[i], P[i + 1]), (P[i + 2], P[i + 3])) for i in range(0, len(P) - 2, 2))
    f = []
    if abs(dh) < 25: f.append('flat (< 25 m rise): direction to check on the official map')
    if L['n'] in turned: f.append('terrain turned the OSM way round: check on the official map')
    flags += bool(f)
    rows.append(f"| {L['a']} | {L['no'] or ''} | {L['n']} | {L['t']} | {L['zb']}–{L['zt']} ({dh:+d}) | {length:.0f} | {'; '.join(f) or 'ok'} |")
print(f'{len(D["lifts"])} drawn lifts; {flags} flagged; 0 go downhill by construction (oriented on the terrain).\n')
print('| Sub-area | No | Lift | Type | Terrain bottom–top (rise) | Map length m | Result |\n|---|---|---|---|---|---|---|')
print('\n'.join(rows))
