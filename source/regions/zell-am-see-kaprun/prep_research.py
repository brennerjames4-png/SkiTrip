"""Prepare Zell am See-Kaprun's research for the build (area-local; shared code untouched). Idempotent.

    <python with rasterio> source/regions/zell-am-see-kaprun/prep_research.py [--apply]            stage 1 (needs no map data)
    <python with rasterio> source/regions/zell-am-see-kaprun/prep_research.py --apply --places     stage 2 (needs data.json from a first build: OSM venues, bus stops, weather points)

Stage 1
1. research/runs_official.json: run sub_area slugs -> the region.json AREA names (numbers repeat between the two operators, so the number match is per area),
   validation rows cut to the two that carry an official length and drop (Trass, Black Mamba).
2. research/lifts_official.json: `confirm_fields` on every lift, funicular letter f -> g, hours/season marks, weekly closures into notes.
3. research/transport.json: lift_access rewritten (one row per lift, `lift` = the official number or name, `lines` a comma string, stops joined by ';'; null stops -> '': the
   shared guard at places.py:132 crashes on stop null); line 660 per-stop `first` set to one single run (07:20 from Zell, Mon-Fri) so a ride time is one run's difference.
Stage 2 (--places): huts and spots without coordinates matched by name to OSM venues (one cached Overpass query), huts' sub_area = the sub-area of the nearest lift,
bus stops positioned from OSM bus stops by name, weather points of region.json placed on OSM lift stations."""
import sys, json, math, re, unicodedata, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
CHECKED = '2026-12-07'
AREA = {'schmitten': 'Schmittenhöhe', 'kitzsteinhorn': 'Kitzsteinhorn-Kaprun', 'maiskogel': 'Kitzsteinhorn-Kaprun', 'lechnerberg': 'Kitzsteinhorn-Kaprun'}
SUBNAME = {'schmitten': 'Schmittenhöhe', 'kitzsteinhorn': 'Kitzsteinhorn', 'maiskogel': 'Maiskogel', 'lechnerberg': 'Lechnerberg'}
TYPE_LETTER = {'f': 'g', 'd': 's'}   # research letters -> the app's (funicular = g, as Paradiski/Tignes/Zermatt/Sölden; drag = s)
OSM_IDS = {   # official lift name -> OSM way id: the OSM name differs from the official one (roman numerals, "Kaprun" suffix...), so the shared name match missed them
    'Gletscherjet 1': 15503046, 'Gletscherjet 2': 14498567, '3K K-onnection': 673539309, 'Almbahn': 14804031, 'Sonnenkarbahn 1': 14498555, 'Sonnenkarbahn 2': 104907176,
    'Kitzlift 1': 463028521, 'Kitzlift 2': 463028520, 'Schneehasenlift': 431615939, 'Lechnerberglift 1': 462979776, 'Lechnerberglift 2': 226625461,
    'Gletschershuttle': 49438343, 'zellamseeXpress I (Viehhofen - Winkelstation)': 1255225714, 'zellamseeXpress II (Winkelstation - Salersbachköpfl)': 447200480}
RIDE_DOWN = ['Gletscherjet 1', 'Panoramabahn', '3K K-onnection', 'MK Maiskogelbahn']   # the valley gondolas of the Kaprun side, ridden downhill too (route check 7 Dec 2026)
KEEP_VALID = {'schmitten:14': ('Schmittenhöhe', '14', 'Trass Abfahrt'), 'kitzsteinhorn:14': ('Kitzsteinhorn-Kaprun', '14', 'Black Mamba')}


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9]+', ' ', s)).strip()


def stage1(apply):
    f = HERE / 'research/runs_official.json'; ro = json.loads(f.read_text())
    for r in ro['runs']:
        if r['sub_area'] in AREA:
            r['sub_area_slug'] = r['sub_area']; r['sub_area'] = AREA[r['sub_area']]
        cs = {x['colour'] for x in (r.get('colour_segments') or [])}
        if len(cs) > 1 and r.get('colour'):   # a run in two colours (hotel blog segments): the list colour is its hardest part; OSM's per-piece colours are used instead
            r['colour_hardest'] = r['colour']; r['colour'] = None
            r['colour_note'] = 'two colours on the list (' + ', '.join(f"{x['colour']} {x['length_m']} m" for x in r['colour_segments']) + '): the map keeps OSM colour per piece; hardest colour kept here as colour_hardest'
    keep = []
    for v in ro.get('validation_runs', []):
        if v.get('key') in KEEP_VALID:
            a, no, nm = KEEP_VALID[v['key']]
            v['sub_area'] = a; v['no'] = no; v['name'] = nm; keep.append(v)
    if not ro.get('validation_runs_dropped'):
        ro['validation_runs_dropped'] = [dict(name=v['name'], length_m=v.get('length_m'), why='no official drop (or not one run, or aggregator-only): not comparable with one OSM run')
                                         for v in ro.get('validation_runs', []) if v not in keep]
    ro['validation_runs'] = keep
    if apply: f.write_text(json.dumps(ro, ensure_ascii=False, indent=1) + '\n')
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text())
    for o in lo['lifts']:
        if o.get('type_letter') in TYPE_LETTER: o['type_letter_research'] = o['type_letter']; o['type_letter'] = TYPE_LETTER[o['type_letter']]
        if o['name'] in OSM_IDS:
            o['osm_id'] = OSM_IDS[o['name']]; o['osm_note'] = 'set by prep_research.py: the OSM name differs from the official one'
        if o['name'] in RIDE_DOWN:
            o['rideDown'] = True
            o['rideDown_note'] = ("Route check (7 Dec 2026): from the glacier or Maiskogel there is no marked run drawn in OSM down to the Kaprun valley stations, so without it nobody gets back to Kaprun or the bus. "
                                  "Gondolas that carry skiers down to the valley are assumed to run both ways: confirm with Gletscherbahnen Kaprun.")
        sch = o['sub_area'] == 'Schmittenhöhe'
        fields = ['base_m', 'top_m', 'ride_min', 'season dates (planned)' if sch else 'season dates']
        if sch: fields.append('hours')
        else: fields.append("hours (the operator's page gives today's hours, no dates)")
        o['confirm'] = True; o['confirm_fields'] = fields
        o['confirm_note'] = ('Dates are marked planned on schmitten.at (4 Dec 2026 season start). ' if sch else 'Hours are the operator\'s current page values (kitzsteinhorn.at, 7 Dec 2026), no season table; the end date 2 May is the pass validity. ') \
            + 'Altitudes, length, seats and ride time are aggregator values (skiresort.com) where given.'
        # Round 3 (Verifier G D1, D4): the lift card prints `note`. Last ascent is the operator's (kitzsteinhorn.at, 7 Dec 2026); the map's lastRide is the closing time.
        close = (o.get('closes') or [{}])[0].get('time'); la = o.get('last_ascent'); nt = []
        if la and close and la != close:
            nt.append(f"Last ascent {la} (kitzsteinhorn.at, 7 Dec 2026); the lift runs until {close}. The map uses the closing time: not confirmed.")
        if o['name'] in RIDE_DOWN:
            nt.append("Riding down is assumed: the operator does not say skiers may ride this lift downhill (unconfirmed).")
        o['note'] = ' '.join(nt) if nt else o.pop('note', None) and None
        if o['note'] is None: o.pop('note', None)
        cd = o.get('closed_days')
        if cd and not any('CLOSED DAYS' in n for n in (o.get('notes') or [])):
            o['notes'] = list(o.get('notes') or []) + [f'CLOSED DAYS: {cd} (schmitten.at; not applied by the app, shown here)']
    if apply: f.write_text(json.dumps(lo, ensure_ascii=False, indent=1) + '\n')
    f = HERE / 'research/huts.json'; hu = json.loads(f.read_text())
    for h in hu['huts']:
        if h['name'] == 'Eisbär Bar' and 'ele_note' not in h:
            h['ele_note'] = 'Published 1040 m (kitzsteinhorn.at); the position (OSM) is 999 m on the BEV laser model: the card shows the published value. Not confirmed.'
            h['confirm_fields'] = list(h.get('confirm_fields') or []) + ['altitude']
    if apply: f.write_text(json.dumps(hu, ensure_ascii=False, indent=1) + '\n')
    f = HERE / 'research/transport.json'; tr = json.loads(f.read_text())
    L660 = next(l for l in tr['lines'] if l['id'] == '660')
    RUN0720 = {'Zell am See Postplatz': '07:20', 'Zell am See Bahnhof': '07:23', 'Schüttdorf Areitbahn': '07:29', 'Kaprun Maiskogelbahn (A / Sigm.-Thun-Str.)': '07:41',
               'Kaprun Ortsmitte': '07:43', 'Kaprun Kitzsteinhorn Bergbahn': '07:54'}
    for s in L660['stops']:
        if s['name'] in RUN0720 and not s.get('first_sheet'):
            s['first_sheet'] = s['first']; s['first'] = RUN0720[s['name']]
            s['first_note'] = "set to the 07:20 Mon-Fri run's time (research links 'minutes_note'): the sheet's first column mixes early runs that stop short; a ride time must be one run's difference. Day's first bus in first_sheet."
    SRC660 = 'https://www.kitzsteinhorn.at/pdfs/fahrplaene/Fahrplan660_ZellamSee-Kitzsteinhorn.pdf'
    def row(lift, stop, lines, **kw): return dict(lift=lift, stop=stop, lines=lines, walk_m_approx=None, source=kw.pop('source', SRC660), **kw)
    if not tr.get('lift_access_research'): tr['lift_access_research'] = tr['lift_access']
    tr['lift_access'] = [
        row('areitXpress', 'Schüttdorf Areitbahn;areitXpress', '660, shuttle-schuettdorf-areitxpress', confirm=True, confirm_note='660 stop "Schüttdorf Areitbahn"; the shuttle sheet is 2025/26: confirm 2026/27.'),
        row('cityXpress', 'cityXpress Talstation;Zell am See Postplatz;Zell am See Bahnhof', '71, 660', confirm=True,
            confirm_note='Line 71 stop cityXpress Talstation (2024/25 sheet). Bus 660 is boarded at Postplatz or Bahnhof, one stop (about 1 min on line 71) from the cityXpress base: the walk is not added to the ride time.', source='https://www.schmitten.at/Downloads/Skiserviceangebot/2024_25/Linie%2071.pdf'),
        row('Schmittenhöhebahn', 'Schmittenhöhebahn Talstation', '71', confirm=True, confirm_note='2024/25 sheet; 2026/27 not found.', source='https://www.schmitten.at/Downloads/Skiserviceangebot/2024_25/Linie%2071.pdf'),
        row('trassXpress', '', '', confirm=True, confirm_note='Zell valley station; no bus stop of that name on the sheets read (listed for the walk links only).'),
        row('Sonnenalmbahn', '', '', confirm=True, confirm_note='Zell valley station; no bus stop of that name on the sheets read (listed for the walk links only).'),
        row('MK Maiskogelbahn', 'Kaprun Maiskogelbahn (A / Sigm.-Thun-Str.);Maiskogelbahn (Talstation)', '660, K, D',
            source='https://www.kitzsteinhorn.at/pdfs/fahrplaene/Fahrplan_LinieK_Kaprun.pdf'),
        row('Gletscherjet 1', 'Kaprun Kitzsteinhorn Bergbahn;Kitzsteinhorn Bergbahn', '660, K', source='https://www.kitzsteinhorn.at/pdfs/fahrplaene/Fahrplan_LinieK_Kaprun.pdf'),
        row('Panoramabahn', 'Kaprun Kitzsteinhorn Bergbahn;Kitzsteinhorn Bergbahn', '660, K', confirm=True, confirm_note='Valley station of the Panoramabahn is a few hundred metres from the Gletscherjet 1 station; the bus stop "Kitzsteinhorn Bergbahn" serves both (operator: Gletscherbahn valley station).'),
        row('Lechnerberglift 1', 'Lechnerberglift', 'D', source='https://www.kitzsteinhorn.at/pdfs/fahrplaene/Dorfbus-Fahrplan.pdf', note='operator bus stop no. 59'),
        row('Lechnerberglift 2', 'Lechnerberglift', 'D', source='https://www.kitzsteinhorn.at/pdfs/fahrplaene/Dorfbus-Fahrplan.pdf', note='operator bus stop no. 59'),
    ]
    tr['lift_access_note'] = 'rewritten by prep_research.py: one row per valley lift, lift = official number or name; the original rows (E5) are kept in lift_access_research'
    if apply: f.write_text(json.dumps(tr, ensure_ascii=False, indent=1) + '\n')
    print(f'stage 1: {len(ro["runs"])} runs, {len(keep)} validation rows, {len(lo["lifts"])} lifts, {len(tr["lift_access"])} lift_access rows' + ('' if apply else ' (dry run)'))


def cache_elements():
    import glob
    f = max(glob.glob(str(HERE.parent.parent / '.cache/osm/zell-am-see-kaprun-ski-*.json')), key=lambda p: pathlib.Path(p).stat().st_mtime)
    return json.loads(open(f).read())['data']['elements']


def foreign(la, lo):
    """why an OSM piste way is not this area's (None when it is): the box clips Skicircus Saalbach (west), Piesendorf / Fusch practice slopes"""
    if lo < 12.70 and la > 47.24: return 'Skicircus Saalbach Hinterglemm Leogang Fieberbrunn (a separate area), Piesendorf Nagelköpfl or Fusch: not part of Zell am See-Kaprun; the box clips them'
    if lo > 12.80 and la < 47.27: return 'Fusch / Bruck practice slope (a different lift company), not part of Zell am See-Kaprun'
    return None


# OSM ways whose ref or name points at the wrong official run, or that carry no ref: forced to the official run (patches.json nameRuns)
NAME_RUNS = [   # (OSM way, official run name, number, area, why)
    (750898785, 'Trass Abfahrt', '14', 'Schmittenhöhe', 'OSM names this top part of the Trass "Trassabfahrt" but gives it ref 1 (Breiteckpiste): it is official piste 14, the Trass'),
    (319880256, 'Rennstrecke', '6', 'Schmittenhöhe', 'OSM "Rennstrecke" ref 6: two official rows share number 6 (Rennstrecke red, Slalomhang black); the name decides'),
    (53621625, 'Rettenwandpiste', '10a', 'Kitzsteinhorn-Kaprun', 'OSM "10a Rettenwandpiste 2" carries ref X4 (Jump Run): it is the Rettenwandpiste 10a'),
    (447345386, 'Magnetköpflpiste', '1a', 'Kitzsteinhorn-Kaprun', 'OSM "1a Magnetköpflpiste" has no ref: official 1a'),
    (104920223, 'Familienabfahrt', '31', 'Kitzsteinhorn-Kaprun', 'OSM names this way "31" with no ref: official piste 31 (Maiskogel Familienabfahrt)'),
    (1354862218, 'Familienabfahrt', '31', 'Kitzsteinhorn-Kaprun', 'OSM names this way "31" with no ref: official piste 31'),
    (1354862225, 'Familienabfahrt', '31', 'Kitzsteinhorn-Kaprun', 'OSM names this way "31" with no ref: official piste 31'),
    (1433334703, 'Zeller Skiweg', '7', 'Schmittenhöhe', 'OSM names this way "7" with no ref: official piste 7'),
    (285709462, 'Standard Abfahrt', '13', 'Schmittenhöhe', 'OSM spells it "Standardabfahrt" with no ref: official piste 13'),
    (1456228266, 'Viehhofen-Abfahrt', 'X4', 'Schmittenhöhe', 'OSM "X4 Skiroute Viehhofen neu": the Viehhofen ski route X4 (OSM draws it as a red piste)'),
    (104878017, 'Sonnkogel Route', 'X5', 'Schmittenhöhe', 'OSM spells it "Sonnenkogel Route" with no ref: official X5'),
    (52253329, 'Hirschkogelpiste', '2', 'Schmittenhöhe', 'OSM "Jausernabfahrt" without ref, same name as the pieces of ref 2: official piste 2'),
    (963661741, 'Piste Drachentunnel', None, 'Schmittenhöhe', 'OSM "Drachenpiste": the short piste of the Drachentunnel carpet (by name, confirm)')]
EXTEND = [{'lift': 'Kapellenbahn', 'end': 'bottom', 'maxM': 300, 'why': 'new 8-seat chair 1728-1964 m (2026/27): the OSM line is the shorter old alignment, its base is 28 m too high; carried straight on down to the official altitude'}]


def stage1b(apply):
    els = cache_elements(); nodes = {e['id']: (e['lat'], e['lon']) for e in els if e['type'] == 'node'}
    rem = []
    for e in els:
        t = e.get('tags', {})
        if e['type'] != 'way' or 'piste:type' not in t or t['piste:type'] in ('nordic', 'skitour', 'hike', 'sled', 'ski_jump'): continue
        pts = [nodes[n] for n in e['nodes'] if n in nodes]
        if not pts: continue
        why = foreign(sum(a for a, b in pts) / len(pts), sum(b for a, b in pts) / len(pts))
        if why: rem.append({'osm': e['id'], 'name_osm': t.get('name') or '', 'why': why})
    rem.sort(key=lambda r: r['osm'])
    pf = HERE / 'patches.json'; pa = json.loads(pf.read_text()); pa['removeRuns'] = rem
    pa['nameRuns'] = [dict(osm=o, run=run, no=no, sub_area=a, why=why) if no else dict(osm=o, run=run, sub_area=a, why=why) for o, run, no, a, why in NAME_RUNS]
    pa['extendLift'] = [{k: v for k, v in e.items() if k != 'why'} | {'why': e['why']} for e in EXTEND]
    if apply: pf.write_text(json.dumps(pa, ensure_ascii=False, indent=1) + '\n')
    print(f'stage 1b: {len(rem)} foreign OSM piste ways in removeRuns, {len(NAME_RUNS)} nameRuns, {len(EXTEND)} extendLift')


BB = (47.17, 12.65, 47.385, 12.84)
Q = ('[out:json][timeout:180][bbox:%s,%s,%s,%s];(nwr["name"]["amenity"~"^(bar|pub|restaurant|cafe|nightclub|biergarten|fast_food|ice_cream)$"];'
     'nwr["name"]["tourism"="alpine_hut"];nwr["highway"="bus_stop"];nwr["public_transport"~"platform|stop_position"]["bus"="yes"];);out center tags;') % BB
WEATHER = [  # (lift name, end, role, point name, research elevation m, where the elevation comes from)
    ('areitXpress', 0, 'valley', 'areitXpress valley station (Schüttdorf, Zell am See)', 766), ('MK Maiskogelbahn', 0, 'valley', 'MK Maiskogelbahn valley station (Kaprun)', 768),
    ('Gletscherjet 1', 0, 'valley', 'Gletscherjet 1 valley station (Kitzsteinhorn)', 911),
    ('MK Maiskogelbahn', -1, 'mid', 'Maiskogel (MK Maiskogelbahn top station)', 1570), ('trassXpress', -1, 'mid', 'trassXpress top station (Schmittenhöhe)', 1901),
    ('Langwiedbahn', 0, 'mid', 'Langwied (Langwiedbahn base, Gletscherjet 1 top)', 1976), ('Gletscherjet 2', -1, 'mid', 'Alpincenter (Gletscherjet 2 top station)', 2453),
    ('Schmittenhöhebahn', -1, 'top', 'Schmittenhöhe (Schmittenhöhebahn top station)', 1955), ('Kristallbahn', -1, 'top', 'Kristallbahn top station (Kitzsteinhorn)', 2678),
    ('Gipfelbahn', -1, 'top', 'Kitzsteinhorn summit (Gipfelbahn top station)', 3029)]


def keyname(n):
    n = norm(re.sub(r'\(.*?\)', ' ', n))
    return re.sub(r'\b(alm|hutte|huette|stadl|bar|restaurant|cafe|gasthof|gasthaus|berggasthof|schirmbar|hotel|haus)\b', '', n).strip()


ALIAS = {}   # research name -> OSM spelling, same venue


def stage2(apply):
    from regionkit import fetch
    from regionkit.fetch import overpass
    from regionkit.geo import Frame
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
    data, meta = overpass(Q, 'zell-am-see-kaprun-venues')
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
            h['sub_area_note'] = f"sub-area of the nearest lift ({ln}, {dd:.0f} m), by map position"
    sf = HERE / 'research/spots.json'; sp = json.loads(sf.read_text()); n2 = place(sp['spots'], 'spot')
    for h in hu['huts']:
        if not h.get('hours'):
            h['hours'] = 'Opening hours not published; assumed to follow the lifts' + ('; call ahead.' if h.get('phone') else '.')
            cf = h.setdefault('confirm_fields', [])
            if 'hours' not in cf: cf.append('hours')
            h['confirm'] = True
    print(f'placed {n1} huts, {n2} spots')
    tf = HERE / 'research/transport.json'; tr = json.loads(tf.read_text()); n3 = 0
    byk = {}
    for nm, p, oid in stops:
        byk.setdefault(norm(re.sub(r'^(Kaprun|Zell am See|Schüttdorf) ', '', nm)), []).append((nm, p, oid)); byk.setdefault(norm(nm), []).append((nm, p, oid))
    for ln in tr['lines']:
        for s in ln['stops']:
            if s.get('lat') is None:
                c = byk.get(norm(s['name'])) or byk.get(norm(re.sub(r'^(Kaprun|Zell am See|Schüttdorf) ', '', s['name']))) or byk.get(norm(re.sub(r'\s*\(.*\)$', '', s['name'])))
                if c:
                    s['lat'], s['lon'] = round(c[0][1][0], 6), round(c[0][1][1], 6); s['coord_source'] = f'OpenStreetMap {c[0][2]} (matched by stop name, {CHECKED})'; s['osm_name'] = c[0][0]; n3 += 1
    print('bus stops positioned:', n3, 'of', sum(len(ln['stops']) for ln in tr['lines']))
    # weather points on the ends of the lifts the build drew (data.json lift lines, 1 m rounding)
    pts = []
    for name, which, role, label, el in WEATHER:
        L = next(x for x in d['lifts'] if x['n'] == name); P = L['p']
        x, z = (P[0], P[1]) if which == 0 else (P[-2], P[-1])
        la, lo_ = fr.ll(x, -z)
        pts.append(dict(name=label, role=role, lat=round(la, 5), lon=round(lo_, 5), elev=el, confirm=True,
                        source=f"OpenStreetMap lift line of {name}, {'bottom' if which == 0 else 'top'} end, as drawn in data.json (ODbL); altitude from the lift list at kitzsteinhorn.at / schmitten.at / skiresort.com (confirm)"))
    reg['weather']['points'] = pts
    top = next(p for p in pts if p['name'].startswith('Schmittenhöhe')); reg['weather'].update(lat=top['lat'], lon=top['lon'], elev=1955)
    if apply:
        hf.write_text(json.dumps(hu, ensure_ascii=False, indent=1) + '\n'); sf.write_text(json.dumps(sp, ensure_ascii=False, indent=1) + '\n'); tf.write_text(json.dumps(tr, ensure_ascii=False, indent=1) + '\n')
        (HERE / 'region.json').write_text(json.dumps(reg, ensure_ascii=False, indent=1))
    print('weather points:', [(p['name'][:22], p['lat'], p['lon']) for p in pts])


if __name__ == '__main__':
    stage1('--apply' in sys.argv)
    if '--patches' in sys.argv: stage1b('--apply' in sys.argv)
    if '--places' in sys.argv: stage2('--apply' in sys.argv)
