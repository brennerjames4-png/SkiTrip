"""Five-more-areas Phase 0: piste colour schemes (regionkit/pistes.py) and the region.json checks (assemble.py).
Run: source/.venv/bin/python tests/foundation/pistes_check.py   (needs numpy, as the pipeline does)
 - osm_kind per scheme: it/at/ch/bg novice -> blue, fr/ge/ad novice -> green; freeride/backcountry -> ski route; unknown scheme raises
 - build_runs: subAreas[].difficulty overrides the area's scheme for that sub-area only (Cervinia "it" in a "ch" area)
 - assemble.validate_multi accepts every live area and the AT+CH fixture, rejects bad codes, schemes, sources and ownership"""
import sys, json, pathlib
W = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(W / 'source/pipeline'))
from regionkit import pistes
import assemble
ok = 0
def eq(a, b, what):
    global ok
    if a != b: raise SystemExit(f'FAIL {what}: {a!r} != {b!r}')
    ok += 1
for sch, nov in (('it', 'B'), ('at', 'B'), ('ch', 'B'), ('fr', 'G'), ('ge', 'G'), ('ad', 'G'), ('bg', 'B')):
    eq(pistes.osm_kind({'piste:difficulty': 'novice'}, sch), nov, f'{sch} novice')
    for d, k in (('easy', 'B'), ('intermediate', 'R'), ('advanced', 'K'), ('expert', 'K'), ('freeride', 'U')): eq(pistes.osm_kind({'piste:difficulty': d}, sch), k, f'{sch} {d}')
    eq(pistes.osm_kind({'piste:difficulty': 'easy', 'piste:grooming': 'backcountry'}, sch), 'U', f'{sch} backcountry')
    eq(pistes.osm_kind({'piste:type': 'snow_park'}, sch), 'P', f'{sch} park')
try: pistes.osm_kind({'piste:difficulty': 'easy'}, 'xx'); raise SystemExit('FAIL unknown scheme did not raise')
except ValueError: ok += 1
eq(pistes.COLOUR_K['yellow'], 'U', 'Swiss yellow descent = ski route')

# build_runs with a sub-area override: two novice runs, one by each lift
class F:
    def xy(self, lon, lat): return (lon * 1000, -lat * 1000)
    def inside(self, lon, lat, m): return True
class T:
    def at_xy(self, x, y): return -y            # higher north = higher up (y = -lat*1000)
class O:
    ways = {1: {'id': 1, 'tags': {'piste:type': 'downhill', 'piste:difficulty': 'novice'}, 'c': [(0.0, 1.0), (0.0, 0.9)]},
            2: {'id': 2, 'tags': {'piste:type': 'downhill', 'piste:difficulty': 'novice'}, 'c': [(5.0, 1.0), (5.0, 0.9)]}}
    way_rels = {}
    def coords(self, w): return w['c']
lifts = [{'a': 'Zermatt', 'p': [0, 900, 0, 1000]}, {'a': 'Cervinia', 'p': [5000, 900, 5000, 1000]}]
def kinds(over):
    cfg = {'_subAreaDifficulty': over} if over else {}
    runs, _ = pistes.build_runs(O(), F(), T(), {'runs': []}, lifts, cfg, 'ge', {}, [])
    return sorted((r.get('a'), r.get('k')) for r in runs)
base = kinds({})
eq(base, [('Cervinia', 'G'), ('Zermatt', 'G')], 'ge scheme without override')
eq(kinds({'Cervinia': 'it'}), [('Cervinia', 'B'), ('Zermatt', 'G')], 'override for one sub-area only')

for d in sorted((W / 'source/regions').iterdir()):
    f = d / 'region.json'
    if f.exists(): assemble.validate_multi(json.loads(f.read_text()), lambda m: (_ for _ in ()).throw(SystemExit(f'FAIL live area {d.name}: {m}'))); ok += 1
def B(m): raise ValueError(m)
assemble.validate_multi(json.loads((W / 'tests/conditions/fixtures/test-at-ch.region.json').read_text()), B); ok += 1
# West areas Phase 0: the Andorra and Bulgaria fixture areas (both not rated: no avalanche key; docs/areas-west/AVALANCHE.md)
for fx in ('test-ad.region.json', 'test-bg.region.json', 'test-alpe-fr12.region.json'): assemble.validate_multi(json.loads((W / 'tests/conditions/fixtures' / fx).read_text()), B); ok += 1
for bad in ({'avalanche': {'source': 'euregio', 'regionIds': ['CH-7121']}}, {'avalanche': {'source': 'nope', 'regionIds': ['AT-07-13']}},
            {'currency': 'EURO'}, {'currency': 'XYZ'}, {'difficulty': 'swiss'}, {'countries': ['AT', 'ch']}, {'country': 'IT', 'countries': ['AT', 'CH']},
            {'subAreas': [{'name': 'Cervinia', 'difficulty': 'italy'}]}, {'tripPrice': {'price': 0}},
            {'avalanche': {'source': 'meteofrance', 'regionIds': ['AD-01']}}, {'difficulty': 'and'}, {'country': 'AD', 'countries': ['FR']},
            {'weather': {'model': 'arome_france_hd'}}):   # no source owns Andorra's EAWS ids
    try: assemble.validate_multi(bad, B); raise SystemExit(f'FAIL not rejected: {bad}')
    except ValueError: ok += 1
print(f'pistes/region checks passed ({ok})')
