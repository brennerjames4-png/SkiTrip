"""Fill research gaps for Obertauern (area-local; shared code untouched).

    <python with rasterio> source/regions/obertauern/prep_research.py [--apply]

1. research/runs_official.json: `validation_runs` emptied (the five rows carry no official length or drop: nothing to validate).
2. research/lifts_official.json: `live_id` = the two-digit lift number of the obertauern.com status table (same numbers as the operator's list);
   `sub_area` = one of five sectors by map position (the operator publishes no sub-areas; own labels, see SECTORS).
3. research/huts.json, spots.json: huts and spots without coordinates are matched by name to OpenStreetMap venues (one cached Overpass query,
   `obertauern-venues`) and take its position (coord_source says which OSM object); the huts' sub_area = the sector of the nearest lift.
4. research/transport.json: stop positions from OSM bus stops (same query); each lift's bottom station gets the nearest stop of line 280 / VS
   within 250 m as a `lift_access` row (builder judgement, confirm); lift_access_unpublished is kept.
Idempotent."""
import sys, json, math, re, unicodedata, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch
from regionkit.fetch import overpass
fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
CHECKED = '2026-12-07'
SECTORS = {   # sector -> official lift numbers (by the position of the lift's bottom station on the map, 7 Dec 2026)
    'Zehnerkar-Kehrkopf': [1, 7, 8, 6, 15, 24, 25],
    'Hochalm-Seekareck': [9, 10, 22],
    'Hundskogel-Kringsalm': [4, 5, 11, 12, 21],
    'Gamsleiten-Zentral': [14, 16, 17, 19, 23, 26],
    'Plattenkar-Schaidberg': [2, 3, 13, 18, 20],
}
SECTOR_OF = {n: s for s, ns in SECTORS.items() for n in ns}
BB = (47.226, 13.512, 47.284, 13.605)
Q = ('[out:json][timeout:120][bbox:%s,%s,%s,%s];(nwr["highway"="bus_stop"];nwr["public_transport"~"platform|stop_position"]["bus"="yes"];'
     'nwr["name"]["amenity"~"^(bar|pub|restaurant|cafe|nightclub|biergarten|fast_food|ice_cream)$"];nwr["name"]["tourism"="alpine_hut"];);out center tags;') % BB


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9]+', ' ', s)).strip()


def xy(e):
    return (e['lat'], e['lon']) if e['type'] == 'node' else ((e.get('center') or {}).get('lat'), (e.get('center') or {}).get('lon'))


def d_m(a, b):
    return math.hypot((a[0] - b[0]) * 111200, (a[1] - b[1]) * 75600)


def keyname(n):
    n = norm(re.sub(r'\(.*?\)', ' ', n))
    return re.sub(r'\b(alm|hutte|huette|stadl|bar|restaurant|cafe)\b', '', n).strip()


def main():
    apply = '--apply' in sys.argv
    data, meta = overpass(Q, 'obertauern-venues')
    els = data['elements']; print(f"{len(els)} OSM objects ({meta['endpoint']}, as of {meta['osm_base']})")
    stops = [(e['tags'].get('name'), xy(e), f"{e['type']}/{e['id']}") for e in els if (e['tags'].get('highway') == 'bus_stop' or e['tags'].get('public_transport')) and xy(e)[0]]
    venues = [(e['tags']['name'], xy(e), f"{e['type']}/{e['id']}") for e in els if e['tags'].get('amenity') or e['tags'].get('tourism')]
    # 1 + 2
    f = HERE / 'research/runs_official.json'; ro = json.loads(f.read_text()); ro['validation_runs'] = []
    ro['validation_note'] = 'emptied by prep_research.py: the research rows carry no official length or drop, so there is nothing to validate against'
    if apply: f.write_text(json.dumps(ro, ensure_ascii=False, indent=1) + '\n')
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text())
    for o in lo['lifts']:
        o['live_id'] = f"{o['num']:02d}"; o['sub_area'] = SECTOR_OF[o['num']]
        o['sub_area_note'] = 'sector by map position (own label; the operator publishes no sub-areas)'
    if apply: f.write_text(json.dumps(lo, ensure_ascii=False, indent=2) + '\n')
    # lift positions
    d = json.loads((HERE / 'data.json').read_text())
    sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
    from regionkit.geo import Frame
    reg = json.loads((HERE / 'region.json').read_text()); fr = Frame(reg, 40)
    lifts = {L['n']: L for L in d['lifts']}
    ll = {}
    for n, L in lifts.items():
        p = L['p']; ll[n] = [(p[i], p[i + 1]) for i in range(0, len(p), 2)]
    def nearest_sector(lat, lon):
        x, y = fr.xy(lat, lon); y = -y; best = None
        for n, pts in ll.items():
            dd = min(math.dist((x, y), q) for q in pts)
            if best is None or dd < best[0]: best = (dd, n)
        num = next(o['num'] for o in lo['lifts'] if o['name'] == best[1])
        return SECTOR_OF[num], best[1], best[0]
    # 3 huts and spots
    def place(rows, label):
        n = 0
        for h in rows:
            if h.get('lat') is None:
                k = keyname(h['name']); c = [v for v in venues if keyname(v[0]) and (keyname(v[0]) == k or keyname(v[0]) in k or k in keyname(v[0]))]
                if len(c) >= 1:
                    v = c[0]; h['lat'], h['lon'] = round(v[1][0], 6), round(v[1][1], 6); h['coord_source'] = f'OpenStreetMap {v[2]} "{v[0]}" (matched by name by the builder {CHECKED})'
                    h['confirm'] = True; h['confirm_note'] = ((h.get('confirm_note') or '') + ' Position from OpenStreetMap, matched by name: not an official pin.').strip(); n += 1
                    print(f'  {label} placed: {h["name"]} <- {v[0]} ({len(c)} candidates)')
                else: print(f'  {label} NOT placed: {h["name"]}')
        return n
    hf = HERE / 'research/huts.json'; hu = json.loads(hf.read_text()); n1 = place(hu['huts'], 'hut')
    for h in hu['huts']:   # route_check: Gnadenalm lies on the Untertauern side of the pass road, joined to no lift or run of the circuit (graph island): not drawn
        if h['name'] == 'Gnadenalm' and h.get('map') is not False:
            h['map'] = False; h['map_note'] = 'not drawn: hut and toboggan area by the Untertauern bus stop, no lift or piste of the Tauernrunde reaches it (route check: unreachable); published 1250 m vs 1626 m terrain at the OSM position'
    for h in hu['huts']:
        if h.get('lat') is not None:
            s, ln, dd = nearest_sector(h['lat'], h['lon']); h['sub_area'] = s
            h['sub_area_note'] = f'sector of the nearest lift ({ln}, {dd:.0f} m), by map position'
    sf = HERE / 'research/spots.json'; sp = json.loads(sf.read_text()); n2 = place(sp['spots'], 'spot')
    print(f'placed {n1} huts, {n2} spots')
    if apply: hf.write_text(json.dumps(hu, ensure_ascii=False, indent=2) + '\n'); sf.write_text(json.dumps(sp, ensure_ascii=False, indent=2) + '\n')
    # 4 transport
    tf = HERE / 'research/transport.json'; tr = json.loads(tf.read_text())
    byname = {}
    for ln in tr['lines']:
        for s in ln['stops']: byname.setdefault(norm(s['name']), set()).add(ln['ref'])
    names = {norm(re.sub(r'^Obertauern ', '', k)): k for k in byname}
    print('OSM stops:', sorted({s[0] for s in stops if s[0]}))
    stopxy = []
    for nm, p, oid in stops:
        k = norm(nm)
        kk = k if k in byname else next((x for x in byname if x.endswith(k) or k.endswith(x) or norm(re.sub(r'^obertauern ', '', x)) == norm(re.sub(r'^obertauern ', '', k))), None)
        if kk: stopxy.append((kk, nm, p, oid))
    for ln in tr['lines']:
        for s in ln['stops']:
            if s.get('lat') is None:
                c = [x for x in stopxy if x[0] == norm(s['name'])]
                if c: s['lat'], s['lon'] = round(c[0][2][0], 6), round(c[0][2][1], 6); s['coord_source'] = f'OpenStreetMap {c[0][3]} (matched by stop name, {CHECKED})'; s['osm_name'] = c[0][1]
    print('stops with a position:', sum(1 for ln in tr['lines'] for s in ln['stops'] if s.get('lat') is not None), 'of', sum(len(ln['stops']) for ln in tr['lines']))
    acc = [a for a in tr['lift_access'] if a.get('match') == 'stop is named after the lift']
    have = {a['lift'].split(' (')[0] for a in acc}
    for n, pts in ll.items():
        if n in have: continue
        b = pts[0]; cand = []
        for kk, nm, p, oid in stopxy:
            x, y = fr.xy(*p); y = -y; dd = math.dist(b, (x, y))
            if dd <= 250: cand.append((dd, kk, nm, oid))
        cand.sort()
        if cand:
            best = cand[0]; stopsn = ';'.join(sorted({c[1] for c in cand if c[0] <= best[0] + 60}))
            lines = sorted({r for k in stopsn.split(';') for r in byname.get(k, ())})
            num = next(o['num'] for o in lo['lifts'] if o['name'] == n)
            acc.append(dict(lift=f'{n} ({num:02d})', stop=';'.join(next(s['name'] for ln in tr['lines'] for s in ln['stops'] if norm(s['name']) == k) for k in stopsn.split(';')),
                            lines=', '.join(lines), walk_m_approx=round(best[0], -1), match=f'nearest OSM bus stop to the lift bottom station ({best[0]:.0f} m straight line), builder {CHECKED}',
                            confirm=True, source=f'https://www.openstreetmap.org/{best[3]}'))
    # the three research rows keep their own names (lift names without the number)
    for a in acc: a['lift'] = re.sub(r'\s*\(\d+\)$', '', a['lift'])
    tr['lift_access'] = acc
    print('lift_access rows:', len(acc), [a['lift'] for a in acc])
    if apply: tf.write_text(json.dumps(tr, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
