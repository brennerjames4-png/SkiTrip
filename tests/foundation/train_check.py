"""Five-more-areas Session 3 shared code: lift type t (rack railway) and lifts with one name (regionkit/pistes.py, build_region.py).
Run: <venv python with numpy + rasterio> tests/foundation/train_check.py
 - official_letter: research type 'train' (and friends) -> t, every other row keeps its type_letter
 - chain_ways joins shuffled / reversed OSM ways into one line, refuses a gap or a siding
 - train_lines + build_lifts: a build.json trainWays entry becomes a lift of type t, oriented by the official altitudes, with the
   official ride minutes; no trainWays -> the same lifts as before, byte for byte; a train row without trainWays is missing-from-osm
 - pick_official / official_row: two rows with one name are told apart (OSM id, number, sub-area, type, altitudes); a unique name
   is looked up as before; Paradiski's two 'Arpette' rows give the same open/season as its build.py workaround wrote; SkiWelt's
   two 'Sonnenlift' rows each get their own row; Mayrhofen 'Lämmerbichl' chair vs drag by type"""
import sys, json, copy, pathlib
W = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(W / 'source/pipeline'))
from regionkit import pistes
import build_region
ok = 0
def eq(a, b, what):
    global ok
    if a != b: raise SystemExit(f'FAIL {what}: {a!r} != {b!r}')
    ok += 1

# ---- official_letter
eq(pistes.official_letter({'type': 'train', 'type_letter': 'g'}), 't', 'research type train -> t (Zermatt row says type_letter g)')
eq(pistes.official_letter({'type': 'Rack railway'}), 't', 'rack railway -> t')
eq(pistes.official_letter({'type_letter': 't'}), 't', 'type_letter t')
for ty, tl in (('funicular', 'g'), ('chair', 'c'), ('drag', 's'), ('gondola', None)):
    eq(pistes.official_letter({'type': ty, 'type_letter': tl}), tl, f'{ty} keeps {tl}')

# ---- a tiny map: frame in metres from lat/lon, terrain rising to the north (1000 m at lat 46.00, +150 m per 0.001 deg)
class Fr:
    def inside(self, lat, lon, m): return 45.9 < lat < 46.1
    def xy(self, lat, lon): return ((lon - 7.7) * 77000, -(lat - 46.0) * 111000)
class Ter:
    def at(self, lat, lon): return 1000 + (lat - 46.0) * 150000
class Osm:
    def __init__(s, nodes, ways): s.nodes = {i: {'id': i, 'lat': a, 'lon': o} for i, (a, o) in nodes.items()}; s.ways = ways; s.way_rels = {}
    def coords(s, w): return [(s.nodes[n]['lat'], s.nodes[n]['lon']) for n in w['nodes'] if n in s.nodes]
nodes = {1: (46.000, 7.70), 2: (46.002, 7.701), 3: (46.004, 7.703), 4: (46.006, 7.702), 5: (46.008, 7.704),   # the railway, bottom to top
         11: (46.000, 7.75), 12: (46.003, 7.75), 20: (46.004, 7.72)}                                           # a chairlift; a siding node
rail = {101: {'id': 101, 'tags': {'railway': 'rack'}, 'nodes': [1, 2]}, 102: {'id': 102, 'tags': {'railway': 'rack'}, 'nodes': [3, 2]},   # drawn the other way
        103: {'id': 103, 'tags': {'railway': 'rack'}, 'nodes': [3, 4, 5]}, 104: {'id': 104, 'tags': {'railway': 'rack'}, 'nodes': [3, 20]}}  # 104: a siding
chair = {201: {'id': 201, 'tags': {'aerialway': 'chair_lift', 'name': 'Test Chair'}, 'nodes': [11, 12]}}
O_rail = Osm(nodes, rail)

line, why = pistes.chain_ways(O_rail, [103, 101, 102]); eq(line, [1, 2, 3, 4, 5], 'shuffled + reversed ways joined bottom to top')
line, why = pistes.chain_ways(O_rail, [102, 103]); eq(line in ([2, 3, 4, 5], [5, 4, 3, 2]), True, 'two ways joined (direction is set later by the altitudes)')
eq(pistes.chain_ways(O_rail, [101, 103])[0], None, 'a gap is refused')
eq(pistes.chain_ways(O_rail, [101, 102, 103, 104])[0], None, 'a siding (three ways at one node) is refused')
eq(pistes.chain_ways(O_rail, [101, 999])[0], None, 'a way missing from the answer is refused')

official = [{'name': 'Test Chair', 'num': None, 'type': 'chair', 'type_letter': 'c', 'base_m': 1000, 'top_m': 1450, 'ride_min': 6, 'sub_area': 'A'},
            {'name': 'Test Railway (rack railway)', 'num': None, 'type': 'train', 'type_letter': 'g', 'base_m': 1000, 'top_m': 2200, 'ride_min': 33,
             'sub_area': 'B', 'rideDown': True, 'closes': [{'from': '2026-12-13', 'to': '2027-03-29', 'opens': '08:24', 'time': '20:03'}]}]
log = []
trains = pistes.train_lines(O_rail, [{'lift': 'Test Railway (rack railway)', 'ways': [103, 102, 101]}], official, log)
eq(len(trains), 1, 'one train line'); eq(trains[0]['o'] is official[1], True, 'paired with its official row by name')
eq(pistes.train_lines(O_rail, [{'lift': 'Nope', 'ways': [101]}], official, log), [], 'unknown official name left out')
eq(any("'Nope'" in m for _, _, m in log), True, 'and logged')
eq(pistes.train_lines(O_rail, [{'lift': 'Test Railway (rack railway)', 'ways': [101, 103]}], official, log), [], 'a broken chain left out')

O_all = Osm(nodes, dict(chair))
def build(trains_arg, **kw):
    lg = []
    r = pistes.build_lifts(O_all, Fr(), Ter(), copy.deepcopy(official), {}, {}, lg, **kw) if trains_arg is None else \
        pistes.build_lifts(O_all, Fr(), Ter(), official, {}, {}, lg, trains=trains_arg)
    return r, lg
(l0, r0, m0), lg0 = build(None)
(l1, r1, m1), lg1 = build(None, trains=None)
eq(json.dumps(l0), json.dumps(l1), 'no trains: the same lifts, byte for byte')
eq([L['t'] for L in l0], ['c'], 'no trainWays: only the chairlift')
eq([o['name'] for o in m0], ['Test Railway (rack railway)'], 'train row without trainWays: missing-from-osm, not drawn')
(l2, r2, m2), lg2 = build(trains)
eq(json.dumps(l2[0]), json.dumps(l0[0]), 'the chairlift is unchanged with a train on the map')
T = l2[1]
eq((T['n'], T['t'], T['zb'], T['zt'], T['m'], T['a']), ('Test Railway (rack railway)', 't', 1000, 2200, 33, 'B'), 'train: type t, official altitudes, ride minutes, sub-area')
eq(len(T['p']), 10, 'drawn along all 5 railway points (x, z pairs)')
eq(T['p'][1] < T['p'][-1], True, 'bottom (south, low) end first')
eq(m2, [], 'nothing missing')
eq(r2[1]['osm'], 103, 'report row keeps the first trainWays way id')
eq(T['cl'], '20:03', 'last ride from the official closes')
# a train given top to bottom still starts at the bottom
O_rev = Osm(nodes, {101: {'id': 101, 'tags': {}, 'nodes': [5, 4, 3, 2, 1]}})
tr = pistes.train_lines(O_rev, [{'lift': 'Test Railway (rack railway)', 'ways': [101]}], official, [])
(l3, r3, _), _ = build(tr)
eq(l3[1]['p'][:2], T['p'][:2], 'reversed line flipped by the official altitudes'); eq(r3[1]['rev'], True, 'and reported reversed')
# no published ride time: estimated at SPEED t
o2 = copy.deepcopy(official); o2[1].pop('ride_min')
tr = pistes.train_lines(O_rail, [{'lift': 'Test Railway (rack railway)', 'ways': [101, 102, 103]}], o2, [])
L4, R4, _ = pistes.build_lifts(O_all, Fr(), Ter(), o2, {}, {}, [], trains=tr)
eq(R4[1]['est'], True, 'ride minutes estimated without ride_min'); eq(L4[1]['m'] > 0, True, 'estimate is positive')

# ---- lifts_official.json writer row and _doc
eq(build_region.official_row(official, l2[1], r2[1]) is official[1], True, 'writer: unique name -> its row')

# ---- two rows with one name
dup = [{'name': 'Lämmerbichl', 'type': 'chair', 'type_letter': 'c', 'base_m': 1845, 'top_m': 2285, 'sub_area': 'Rastkogel', 'opens': '08:30'},
       {'name': 'Lämmerbichl', 'type': 'drag', 'type_letter': 's', 'base_m': None, 'top_m': None, 'sub_area': 'Rastkogel', 'opens': '09:00'}]
eq(pistes.pick_official(dup, t='s')['opens'], '09:00', 'type tells chair from drag')
eq(pistes.pick_official(dup, t='c')['opens'], '08:30', 'chair')
eq(pistes.pick_official(dup, zb=1840, zt=2280)['opens'], '08:30', 'altitudes')
eq(pistes.pick_official(dup)['opens'], '08:30', 'nothing to tell them apart: the first row (old writer behaviour)')
eq(pistes.pick_official(dup, last=True)['opens'], '09:00', 'last=True: the last row (old name lookup in build_lifts)')
eq(pistes.pick_official(dup, used={id(dup[0])})['opens'], '09:00', 'a used row is passed over')
eq(pistes.pick_official([dup[0]], t='s') is dup[0], True, 'one candidate is returned as it is')
two = [{'name': 'X', 'osm_id': 5, 'sub_area': 'P', 'num': '1'}, {'name': 'X', 'osm_id': 6, 'sub_area': 'Q', 'num': '2'}]
eq(pistes.pick_official(two, osm=6)['sub_area'], 'Q', 'osm id first'); eq(pistes.pick_official(two, no='2')['sub_area'], 'Q', 'number')
eq(pistes.pick_official(two, sub_area='Q')['num'], '2', 'sub-area'); eq(pistes.pick_official(two, osm=5, sub_area='Q')['num'], '1', 'osm id beats sub-area')
# build_lifts: two OSM chairlift / drag ways both called Lämmerbichl (no osm_id, no ref): each gets its own row now
nd = {1: (46.000, 7.80), 2: (46.003, 7.80), 3: (46.000, 7.81), 4: (46.001, 7.81)}
O_d = Osm(nd, {301: {'id': 301, 'tags': {'aerialway': 'drag_lift', 'name': 'Lämmerbichl'}, 'nodes': [3, 4]},
               302: {'id': 302, 'tags': {'aerialway': 'chair_lift', 'name': 'Lämmerbichl'}, 'nodes': [1, 2]}})
dup2 = copy.deepcopy(dup); dup2[0].update(base_m=1000, top_m=1450)
Ld, Rd, Md = pistes.build_lifts(O_d, Fr(), Ter(), dup2, {}, {}, [])
eq(sorted(L['t'] for L in Ld), ['c', 's'], 'both Lämmerbichl lifts drawn (the old lookup gave both ways the drag row: one left out)')
eq(Md, [], 'none missing')
eq(sorted(build_region.official_row(dup2, L, r)['type'] for L, r in zip(Ld, Rd)), ['chair', 'drag'], 'writer pairs each with its own row')

# ---- Paradiski 'Arpette': the shared writer now gives what Paradiski's build.py fix_duplicate_names wrote (no rebuild: pure)
P = W / 'source/regions/paradiski'
res = json.loads((P / 'research/lifts_official.json').read_text())['lifts']
built = json.loads((P / 'lifts_official.json').read_text())['lifts']; data = json.loads((P / 'data.json').read_text())['lifts']
n = 0
for B, D in zip(built, data):
    eq(B['n'], D['n'], 'data.json and lifts_official.json in the same order')
    if sum(1 for o in res if o['name'] == B['n']) < 2: continue
    o = build_region.official_row(res, D, {'osm': None})
    eq((build_region.first_open(o), o.get('season')), (B['open'], B['season']), f"Paradiski {B['n']} ({D['a']}): open + season as build.py wrote")
    n += 1
eq(n, 2, 'both Arpette rows checked')
# ---- SkiWelt 'Sonnenlift' (12 drag, 102 chair): each its own row (the old writer gave 102 the hours of 12; changes on its next rebuild only)
S = W / 'source/regions/skiwelt'
res = json.loads((S / 'research/lifts_official.json').read_text())['lifts']; data = json.loads((S / 'data.json').read_text())['lifts']
got = {D['no']: num for D in data if D['n'] == 'Sonnenlift' for num in [pistes.num_of(build_region.official_row(res, D, {'osm': None}))]}
eq(got, {'12': '12', '102': '102'}, 'SkiWelt Sonnenlift rows paired by number')
print(f'train / same-name lift checks passed ({ok})')
