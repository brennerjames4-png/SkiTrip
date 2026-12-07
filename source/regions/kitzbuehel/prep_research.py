"""Prepare Kitzbuehel's research for the build (area-local; shared code untouched). Idempotent.

    <python with rasterio> source/regions/kitzbuehel/prep_research.py [--apply]            stage 1 (needs no map data)
    <python with rasterio> source/regions/kitzbuehel/prep_research.py --apply --places     stage 2 (needs data.json from a first build: OSM venues)

Stage 1
1. research/lifts_official.json: every lift gets the operator's live code (A1..G9, H1..H10 on kitzski.at's FacilityApi feed) as `num` and `live_id`
   (matched by name, table CODE below; the 57 research lifts = the feed's 59 rows minus the Bichlalm rows H11/H12, which are out of scope);
   `sub_area` (our own five groups: the operator's slope-status groups plus the Panoramabahn); hours and season dates from the feed
   (research/live_lifts_2026-12-07.json: `operatingTimePeriod`, `operatingDateFrom/To`, one real GET on 7 Dec 2026); operator length and drop kept in `operator`.
   Most windows end 31 Jan 2027: that is the published window, not the season end, so `season.to` stays null there (the area season applies).
2. research/runs_official.json: run `sub_area` slugs -> the region.json sub-area names (SUB); `validation_runs` kept (Streif).
3. research/transport.json: `live_id` on every lift_access row (matched by the lift's code in its name); bus `every_min`/times stay null (2026/27 sheets not found).
Stage 2 (--places): huts and spots without coordinates matched by name to OSM venues (one cached Overpass query), huts' sub_area = the sub-area of the nearest lift,
bus stops positioned from OSM, weather points of region.json placed on OSM lift stations."""
import sys, json, math, re, unicodedata, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
CHECKED = '2026-12-07'
FEED = 'https://www.kitzski.at/webapi/micadoweb?api=SkigebieteManager/Micado.SkigebieteManager.Plugin.FacilityApi/ListFacilities.api&client=https://sgm.kitzski.at&lang=en&region=kitzski&season=winter&type=lift'
CODE = {  # research lift name -> feed identifier
    'Hahnenkammbahn': 'A1', 'Mocking': 'A2', 'Rasmusleiten': 'A3', 'Ministreif': 'A4', 'Ganslern': 'A5', 'Starthaus': 'A6', 'Märchenwald': 'A7', 'Walde': 'A8',
    'Fleckalmbahn': 'B1', 'Maierlbahn': 'B2', 'Ochsalmbahn': 'B3', 'Sonnenrast': 'B4', 'Ehrenbachhöhe': 'B5', 'Streiteckmulde': 'B6',
    'Steinbergkogel': 'C1', 'Jufen': 'C2',
    'Pengelstein I': 'D1', 'Pengelstein II': 'D2', 'Brunn': 'D3', 'Silberstube': 'D4', 'Kasereck': 'D5', 'Hieslegg': 'D6', 'Usterkar': 'D7', 'Hochsaukaser': 'D8',
    '3-S-Bahn': 'D9', 'Übungslift Aschau': 'D10', 'Sun Kid Aschau': 'D11',
    'Gaisberg': 'E1', 'Übungslift Seewiesen Kirchberg (Schatzerlift)': 'E2', 'Übungslift Reith': 'E3', 'Sun Cord Reith': 'E4',
    'Wagstättbahn': 'F1', 'Hausleiten': 'F2', 'Talsen': 'F3', 'Bärenbadkogel 1': 'F4', 'Bärenbadkogel 2': 'F5', 'Gauxjoch': 'F6', 'Trattenbach': 'F7',
    'Resterhöhe': 'G1', 'Pass Thurn': 'G2', 'Sun Kid Resterhöhe': 'G3', 'Resterkogel': 'G4', 'Hanglalm': 'G5', 'Hartkaser': 'G6', 'Zweitausender': 'G7',
    'Panoramabahn Kitzbüheler Alpen I': 'G8', 'Panoramabahn Kitzbüheler Alpen II': 'G9',
    'Hornbahn I': 'H1', 'Hornbahn II': 'H2', 'Horngipfelbahn': 'H3', 'Raintal': 'H4', 'Brunelle': 'H5', 'Alpenhaus': 'H6', 'Hornköpfl': 'H7', 'Eggl': 'H8',
    'Sun Kid Horn': 'H9', 'Trattalmmulde': 'H10',
}
OUT_OF_SCOPE = {'H11', 'H12'}   # Bichlalm (chair) and Schneekatze: Bichlalm is out of the area
SUB = {'hahnenkamm-pengelstein': 'Hahnenkamm-Pengelstein', 'jochberg-resterhoehe': 'Jochberg-Resterhöhe', 'kitzbueheler-horn': 'Kitzbüheler Horn', 'gaisberg': 'Gaisberg and valley slopes'}
PANORAMA = 'Panoramabahn'


def sub_of(code):
    if code in ('G8', 'G9'): return PANORAMA
    if code in ('D10', 'D11') or code.startswith('E'): return SUB['gaisberg']
    return {'A': SUB['hahnenkamm-pengelstein'], 'B': SUB['hahnenkamm-pengelstein'], 'C': SUB['hahnenkamm-pengelstein'], 'D': SUB['hahnenkamm-pengelstein'],
            'F': SUB['jochberg-resterhoehe'], 'G': SUB['jochberg-resterhoehe'], 'H': SUB['kitzbueheler-horn']}[code[0]]


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9]+', ' ', s)).strip()


def stage1(apply):
    feed = {f['identifier']: f for f in json.loads((HERE / 'research/live_lifts_2026-12-07.json').read_text())['facilities']}
    assert set(CODE.values()) | OUT_OF_SCOPE == set(feed), set(feed) ^ (set(CODE.values()) | OUT_OF_SCOPE)
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text())
    for o in lo['lifts']:
        c = CODE[o['name']]; x = feed[c]
        o['num'] = c; o['live_id'] = c; o['sub_area'] = sub_of(c)
        o['sub_area_note'] = 'own groups (the operator publishes slope-status groups only); the code letter is the operator\'s lift group'
        per = (x.get('operatingTimePeriod') or '').strip(); m = re.match(r'^(\d\d:\d\d) - (\d\d:\d\d)$', per)
        fr, to = x['operatingDateFrom'][:10], x['operatingDateTo'][:10]
        window = to in ('2027-01-31',) or (c in ('H1', 'H2', 'H5') and to == '2027-02-28')
        if m:
            o['opens'] = m.group(1); o['closes'] = [{'opens': m.group(1), 'time': m.group(2)}]
        o['season'] = {'from': fr, 'to': None if window else to}
        o['hours_source'] = FEED + ' (read 2026-12-07, fields operatingTimePeriod, operatingDateFrom, operatingDateTo)'
        o['operator'] = {'length_m': x.get('length'), 'drop_m': x.get('height'), 'title': x.get('title'), 'type': x.get('type')}
        o['closed'] = [] if not o.get('closed') else o['closed']
        notes = [n for n in (o.get('notes') or []) if not n.startswith('HOURS:')]
        txt = f"Hours and season start from the operator's own lift feed (kitzski.at, read 7 Dec 2026). "
        if window: txt += f"The feed's window ends {to}: a published window, not the season end, so no end date is set; hours for Feb to Apr are not published."
        else: txt += f"Season window {fr} to {to} as published."
        if c == 'A1': notes.append('HOURS: Fridays 4 Dec to 26 Mar the Hahnenkammbahn runs late to 23:00, Saturdays 19 Dec to 27 Mar to 18:00 (tourism page citing kitzski.at; not on the feed). Uphill for residents and downhill to 17:00 (footnote on the operator timetable).')
        if c == 'H12': pass
        o['notes'] = notes
        if window or (not m):
            prev = (o.get('confirm_note') or '').split('Hours/season not on a readable operator page')[0]
            while txt.strip() in prev: prev = prev.replace(txt.strip(), '')       # (an earlier run appended the same sentence each time)
            o['confirm'] = True; o['confirm_note'] = (txt + ' ' + ' '.join(prev.split())).strip()
        else:
            o['confirm'] = True; o['confirm_note'] = txt + ' Altitudes, seats and ride time come from skiresort.com (an aggregator).'
        o['confirm_fields'] = ['base_m', 'top_m', 'ride_min'] + (['season dates', 'closing time (spring)'] if window else [])   # altitudes and ride minutes are aggregator values for every lift
        if c == 'D9':   # Round 2 route check: without it nobody can get from the Kitzbühel side to the Jochberg side (3-S-Bahn bottom is only reached by lift)
            o['rideDown'] = True; o['rideDown_note'] = 'Round 2 route check (7 Dec 2026): the 3-S-Bahn is the tricable link between the Pengelstein and Jochberg/Resterhöhe sides and no marked run joins them from Pengelstein, so the router must ride it downhill too. Both directions are assumed: confirm with KitzSki.'
        o.pop('confirm_note_old', None)
    if apply: f.write_text(json.dumps(lo, ensure_ascii=False, indent=1) + '\n')
    n1 = len(lo['lifts'])
    f = HERE / 'research/runs_official.json'; ro = json.loads(f.read_text())
    for r in ro['runs']:
        if r['sub_area'] in SUB: r['sub_area_slug'] = r['sub_area']; r['sub_area'] = SUB[r['sub_area']]
    for r in ro.get('validation_runs', []):
        if r.get('sub_area') in SUB: r['sub_area'] = SUB[r['sub_area']]
    if apply: f.write_text(json.dumps(ro, ensure_ascii=False, indent=1) + '\n')
    f = HERE / 'research/transport.json'; tr = json.loads(f.read_text()); n3 = 0
    for a in tr['lift_access']:
        m = re.match(r'^([A-H]\d+) ', a['lift'])
        if m: a['live_id'] = m.group(1); n3 += 1
    have = {a['lift'] for a in tr['lift_access']}   # Round 2 route check: Kirchberg village had no walk link to the main network (its town place binds to the Seewiesen practice lift)
    for a in ({'lift': 'Gaisberg', 'stop': 'Gaisberg', 'lines': ['4004'], 'confirm': True, 'confirm_note': 'Kirchberg village gondola (Gaisbergbahn); stop name "Gaisberg" on line 4004. Added so the walk link (710 m) to the Maierlbahn exists; lift matched by name.'},
              {'lift': 'Übungslift Seewiesen Kirchberg (Schatzerlift)', 'stop': '', 'lines': [], 'confirm': True, 'confirm_note': 'No bus stop at this practice lift: listed only so the walk link (580 m) to the Gaisbergbahn exists (the Kirchberg town place binds to its nearest lift bottom, this one).'}):
        if a['lift'] not in have: tr['lift_access'].append(a)
    if apply: f.write_text(json.dumps(tr, ensure_ascii=False, indent=1) + '\n')
    print(f'stage 1: {n1} lifts coded, {len(ro["runs"])} runs renamed, {n3} lift_access rows with live_id' + ('' if apply else ' (dry run)'))


OSM_IDS = {'H1': 30852720, 'H2': 347370801}   # the shared matcher took "Hornbahn I" for both Horn gondolas (name prefix): the two OSM ways, forced
BICHL_REFS = {'50', '50a', '51', '52'}


def cache_elements():
    import glob
    f = sorted(glob.glob(str(HERE.parent.parent / '.cache/osm/kitzbuehel-ski-*.json')))[-1]
    return json.loads(open(f).read())['data']['elements']


EXTRA_FOREIGN = {1469873290: 'unnamed 34 m piece joined to the Stanglalm Umfahrung (Harschbichl), removed with it (Verifier D3)'}


def foreign(t, la, lo):
    """why an OSM piste way is not this area's (None when it is): other ski areas that the area box clips, and Bichlalm (out of scope)"""
    if (la < 47.30 and lo < 12.39) or (la < 47.34 and lo < 12.32) or 'bramberg' in (t.get('name') or '').lower(): return 'Wildkogel Arena (Neukirchen / Bramberg), a different ski area that the box clips'
    if 'harschbichl' in (t.get('name') or '').lower(): return 'Harschbichl (St. Johann in Tirol), a different ski area that the box clips'
    if la > 47.46 and lo < 12.30: return 'SkiWelt Wilder Kaiser-Brixental (Brixen), a different ski area that the box clips'
    if 'ki-west' in (t.get('name') or '').lower() or 'stanglalm umfahrung' in (t.get('name') or '').lower():
        return 'Ki-West (Kirchberg west) / Harschbichl (St. Johann): not on the KitzSki list, and the lift that reaches it is not drawn (Verifier D3)'
    if t.get('_id') in EXTRA_FOREIGN: return EXTRA_FOREIGN[t['_id']]
    if t.get('ref') in BICHL_REFS or 'bichlalm' in (t.get('name') or '').lower() or (t.get('name') or '') in ('Golf', 'Stuckkogel'):
        return 'Bichlalm (runs 50-52), out of scope: the plan leaves the Bichlalm sector out'
    return None


RUN_IDS = {   # research key -> (OSM way ids, why): OSM carries the same ref on several official runs (21: Streif race course, Streif family run, Walde; 75: Zweitausender red and ski route)
    'hahnenkamm-pengelstein:21-streif-rennstrecke': ([547439924, 320430167, 1472105874, 183009202, 229220044, 229220048, 229219551, 1037424943], 'OSM ways named "Streif-Rennstrecke" (ref 21): the race course from the Starthaus to the finish'),
    'hahnenkamm-pengelstein:21-streif-familienabfahrt': ([547439925, 956695996, 956695997, 229219552, 229220049, 319923954, 319921373, 371927264, 364619005], 'OSM ways named "Streif Familienabfahrt" (ref 21)'),
    'hahnenkamm-pengelstein:21-walde': ([956695993, 319921374, 956695994, 956695995, 1005821141, 956695992], 'OSM ways named "Walde" (ref 21)'),
    'jochberg-resterhoehe:75-zweitausender': ([154482953, 364619019], 'OSM ways "Zweitausender" ref 75 tagged intermediate (red)'),
    'jochberg-resterhoehe:75-zweitausender-skiroute': ([364300049], 'OSM way "Zweitausender" ref 75 tagged advanced (the ski route)'),
}


def stage1b(apply):
    """OSM ids on H1/H2, validation runs cut to the two rows that can be compared, removeRuns for foreign pistes (patches.json)"""
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text())
    for o in lo['lifts']:
        if o['num'] in OSM_IDS:
            o['osm_id'] = OSM_IDS[o['num']]
            o['osm_note'] = 'forced by prep_research.py: the shared name match took Hornbahn I for Hornbahn II (names start alike)'
    if apply: f.write_text(json.dumps(lo, ensure_ascii=False, indent=1) + '\n')
    f = HERE / 'research/runs_official.json'; ro = json.loads(f.read_text())
    keep = [v for v in ro['validation_runs'] if v['name'].startswith('Streif') or v['name'].startswith('Ganslern')]
    if not ro.get('validation_runs_dropped'): ro['validation_runs_dropped'] = [dict(name=v['name'], length_m=v.get('length_m'), why='official length is the sum of several pieces or a different (longer) run than the OSM line: not comparable') for v in ro['validation_runs'] if v not in keep]
    ro['validation_runs'] = keep
    for v in keep:
        if v['name'].startswith('Streif (race'):
            v['name'] = 'Streif-Rennstrecke'; v['no'] = None
            v['name_note'] = 'research name "Streif (race course, downhill)"; renamed so the report finds the OSM race-course run by name (three official rows share number 21)'
    for r in ro['runs']:
        if r['key'] in RUN_IDS:
            r['osm_ids'], why = RUN_IDS[r['key']]; r['osm_ids_note'] = why + ' (assigned by the builder, ' + CHECKED + ')'
        if r['key'] == 'hahnenkamm-pengelstein:21-streif-rennstrecke':
            r['length_note'] = 'The list shows 1450 m (the part open to skiers); the OSM race course is the whole 3312 m course. Official length not used for this row (the card shows the measured length).'
            r['length_m_list'] = r['length_m']; r['length_m'] = None
    if apply: f.write_text(json.dumps(ro, ensure_ascii=False, indent=1) + '\n')
    els = cache_elements(); nodes = {e['id']: (e['lat'], e['lon']) for e in els if e['type'] == 'node'}
    rem = []
    for e in els:
        t = e.get('tags', {})
        if e['type'] != 'way' or 'piste:type' not in t or t['piste:type'] in ('nordic', 'skitour', 'hike', 'sled', 'ski_jump'): continue
        pts = [nodes[n] for n in e['nodes'] if n in nodes]
        if not pts: continue
        why = foreign(dict(t, _id=e['id']), sum(a for a, b in pts) / len(pts), sum(b for a, b in pts) / len(pts))
        if why: rem.append({'osm': e['id'], 'name_osm': t.get('name') or '', 'why': why})
    rem.sort(key=lambda r: r['osm'])
    pf = HERE / 'patches.json'; pa = json.loads(pf.read_text()); pa['removeRuns'] = rem
    pa['nameRuns'] = [{'osm': 1577194171, 'run': 'Hieslegg', 'no': '32', 'why': 'OSM names this red piste way just "32", in the Hieslegg corridor between the Hieslegg lift and run 32a: it is official run 32 Hieslegg (red, 3200 m); Verifier D4'}]
    if apply: pf.write_text(json.dumps(pa, ensure_ascii=False, indent=1) + '\n')
    fh = HERE / 'research/huts.json'; hd = json.loads(fh.read_text()); rows = hd['huts'] if isinstance(hd, dict) else hd; nh = 0
    for h in rows:
        if not h.get('hours'):
            h['hours'] = 'Opening hours not published; assumed to follow the lifts' + ('; call ahead.' if h.get('phone') else '.')
            cf = h.setdefault('confirm_fields', []); 
            if 'hours' not in cf: cf.append('hours')
            h['confirm'] = True; nh += 1
    if apply: fh.write_text(json.dumps(hd, ensure_ascii=False, indent=1) + '\n')
    print(f'stage 1b: {nh} huts with generic hours marked unconfirmed;', end=' ')
    print(f'stage 1b: {len(rem)} foreign OSM piste ways in removeRuns; validation runs kept {len(keep)}')


BB = (47.25, 12.27, 47.485, 12.50)
Q = ('[out:json][timeout:180][bbox:%s,%s,%s,%s];(nwr["name"]["amenity"~"^(bar|pub|restaurant|cafe|nightclub|biergarten|fast_food|ice_cream)$"];'
     'nwr["name"]["tourism"="alpine_hut"];);out center tags;') % BB
WEATHER = [  # (code of the lift, end, role, name, research elevation m)
    ('A1', 0, 'valley', 'Hahnenkammbahn valley station (Kitzbühel)', 782), ('B1', 0, 'valley', 'Fleckalmbahn valley station (Kirchberg)', 814),
    ('F1', 0, 'valley', 'Wagstättbahn valley station (Jochberg)', 933), ('H1', 0, 'valley', 'Hornbahn I valley station (Kitzbühel)', 770),
    ('A1', -1, 'mid', 'Hahnenkammbahn top station', 1660), ('H1', -1, 'mid', 'Hornbahn I top / Hornbahn II valley station', 1276),
    ('G1', 0, 'mid', 'Resterhöhe chair valley station (Pass Thurn side)', 1270), ('G7', -1, 'top', 'Zweitausender top station', 1999),
    ('H3', -1, 'top', 'Horngipfelbahn top station', 1966), ('G9', -1, 'top', 'Panoramabahn II top station', 1896)]


def keyname(n):
    n = norm(re.sub(r'\(.*?\)', ' ', n))
    return re.sub(r'\b(alm|hutte|huette|stadl|bar|restaurant|cafe|gasthof|gasthaus|berggasthof)\b', '', n).strip()


def stage2(apply):
    from regionkit import fetch
    from regionkit.fetch import overpass
    from regionkit.geo import Frame
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
    data, meta = overpass(Q, 'kitzbuehel-venues')
    els = data['elements']; print(f"{len(els)} OSM venues ({meta['endpoint']}, as of {meta['osm_base']})")
    venues = []
    for e in els:
        xy = (e['lat'], e['lon']) if e['type'] == 'node' else ((e.get('center') or {}).get('lat'), (e.get('center') or {}).get('lon'))
        if xy[0]: venues.append((e['tags']['name'], xy, f"{e['type']}/{e['id']}"))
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
            if h.get('lat') is None:
                k = keyname(h['name']); c = [v for v in venues if keyname(v[0]) and (keyname(v[0]) == k or (len(k) > 4 and ((len(keyname(v[0])) > 4 and keyname(v[0]) in k) or (len(k) > 4 and k in keyname(v[0])))))]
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
            h['sub_area_note'] = f'sub-area of the nearest lift ({ln}, {dd:.0f} m), by map position'
    sf = HERE / 'research/spots.json'; sp = json.loads(sf.read_text()); n2 = place(sp['spots'], 'spot')
    print(f'placed {n1} huts, {n2} spots')
    if apply: hf.write_text(json.dumps(hu, ensure_ascii=False, indent=1) + '\n'); sf.write_text(json.dumps(sp, ensure_ascii=False, indent=1) + '\n')
    # weather points on OSM lift stations (end nodes of the OSM lift ways the build drew)
    ways = {e['id']: e for e in cache_elements() if e['type'] == 'way'}; nodes = {e['id']: e for e in cache_elements() if e['type'] == 'node'}
    byref = {}
    for w in ways.values():
        t = w.get('tags', {})
        if t.get('aerialway') and t.get('ref') and t['aerialway'] != 'station': byref.setdefault(t['ref'], []).append(w)
    def end(code, which):
        if code == 'F1': first, second = ways[30854793], ways[759139666]; w = first if which == 0 else second; n = w['nodes'][0] if which == 0 else w['nodes'][-1]
        else:
            w = [x for x in byref[code] if x['id'] != 237374495][0]; n = w['nodes'][which]
        return nodes[n], w
    pts = []
    for code, which, role, name, el in WEATHER:
        nd, w = end(code, which)
        pts.append(dict(name=name, role=role, lat=round(nd['lat'], 6), lon=round(nd['lon'], 6), elev=el, confirm=True,
                        source=f"https://www.openstreetmap.org/way/{w['id']} (OSM lift {code} {'bottom' if which == 0 else 'top'} end; altitude from the lift list at skiresort.com, an aggregator)"))
    reg['weather']['points'] = pts
    a1 = next(p for p in pts if p['name'] == 'Hahnenkammbahn top station'); reg['weather'].update(lat=a1['lat'], lon=a1['lon'], elev=1660)
    if apply: (HERE / 'region.json').write_text(json.dumps(reg, ensure_ascii=False, indent=1))
    print('weather points:', [(p['name'][:22], p['lat'], p['lon']) for p in pts])


if __name__ == '__main__':
    stage1('--apply' in sys.argv)
    stage1b('--apply' in sys.argv)
    if '--places' in sys.argv: stage2('--apply' in sys.argv)
