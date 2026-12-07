"""Prepare Soelden's research for the build (area-local; shared code untouched). Idempotent.

    <python with rasterio> source/regions/soelden/prep_research.py [--apply]            stage 1 (needs no map data)
    <python with rasterio> source/regions/soelden/prep_research.py --apply --places     stage 2 (needs data.json from a first build: OSM venues, bus stops)

Stage 1
1. research/lifts_official.json: `live_id` = the title on soelden.com's status page (one real GET, 7 Dec 2026, research/live_sample.json);
   `sub_area` = the operator's three groups (Gaislachkogl 10, Giggijoch 12, Glacier 9); hours from the page ("Operating time", last descent in a note),
   season windows from the operator news page (whole area 6 Nov - 18 Apr, glacier 9 Oct - 2 May, Gaislachkogl lifts from 12 Nov). Today's hours: `confirm`.
2. research/runs_official.json: display names 'Piste <no>' / 'Skiroute <no>' (the operator publishes numbers only), sub_area slugs -> the sub-area names.
3. research/transport.json: lift_access rewritten, one row per lift (line refs the router can find, null stops -> '': the shared guard at places.py:132
   crashes on stop null), walk-only rows for lifts with no bus stop. Bus times stay as read from the ÖTZTALER sheets (confirm).
Stage 2 (--places): huts and spots without coordinates matched by name to OSM venues (one cached Overpass query), huts' sub_area = the group of the nearest lift,
bus stops positioned from OSM bus stops by name."""
import sys, json, math, re, unicodedata, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
CHECKED = '2026-12-07'
PAGE = 'https://www.soelden.com/en/live-information/status'
NEWS = 'https://www.soelden.com/en/live-information/ski-resort-news'
TITLE = {   # our lift name -> title on the status page (live_and_transport.md table, checked against live_sample.json)
    'Gaislachkoglbahn I': '8EUB Gaislachkogl I', 'Gaislachkoglbahn II': '3SK Gaislachkogl II', 'Heidebahn': '4SK Heidebahn', 'Wasserkar': '6SK Wasserkar',
    'Gaislachalm': 'SL Gaislachalm', 'Gratl': '6SK Gratl', 'Stabele': '6SK Stabele', 'Zentrum Shuttle': 'Zentrum Shuttle', 'Innerwald I': 'SL Innerwald I',
    'Innerwald II': 'SL Innerwald II', 'Giggijochbahn': '10EUB Giggijoch', 'Langegg': '6SK Langegg', 'Mini Giggijoch': 'Minilift Giggijoch',
    'Hainbachkar': '4SK Hainbachkar', 'Silberbrünnl': '8SK Silberbrünnl', 'Giggijoch': '8SK Giggijoch', 'Roßkirplbahn': '4SK Rosskirpl',
    'Rotkoglbahn': '10EUB Hochsölden-Rotkogl', 'Seekogl': '4SB Seekogl', 'Einzeiger': '8SK Einzeiger', 'Schwarzkogl': '4SK Schwarzkogl',
    'Gletscherexpress': '8EUB Gletscherexpress', 'Gletscherband': 'Gletscherband', 'Schwarze Schneid Bahn I': '8EUB Schwarze Schneid I',
    'Schwarze Schneid Bahn II': '8EUB Schwarze Schneid II', 'Karleskogl': 'SL Karleskogl', 'Seiterjöchl': 'SL Seiterjoechl', 'Seiterkarbahn': '6SK Seiterkar',
    'Tiefenbachbahn': '8EUB Tiefenbach', 'Mutkogl': 'SL Mutkogl', 'Minilift Tiefenbach': 'Minilift Tiefenbach'}
ALT_BEV = {   # round 2 altitude check: lifts whose listed (aggregator) altitudes differ from the BEV ground at the drawn line's ends by more than 10 m; name -> (BEV base, BEV top, text)
    'Gletscherexpress': (2669, 2751, "The line rises only 82 m over about 1.6 km: BEV agrees with the listed 2672 to 2756 m (within 5 m), so the low altitudes are real (a long, flat valley link); the earlier 'top may be wrong' remark is resolved. Length and ride time stay aggregator values."),
    'Gaislachalm': (1954, 2123, "Both listed altitudes are 146 m above the ground at the drawn line (the 169 m drop agrees): either the listed altitudes are wrong or the OSM line is elsewhere; unresolved, confirm with Bergbahnen Soelden."),
    'Mutkogl': (3016, 3214, "Ground is 24 m (base) and 30 m (top) above the listed values; the lift was rebuilt for 2026/27 (route shortened to 859 m), so the OSM line may be the old one; confirm."),
    'Innerwald II': (1461, 1537, "The top ground is 53 m below the listed 1590 m (the OSM line may run to a different top than the operator's); confirm."),
    'Innerwald I': (1461, 1567, "The top ground is 27 m above the listed 1540 m; confirm."),
    'Karleskogl': (2971, 3245, "The base ground is 20 m below the listed 2991 m; confirm."),
    'Giggijochbahn': (1346, 2274, "The base ground is 16 m below the listed 1362 m (the OSM base is on the valley side of the listed station); confirm."),
}
SUB = {'gaislachkogl': 'Gaislachkogl', 'giggijoch': 'Giggijoch', 'glacier': 'Glacier'}
GLACIER_FROM = '2026-10-09'
OSM_IDS = {   # official lift -> OSM way (the OSM name differs from the official one, so the shared name match missed them); Rotkoglbahn = first of the two OSM gondola sections (build.py CHAIN)
    'Schwarze Schneid Bahn I': 28523290, 'Schwarze Schneid Bahn II': 140592069, 'Seiterkarbahn': 28523289, 'Langegg': 24189367,
    'Minilift Tiefenbach': 44044859, 'Mini Giggijoch': 197171962, 'Rotkoglbahn': 1547800361, 'Zentrum Shuttle': 197790814}
TYPE_LETTER = {'d': 's', 'f': 'g'}   # research letters -> the app's (drag = s; funicular = g, as Paradiski/Tignes/Zermatt)


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9]+', ' ', s)).strip()


def stage1(apply):
    live = json.loads((HERE / 'research/live_sample.json').read_text())
    feed = {l['title']: l for l in live['lifts']}
    assert set(TITLE.values()) == set(feed), set(feed) ^ set(TITLE.values())
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text())
    for o in lo['lifts']:
        t = TITLE[o['name']]; x = feed[t]
        o['live_id'] = t; o['sub_area'] = x['group']
        o['sub_area_note'] = "the operator's own group on soelden.com's status page (Gaislachkogl 10, Giggijoch 12, Glacier 9 lifts), read 7 Dec 2026"
        glacier = (o.get('season') or {}).get('from', '') <= GLACIER_FROM
        gk = o['name'].startswith('Gaislachkoglbahn')
        fr = '2026-11-12' if gk else (GLACIER_FROM if glacier else '2026-11-06'); to = '2027-05-02' if glacier else '2027-04-18'
        o['season'] = {'from': fr, 'to': to, 'source': NEWS, 'area_level': not gk,
                       'note': 'glacier ski area 9 Oct 2026 - 2 May 2027' if glacier else ('Gaislachkoglbahn page: from 12 Nov; winter area to 18 Apr' if gk else 'winter ski area 6 Nov 2026 - 18 Apr 2027')}
        m = re.match(r'^(\d\d:\d\d) - (\d\d:\d\d)$', x.get('operating') or '')
        notes = [n for n in (o.get('notes') or []) if not n.startswith('HOURS (status page)')]
        if m:
            o['opens'] = m.group(1); o['closes'] = [{'opens': m.group(1), 'time': m.group(2)}]
            txt = f"HOURS (status page): {m.group(1)}-{m.group(2)}" + (f", last descent {x['last_descent']}" if x.get('last_descent') else '') + ' (soelden.com status page, 7 Dec 2026: today\'s hours, not a season table).'
            notes.append(txt)
        o['notes'] = notes
        o['hours_source'] = PAGE + ' (one GET 2026-12-07, "Operating time")'
        o['closed'] = o.get('closed') or []
        o['confirm'] = True
        o['confirm_note'] = ("Hours are today's (7 Dec 2026) from the operator's status page and can change through the season; season dates from the operator news page. "
                             "Altitudes, length, seats and ride time are aggregator values (skiresort.com).")
        notes = [n for n in o['notes'] if not n.startswith('BEV CHECK')]
        if o['name'] in ALT_BEV:
            b, t, why = ALT_BEV[o['name']]
            notes.append(f"BEV CHECK (round 2, 7 Dec 2026, BEV ALS-DGM 1 m at the drawn line's ends): ground {b} m at the base and {t} m at the top against the listed {o['base_m']} and {o['top_m']} m. {why}")
            o['confirm_note'] += ' ' + why
        else:
            notes.append('BEV CHECK (round 2, 7 Dec 2026): ground at the drawn line ends is within 10 m of the listed base and top altitudes.')
        o['notes'] = notes
        if o['name'] in OSM_IDS:
            o['osm_id'] = OSM_IDS[o['name']]; o['osm_note'] = 'set by prep_research.py: the OSM name differs from the official one' + ('; Zentrum Shuttle is drawn by build.py from OSM railway=funicular way 197790814 (not an aerialway tag)' if o['name'] == 'Zentrum Shuttle' else '')
        if o.get('type_letter') in TYPE_LETTER: o['type_letter_research'] = o['type_letter']; o['type_letter'] = TYPE_LETTER[o['type_letter']]
        if o['name'] == 'Gletscherexpress':   # route check (7 Dec 2026): without it nobody gets from the Giggijoch side to the glacier base
            o['rideDown'] = True; o['rideDown_note'] = ("Route check: the Gletscherexpress rises only 84 m (2672 to 2756 m) over about 2 km and its top station sits at the Einzeiger top, so it is the link between the Giggijoch side and the Rettenbach glacier base; "
                                                       "no marked run joins them, so the router must ride it downhill too. Both directions are assumed: confirm with Bergbahnen Sölden.")
        o['confirm_fields'] = ['base_m', 'top_m', 'ride_min', 'hours (today\'s)', 'season dates']
    if apply: f.write_text(json.dumps(lo, ensure_ascii=False, indent=1) + '\n')
    f = HERE / 'research/runs_official.json'; ro = json.loads(f.read_text()); n2 = 0
    for r in ro['runs']:
        if r['sub_area'] in SUB:
            r['sub_area_slug'] = r['sub_area']; r['sub_area'] = SUB[r['sub_area']]
        if r.get('name') is None and r.get('no'):
            r['name'] = ('Skiroute ' if r['kind'] == 'U' else 'Piste ') + str(r['no']); n2 += 1
            r['name_note'] = "label made by the builder from the run number: the operator publishes numbers only, no names"
        if r.get('no'):    # OSM names the pistes by the bare number ("13"); the alias table matches OSM ways that carry a name but no ref
            r['osm_names'] = list(dict.fromkeys(list(r.get('osm_names') or []) + [str(r['no'])]))
        if r['key'] == 'gaislachkogl:skirouten-gaislachalm': r['osm_names'] = ['Gaislachalm']
        if r['key'] == 'giggijoch:19-2':
            r['status'] = 'same_as:19'; r['same_as_note'] = "the status page lists 'Piste Nr. 19' twice (two sections, one open one closed on 7 Dec); OSM carries both under ref 19, so the second row is folded into the first (length 2600 + 1100 m on the list)"
    keep = [v for v in ro.get('validation_runs', []) if v['key'] == 'glacier:worldcup-rettenbach']
    if not ro.get('validation_runs_dropped'):
        ro['validation_runs_dropped'] = [dict(name=v['name'], length_m=v.get('length_m'), why='the list length is rounded to 100 m and the "valley run" rows combine several pistes (Piste 13/14/38), or the row is a route, not a run (BIG3 Rally, Longest descent): not comparable with one OSM run')
                                         for v in ro.get('validation_runs', []) if v not in keep]
    ro['validation_runs'] = keep
    for v in keep:
        v['sub_area'] = 'Glacier'; v['no'] = '31'; v['name'] = 'Piste 31 (Rettenbach World Cup slope)'
        v['no_note'] = ("the operator publishes no piste number for the World Cup slope. Identified by the builder (7 Dec 2026) as piste 31 (black): it is the only OSM run that ends at 2670 m on the Rettenbach glacier "
                        "under the Schwarze Schneid lifts, 1.25 km long (OSM 1020 m + 233 m pieces); confirm. The OSM line starts at the lift top (2990 m), the race start (3040 m) is 50 m higher")
    if apply: f.write_text(json.dumps(ro, ensure_ascii=False, indent=1) + '\n')
    f = HERE / 'research/transport.json'; tr = json.loads(f.read_text())
    SRC = 'https://www.oetztaler.at/uploads/tx_bh/859/60-j27-1_13_12_26_-_04_04_27.pdf'
    tr['lift_access'] = [
        dict(lift='Gaislachkoglbahn I', stop='Gaislachkoglbahn (D);Gaislachkoglbahn (A);Gaislachkoglbahn (E)', lines='60, 60b, 52/57, 55, 56', walk_m_approx=None,
             match='stops are named after the lift station (bays A, D, E)', source=SRC, confirm=True),
        dict(lift='Giggijochbahn', stop='Giggijochbahn (E);Giggijochbahn (A);Giggijochbahn (D);Giggijochbahn (C)', lines='60, 60b, 52/57, 53, 54, 56', walk_m_approx=None,
             match='stops are named after the lift station (bays A, C, D, E)', source=SRC, confirm=True)]
    for name, why in (('Zentrum Shuttle', 'funicular from the village centre; no bus stop of that name on the sheets read'),
                      ('Innerwald I', 'Innerwald T-bar; the Innerwald shuttle (12 Nov - 12 Dec sheet only) ends at the Gaislachkogl base, no sheet from 13 Dec found'),
                      ('Innerwald II', 'Innerwald T-bar; see Innerwald I'),
                      ('Rotkoglbahn', 'Hochsölden: no bus stop on the sheets read; listed for the walk links only')):
        tr['lift_access'].append(dict(lift=name, stop='', lines='', walk_m_approx=None, match='no bus stop (walk links only)', confirm=True, confirm_note=why, source=SRC))
    tr['lift_access_unpublished'] = [dict(a, stop=a.get('stop') or '') for a in tr.get('lift_access_unpublished', [])]
    if apply: f.write_text(json.dumps(tr, ensure_ascii=False, indent=1) + '\n')
    hf1 = HERE / 'research/huts.json'; hu1 = json.loads(hf1.read_text()); hut_fix(hu1['huts'])
    if apply: hf1.write_text(json.dumps(hu1, ensure_ascii=False, indent=1) + '\n')
    print(f'stage 1: {len(lo["lifts"])} lifts, {n2} runs named, {len(tr["lift_access"])} lift_access rows' + ('' if apply else ' (dry run)'))


BB = (46.88, 10.90, 47.00, 11.05)
Q = ('[out:json][timeout:180][bbox:%s,%s,%s,%s];(nwr["name"]["amenity"~"^(bar|pub|restaurant|cafe|nightclub|biergarten|fast_food|ice_cream)$"];'
     'nwr["name"]["tourism"="alpine_hut"];nwr["highway"="bus_stop"];nwr["public_transport"~"platform|stop_position"]["bus"="yes"];);out center tags;') % BB


def hut_fix(rows):
    """Round 3 (Verifier D5), idempotent: label corrections that the nearest-lift rule cannot make."""
    for h in rows:
        cf = h.setdefault('confirm_fields', [])
        if h['name'].startswith('Rettenbach Market Restaurant'):
            h['sub_area'] = 'Glacier'
            h['sub_area_note'] = ("the nearest lift is the Gletscherexpress (Giggijoch group, 51 m), but the restaurant stands at the Rettenbach glacier base by the Schwarze Schneid I base "
                                  "(OSM way 867342307, BEV ground about 2669 m): filed under Glacier by hand in round 3 (Verifier D5)")
        if h['name'].startswith('Gaislach Alm'):
            if 'ele_m' not in cf: cf.append('ele_m')
            add = "Listed altitude 2040 m (soelden.com) against about 1970 m ground at the OSM position (BEV 1971 m): the listed figure is shown, confirm."
            if add not in (h.get('confirm_note') or ''): h['confirm_note'] = ((h.get('confirm_note') or '') + ' ' + add).strip()
            h['confirm'] = True
        if h['name'] == "s'Finale":
            if 'phone' not in cf: cf.append('phone')
            add = "No phone number is published on the page read: left empty, not invented."
            if add not in (h.get('confirm_note') or ''): h['confirm_note'] = ((h.get('confirm_note') or '') + ' ' + add).strip()
            h['confirm'] = True


def keyname(n):
    n = norm(re.sub(r'\(.*?\)', ' ', n))
    return re.sub(r'\b(alm|hutte|huette|stadl|bar|restaurant|cafe|gasthof|gasthaus|berggasthof|schirmbar)\b', '', n).strip()


def stage2(apply):
    from regionkit import fetch
    from regionkit.fetch import overpass
    from regionkit.geo import Frame
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
    data, meta = overpass(Q, 'soelden-venues')
    els = data['elements']; print(f"{len(els)} OSM objects ({meta['endpoint']}, as of {meta['osm_base']})")
    def xy(e): return (e['lat'], e['lon']) if e['type'] == 'node' else ((e.get('center') or {}).get('lat'), (e.get('center') or {}).get('lon'))
    venues = [(e['tags']['name'], xy(e), f"{e['type']}/{e['id']}") for e in els if (e['tags'].get('amenity') or e['tags'].get('tourism')) and xy(e)[0]]
    stops = [(e['tags'].get('name'), xy(e), f"{e['type']}/{e['id']}") for e in els if (e['tags'].get('highway') == 'bus_stop' or e['tags'].get('public_transport')) and xy(e)[0] and e['tags'].get('name')]
    d = json.loads((HERE / 'data.json').read_text())
    reg = json.loads((HERE / 'region.json').read_text()); fr = Frame(reg, 50)
    lo = json.loads((HERE / 'research/lifts_official.json').read_text())
    sub_by = {o['name']: o['sub_area'] for o in lo['lifts']}
    ll = {L['n']: [(L['p'][i], L['p'][i + 1]) for i in range(0, len(L['p']), 2)] for L in d['lifts']}
    def nearest(lat, lon):
        x, y = fr.xy(lat, lon); y = -y; best = None
        for n, pts in ll.items():
            dd = min(math.dist((x, y), q) for q in pts)
            if best is None or dd < best[0]: best = (dd, n)
        return sub_by[best[1]], best[1], best[0]
    ALIAS = {'Tiefenbach Glacier Restaurant': 'Tiefenbachgletscher SB Restaurant', 'Wirtshaus am Giggijoch': 'Wirtshaus Giggijoch'}   # same venue, different wording
    def place(rows, label):
        n = 0
        for h in rows:
            if str(h.get('coord_source') or '').startswith('OpenStreetMap') and 'by the builder' in str(h.get('coord_source')):   # placed by an earlier run: redo (idempotent)
                h['lat'] = h['lon'] = None; h['confirm_note'] = (h.get('confirm_note') or '').replace(' Position from OpenStreetMap, matched by name: not an official pin.', '').strip()
            if h.get('lat') is None:
                k = keyname(ALIAS.get(h['name'], h['name'])); c = [v for v in venues if keyname(v[0]) and keyname(v[0]) == k] or \
                    [v for v in venues if keyname(v[0]) and (len(k) > 4 and ((len(keyname(v[0])) > 4 and keyname(v[0]) in k) or k in keyname(v[0])))]
                if c:
                    v = c[0]; h['lat'], h['lon'] = round(v[1][0], 6), round(v[1][1], 6); h['coord_source'] = f'OpenStreetMap {v[2]} "{v[0]}" (matched by name by the builder {CHECKED})'
                    h['confirm'] = True; h['confirm_note'] = ((h.get('confirm_note') or '') + ' Position from OpenStreetMap, matched by name: not an official pin.').strip(); n += 1
                    print(f'  {label} placed: {h["name"]} <- {v[0]} ({len(c)} candidates)')
                else: print(f'  {label} NOT placed: {h["name"]}')
        return n
    hf = HERE / 'research/huts.json'; hu = json.loads(hf.read_text()); n1 = place(hu['huts'], 'hut')
    for h in hu['huts']:
        if h.get('lat') is not None:
            s, ln, dd = nearest(h['lat'], h['lon']); h['sub_area'] = s
            h['sub_area_note'] = f"group of the nearest lift ({ln}, {dd:.0f} m), by map position"
    sf = HERE / 'research/spots.json'; sp = json.loads(sf.read_text()); n2 = place(sp['spots'], 'spot')
    for h in hu['huts']:
        if not h.get('hours'):
            h['hours'] = 'Opening hours not published; assumed to follow the lifts' + ('; call ahead.' if h.get('phone') else '.')
            cf = h.setdefault('confirm_fields', [])
            if 'hours' not in cf: cf.append('hours')
            h['confirm'] = True
    hut_fix(hu['huts'])
    print(f'placed {n1} huts, {n2} spots')
    tf = HERE / 'research/transport.json'; tr = json.loads(tf.read_text()); n3 = 0
    byk = {}
    SPELL = {'gaislachkoglbahn': 'gaislachkogelbahn talstation', 'giggijochbahn': 'giggijochbahn'}   # the sheets' spelling -> OSM's; bay letters (A..E) are not in OSM
    for nm, p, oid in stops:
        k = norm(re.sub(r'^Sölden ', '', nm)); byk.setdefault(k, []).append((nm, p, oid))
    for a, b in SPELL.items():
        if b in byk: byk[a] = byk[b]
    for ln in tr['lines']:
        for s in ln['stops']:
            if s.get('lat') is None:
                c = byk.get(norm(s['name'])) or byk.get(norm(re.sub(r'\s*\([A-Z]\)$', '', s['name'])))
                if c:
                    s['lat'], s['lon'] = round(c[0][1][0], 6), round(c[0][1][1], 6); s['coord_source'] = f'OpenStreetMap {c[0][2]} (matched by stop name, {CHECKED})'; s['osm_name'] = c[0][0]; n3 += 1
    print('bus stops positioned:', n3, 'of', sum(len(ln['stops']) for ln in tr['lines']))
    if apply:
        hf.write_text(json.dumps(hu, ensure_ascii=False, indent=1) + '\n'); sf.write_text(json.dumps(sp, ensure_ascii=False, indent=1) + '\n'); tf.write_text(json.dumps(tr, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    stage1('--apply' in sys.argv)
    if '--places' in sys.argv: stage2('--apply' in sys.argv)
