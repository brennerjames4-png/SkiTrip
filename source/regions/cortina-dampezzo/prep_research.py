"""Prepare Cortina d'Ampezzo's research for the build (area-local; shared code untouched). Idempotent: every edit checks whether it is done.

    <python with rasterio> source/regions/cortina-dampezzo/prep_research.py            stage 1 (needs no map data)
    <python with rasterio> source/regions/cortina-dampezzo/prep_research.py --places   stage 2 (needs data.json from a first build)

Stage 1 (8 Dec 2026)
1. research/lifts_official.json: the lifts of the San Vito (ODH skiresort pid 56), Auronzo (57) and Misurina (101) sides move to `lifts_out_of_scope`
   (Lead decision, owner question A9: they are not Cortina's own areas); sub_area = the four sector names of region.json (the Skyline gondola
   goes under Cinque Torri-Falzarego-Lagazuoi); `live_id` = the Open Data Hub id (the pipeline copies it to data.json as the live source's key).
2. research/runs_official.json: run sub_area slugs -> the sector names; the Mietres row (a count on dolomiti.it, no run) is set aside.
3. research/transport.json: line `ref`; `lift_access` rewritten in the shape build_region.py reads (one entry per group of lifts: `lift` = ODH ids
   joined by commas, `stop` = stop names joined by ';' (no null: the shared guard at places.py:132 crashes on stop null), `lines` = a comma string);
   the researcher's rows kept in `lift_access_research`. S37 prints one run a day each way: `every_min` 1440 (the router has no time of day).
Stage 2 (--places): huts and spots without coordinates matched by name to OSM venues (one cached Overpass query), huts' sub_area = the sector of the nearest lift,
   bus stops positioned from OSM bus stops by name, the 10 weather points of region.json placed on OSM lift stations."""
import sys, json, math, re, unicodedata, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
RS = HERE / 'research'
CACHE = HERE.parent.parent / '.cache' / 'osm'
DATE = '8 Dec 2026'
SECT = {'tofana': 'Tofana–Socrepes–Pocol', 'cristallo-faloria-mietres': 'Cristallo–Faloria–Mietres',
        'cinque-torri-lagazuoi': 'Cinque Torri–Falzarego–Lagazuoi', 'col-gallina': 'Col Gallina'}
SECT_LIFT = {'Tofana–Socrepes–Pocol': SECT['tofana'], 'Cristallo–Faloria–Mietres': SECT['cristallo-faloria-mietres'],
             'Cinque Torri–Passo Falzarego–Lagazuoi': SECT['cinque-torri-lagazuoi'], 'Col Gallina': SECT['col-gallina'], 'Cortina Skyline': SECT['cinque-torri-lagazuoi']}
OUT = {'Misurina – Col de Varda': 'Misurina side (ODH skiresort pid 101)', 'Loita': 'Misurina side (ODH skiresort pid 101)',
       'Donariè': 'San Vito di Cadore side (ODH pid 56)', 'Tambres': 'San Vito di Cadore side (ODH pid 56)', 'San Marco': 'San Vito di Cadore side (ODH pid 56)',
       'Taiarezze/Malon': 'Auronzo side (ODH pid 57)', 'Malón': 'Auronzo side (ODH pid 57)', 'Ansiei': 'Auronzo side (ODH pid 57)'}
KX = 111320 * math.cos(math.radians(46.53)); KY = 111190


def load(f): return json.loads((RS / f).read_text())
def save(f, d): (RS / f).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
def dist(a, b): return math.hypot((a[0] - b[0]) * KY, (a[1] - b[1]) * KX)


def note(d, text):
    be = d.setdefault('builder_edits', [])
    if text not in be: be.append(text)


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9]+', ' ', s)).strip()


def stage1():
    d = load('lifts_official.json')
    if not d.get('lifts_out_of_scope'):
        d['lifts_out_of_scope'] = []
        keep = []
        for L in d['lifts']:
            if L['name'] in OUT:
                L['out_of_scope_why'] = OUT[L['name']] + ': not one of Cortina d\'Ampezzo\'s own areas (Lead decision on owner question A9, 8 Dec 2026)'
                d['lifts_out_of_scope'].append(L)
            else: keep.append(L)
        d['lifts'] = keep
    for L in d['lifts']:
        if L.get('sub_area') in SECT_LIFT:
            L['sub_area_research'] = L['sub_area']; L['sub_area'] = SECT_LIFT[L['sub_area']]
        if L.get('odh_id') and not L.get('live_id'): L['live_id'] = L['odh_id']
    note(d, f"Builder {DATE}: {len(d['lifts_out_of_scope'])} lifts of the Misurina, San Vito and Auronzo sides moved to lifts_out_of_scope (owner question A9); "
            "sub_area = the four sector names of region.json (old value in sub_area_research; Cortina Skyline goes under Cinque Torri-Falzarego-Lagazuoi); live_id = odh_id.")
    save('lifts_official.json', d)
    print(f"lifts: {len(d['lifts'])} in scope, {len(d['lifts_out_of_scope'])} out of scope")

    r = load('runs_official.json')
    for x in r['runs']:
        if x['sub_area'] in SECT:
            x['sub_area_slug'] = x['sub_area']; x['sub_area'] = SECT[x['sub_area']]
        if x['key'] == 'cristallo-faloria-mietres:mietres-guargne' or x.get('key', '').endswith(':mietres-guargne'):
            x['status'] = 'likely_obsolete'; x['status_note'] = f'Builder {DATE}: a count on dolomiti.it (1 blue, unnamed), no run on the map: not built'
    for v in r.get('validation_runs', []):
        if v.get('sub_area') in SECT: v['sub_area_slug'] = v['sub_area']; v['sub_area'] = SECT[v['sub_area']]
    note(r, f'Builder {DATE}: sub_area slugs replaced by the sector names of region.json (old value in sub_area_slug); the Mietres count row set aside (status likely_obsolete).')
    save('runs_official.json', r)

    t = load('transport.json')
    for l in t['lines']: l.setdefault('ref', l['id'])
    for l in t['lines']:
        if l['id'] == 'S37':
            l['every_min_research'] = l.get('every_min'); l['every_min'] = 1440
            l['every_min_note'] = (f"Builder {DATE}: the sheet prints one run a day each way (16:05 out, 16:45 back), so the interval is a day (1440 min): the router adds half of it as waiting time and "
                                   "offers this link only as a last resort. The router has no time of day for bus links (shared-code request in STATUS.md).")
    if not t.get('lift_access_research'):
        t['lift_access_research'] = t['lift_access']
        G = [("1_243", "Funivia Faloria", "S32,S33,S34,S38"),
             ("1_228", "Tofana Freccia nel cielo", "S31,S34"),
             ("1_1762184646, 1_221", "Socrepes - Gilardon;Gilardon - Socrepes;Lacedel;Lacedel - Bivio per Col;Bivio per Col - Lacedel;Socrepes", "S31,S33"),
             ("1_220, 1_224", "Pocol", "S33,S37"),
             ("1_247, 1_244, 1_245", "Rio Gere", "S38"),
             ("1_214, 1_215", "Passo Falzarego", "S37"),
             ("1_216", "Col Gallina", "S37"),
             ("1_217, 1_793997110", "Cinque torri", "S37")]
        t['lift_access'] = [dict(lift=a, stop=b, lines=c, source='research/transport.json lift_access_research (stop names from the Dolomiti Bus sheets), lifts by ODH id', confirm=False) for a, b, c in G]
        for a in t['lift_access']:
            if a['lines'] in ('S31,S33', 'S33,S37') or '1_793997110' in a['lift']: a['confirm'] = True; a['confirm_note'] = 'walking distance from the stop to the station not measured (researcher)'
    note(t, f"Builder {DATE}: line ref = id; lift_access rewritten for build_region.py (one entry per group of lifts, ODH ids, stops joined by ';'); researcher's rows in lift_access_research; "
            "S37 every_min 1440 (one run a day each way).")
    save('transport.json', t)
    print('transport: lift_access', len(t['lift_access']))


# ---- run name aliases (official name -> how OSM spells it), from the 8 Dec 2026 OSM answer
OSM_NAMES = {
    ('21', 'Tofana–Socrepes–Pocol'): ['Olympia Pocol', 'Olympia'],
    ('campo-scuola-socrepes', 'Tofana–Socrepes–Pocol'): ['Baby Socrepes - Campo scuola', 'Campo scuola'],
    ('35', 'Tofana–Socrepes–Pocol'): ['Stratofana (Olimpia delle Tofane)'],
    ('35-schuss', 'Tofana–Socrepes–Pocol'): ['Schuss (Olimpia delle Tofane)'],
    ('32', 'Tofana–Socrepes–Pocol'): ['Canalone di Tofana'],
    ('45', 'Tofana–Socrepes–Pocol'): ['Skiweg Rumerlo - Colfiere'],
    ('46', 'Tofana–Socrepes–Pocol'): ['Bus Tofana'],
    ('48', 'Tofana–Socrepes–Pocol'): ['Canalini 1'],
    ('48-variante', 'Tofana–Socrepes–Pocol'): ['Canalini 2'],
    ('11', 'Cinque Torri–Falzarego–Lagazuoi'): ['Cinque Torri'],
    ('8', 'Col Gallina'): ['Collegamento Falzarego - Col Gallina', 'Collegamento Col Gallina - Bai de Dones'],
    ('collegamento-col-gallina-lagazuoi', 'Col Gallina'): ['Collegamento Lagazuoi - Col Gallina']}


def stage1b():
    r = load('runs_official.json'); n = 0
    for x in r['runs']:
        k = (x['key'].split(':', 1)[1], x['sub_area'])
        if k in OSM_NAMES and not x.get('osm_names'):
            x['osm_names'] = OSM_NAMES[k]; x['osm_names_note'] = f'Builder {DATE}: how OSM spells this run (8 Dec 2026 OSM answer)'; n += 1
    note(r, f'Builder {DATE}: osm_names set on {len(OSM_NAMES)} rows (OSM spells them differently: Olympia, Cinque Torri, "Bus Tofana", Canalini 1/2, Collegamento ...).')
    save('runs_official.json', r)
    # the Skyline: OSM draws it as two gondola sections (Son dei Prade - Cianzope, Cianzope - Bai de Dones); ODH has one record
    d = load('lifts_official.json')
    if not any(L['name'].startswith('Cortina Skyline 1') for L in d['lifts']):
        old = next(L for L in d['lifts'] if L['name'] == 'Cortina Skyline')
        base = dict(old); base.pop('num', None)
        rows = []
        for no, nm, osm, bm, tm in ((85, 'Cortina Skyline 1 (Son dei Prade – Cianzopè)', 1004286463, 1637, None), (86, 'Cortina Skyline 2 (Cianzopè – Bai de Dones)', 1004286464, None, 1879)):
            L = dict(base); L.update(num=no, name=nm, osm_id=osm, base_m=bm, top_m=tm, rideDown=True)
            L['key'] = 'cortina-dampezzo:Cortina:' + nm
            L['osm_id_source'] = f'Builder {DATE}: OSM way {osm}, matched by its ref {no} and its name'
            L['rideDown_note'] = ('Builder 8 Dec 2026: the Skyline is the link between the Tofana (Pocol) and Cinque Torri-Falzarego sectors, so it must carry skiers both ways (assumed from the link role, not read on '
                                  'an operator page: confirm).')
            L['section_note'] = ('OSM draws the Skyline as two gondola sections; the Open Data Hub has one record (1_793997110, altitudes 1637 m and 1879 m, its two coordinates both lie at Bai de Dones: '
                                 'data-quality flag). The official altitude of the end that is known is used, the other end comes from the terrain.')
            L['confirm'] = True; L['confirm_note'] = 'no 2026/27 opening dates or hours published (ODH has no winter schedule); altitudes of the middle station not published; both ways assumed'
            L['confirm_fields'] = ['hours', 'rideDown', 'altitudes']
            rows.append(L)
        d['lifts'] = [L for L in d['lifts'] if L['name'] != 'Cortina Skyline'] + rows
        d['skyline_original'] = old
        note(d, f'Builder {DATE}: Cortina Skyline split into the two OSM sections (rows 85 and 86, same live_id), rideDown true, altitudes of the unknown ends from the terrain.')
    # Cima Tofana cable car (Freccia nel Cielo stage 3): the summit has no marked piste, so skiers ride down
    for L in d['lifts']:
        if L['name'] == 'Ra Valles – Cima Tofana' and not L.get('rideDown'):
            L['rideDown'] = True
            L['rideDown_note'] = (f'Builder {DATE}: no marked piste leaves the 3192 m top station (only the off-piste Canalone), so the cable car must carry skiers down; assumed from the lack of a piste and the cable-car type, '
                                  'not read on the operator page: confirm.')
            L['confirm_fields'] = sorted(set(L.get('confirm_fields') or ['hours']) | {'rideDown'})
            note(d, f'Builder {DATE}: Ra Valles - Cima Tofana rideDown true (summit has no piste).')
    save('lifts_official.json', d)
    # patches.json
    pa = json.loads((HERE / 'patches.json').read_text())
    pa['removeRuns'] = [
        dict(osm=909088241, name_osm='Cinque', why='a short chain of OSM pistes (Uno, Quattro, Cinque) with the Col Tondo chair and platter at Cortina town: none is on the official lists or in the Open Data Hub: not part of the network'),
        dict(osm=909120044, name_osm='Quattro', why='same chain as Cinque (Col Tondo): not on any official list'),
        dict(osm=924137987, name_osm='Uno', why='same chain as Cinque (Col Tondo): not on any official list'),
        dict(osm=909087148, name_osm='', why='piste of the OSM Col Tondo platter, not on any official list')]
    pa['renameRuns'] = [
        dict(osm=295883802, name='Faloria Normale', why='OSM typo "Faloriai Normale" (official 60 Faloria Normale)'),
        dict(osm=767865776, name='Colfiere – Cortina (ski way)', why='OSM names this way "Taiarezze" with ref 96, which are an Auronzo run name and number (ODH 96 Taiarezze, skiresort 57); it joins Colfiere to the Cortina base of the Freccia nel Cielo: neutral name, official name unconfirmed (candidates Stries 44 or Skiweg Rumerlo 45)'),
        dict(osm=99343073, name='Colfiere – Cortina (ski way)', why='same as 767865776')]
    (HERE / 'patches.json').write_text(json.dumps(pa, ensure_ascii=False, indent=1) + '\n')
    print('stage 1b: osm_names', n, ', skyline split, patches')


def keyname_dummy(): pass

BB = (46.482, 11.99, 46.595, 12.225)
Q = ('[out:json][timeout:180][bbox:%s,%s,%s,%s];(nwr["name"]["amenity"~"^(bar|pub|restaurant|cafe|nightclub|biergarten|fast_food|ice_cream)$"];'
     'nwr["name"]["tourism"="alpine_hut"];nwr["highway"="bus_stop"];nwr["public_transport"~"platform|stop_position"]["bus"="yes"];);out center tags;') % BB
WEATHER = [  # (lift name, end 0 bottom / -1 top, role, point name, altitude m (official lift altitude: ODH / operators))
    ('Faloria', 0, 'valley', 'Cortina town (Faloria cable car valley station)', 1226), ('Lacedel – Socrepes', 0, 'valley', 'Socrepes (Lacedel – Socrepes gondola valley station)', 1334),
    ('Rio Gere – Son Forca', 0, 'mid', 'Rio Gere (Rio Gere – Son Forca chair valley station)', 1691), ('Cortina – Col Drusciè', -1, 'mid', 'Col Drusciè (Freccia nel Cielo, middle station)', 1769),
    ('Faloria', -1, 'mid', 'Faloria (cable car top station)', 2120), ('Falzarego – Lagazuoi', 0, 'mid', 'Passo Falzarego (Lagazuoi cable car valley station)', 2105),
    ('Ra Valles – Cima Tofana', -1, 'top', 'Cima Tofana (Freccia nel Cielo top station)', 3192), ('Vitelli', -1, 'top', 'Vitelli (chair top station, Faloria)', 2359),
    ('Falzarego – Lagazuoi', -1, 'top', 'Lagazuoi (cable car top station)', 2740), ('Averau', -1, 'top', 'Averau / Nuvolau (Averau chair top station)', 2424)]


def keyname(n):
    n = norm(re.sub(r'\(.*?\)', ' ', n))
    return re.sub(r'\b(rifugio|ristorante|baita|bar|caffe|cafe|chalet|pizzeria|ciasa|enoteca|hotel|club|pub|grill|wine|da|di|de|del|della|al|the|cortina|capanna|ski|pista)\b', '', n).replace('  ', ' ').strip()


ALIAS = {}   # research name -> OSM spelling, same venue


def stage2(apply=True):
    from regionkit import fetch
    from regionkit.fetch import overpass
    from regionkit.geo import Frame
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
    data, meta = overpass(Q, 'cortina-dampezzo-venues')
    els = data['elements']; print(f"{len(els)} OSM objects ({meta['endpoint']}, as of {meta['osm_base']})")
    def xy(e): return (e['lat'], e['lon']) if e['type'] == 'node' else ((e.get('center') or {}).get('lat'), (e.get('center') or {}).get('lon'))
    venues = [(e['tags']['name'], xy(e), f"{e['type']}/{e['id']}") for e in els if (e['tags'].get('amenity') or e['tags'].get('tourism')) and xy(e)[0]]
    stops = [(e['tags'].get('name'), xy(e), f"{e['type']}/{e['id']}") for e in els if (e['tags'].get('highway') == 'bus_stop' or e['tags'].get('public_transport')) and xy(e)[0] and e['tags'].get('name')]
    d = json.loads((HERE / 'data.json').read_text())
    reg = json.loads((HERE / 'region.json').read_text()); fr = Frame(reg, 40)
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
                k = keyname(ALIAS.get(h['name'], h['name'])); c = [v for v in venues if len(k) >= 4 and keyname(v[0]) == k] or \
                    [v for v in venues if len(k) >= 5 and len(keyname(v[0])) >= 5 and (keyname(v[0]) in k or k in keyname(v[0]))]
                if c:
                    v = c[0]; h['lat'], h['lon'] = round(v[1][0], 6), round(v[1][1], 6); h['coord_source'] = f'OpenStreetMap {v[2]} "{v[0]}" (matched by name by the builder {DATE})'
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
                    s['lat'], s['lon'] = round(c[0][1][0], 6), round(c[0][1][1], 6); s['coord_source'] = f'OpenStreetMap {c[0][2]} (matched by stop name, {DATE})'; s['osm_name'] = c[0][0]; n3 += 1
    print('bus stops positioned:', n3, 'of', sum(len(ln['stops']) for ln in tr['lines']))
    # weather points on the ends of the lifts the build drew (data.json lift lines, 1 m rounding)
    pts = []
    for name, which, role, label, el in WEATHER:
        L = next(x for x in d['lifts'] if x['n'] == name); P = L['p']
        x, z = (P[0], P[1]) if which == 0 else (P[-2], P[-1])
        la, lo_ = fr.ll(x, -z)
        pts.append(dict(name=label, role=role, lat=round(la, 5), lon=round(lo_, 5), elev=el, confirm=True,
                        source=f"OpenStreetMap lift line of {name}, {'bottom' if which == 0 else 'top'} end, as drawn in data.json (ODbL); altitude from the official lift altitude, Open Data Hub (CC0) and the lift companies (confirm)"))
    reg.setdefault('weather', {'model': 'best_match'})
    reg['weather']['points'] = pts
    top = next(p for p in pts if p['name'].startswith('Col Drusciè')); reg['weather'].update(lat=top['lat'], lon=top['lon'], elev=1769, name='Col Drusciè')
    if apply:
        hf.write_text(json.dumps(hu, ensure_ascii=False, indent=1) + '\n'); sf.write_text(json.dumps(sp, ensure_ascii=False, indent=1) + '\n'); tf.write_text(json.dumps(tr, ensure_ascii=False, indent=1) + '\n')
        (HERE / 'region.json').write_text(json.dumps(reg, ensure_ascii=False, indent=1))
    print('weather points:', [(p['name'][:22], p['lat'], p['lon']) for p in pts])





# ---- run live ids: the Open Data Hub DSS slope id ("1_<pid>") of each official run, by the DSS run number (unique inside the four in-scope sectors) or, for the numbers
# the DSS uses twice, by the title (Olympia/Stratofana, Canalini 1/2, Vitelli): research/live_sample.json slopes (read 7 Dec 2026)
LIVE_RUN_BY_KEY = {'35': '1_215895', '35-schuss': '1_215892', '48': '1_215850', '48-variante': '1_215847', '62-alta': '1_215932', '62-bassa': '1_215931',
                   'campo-scuola-socrepes': '1_215849', 'collegamento-col-gallina-lagazuoi': '1_76378592'}


def stage1c():
    s = load('live_sample.json'); r = load('runs_official.json')
    ok = {'82', '83', '99', '100'}
    byno = {}
    for x in s['slopes']:
        if x['skiresort_pid'] in ok and x['number'] and x['only_for_export'] != 'true': byno.setdefault(x['number'], []).append(x['id'])
    n = 0; miss = []
    for x in r['runs']:
        if x.get('status') == 'likely_obsolete': continue
        k = x['key'].split(':', 1)[1]
        lid = LIVE_RUN_BY_KEY.get(k) or (byno[x['no']][0] if str(x.get('no')) in byno and len(byno[str(x['no'])]) == 1 else None)
        if lid: x['live_id'] = lid; n += 1
        else: miss.append(f"{x['no']} {x['name']}")
    note(r, f"Builder {DATE}: live_id = the Open Data Hub DSS slope id on {n} rows (by DSS number; titles for the numbers used twice). No DSS row: {', '.join(miss)}.")
    save('runs_official.json', r)
    print('run live ids', n, 'without:', miss)


RIDE_NOTE = 'Riding down is assumed: the operator does not say skiers may ride this lift downhill (unconfirmed).'
SEASON_CONFIRM = {   # lift -> (card note, real single source of the end date)
    'Falzarego': ('The 2 May season end is the Open Data Hub winter window of this chair alone (1_215); no operator page states it (unconfirmed).', 'Open Data Hub 1_215'),
    'Faloria': ('The 2 May season end is the Open Data Hub winter window only (1_243); no operator page states it (unconfirmed).', 'Open Data Hub 1_243'),
    'Col Gallina': ('No season end is published: the 2 May area end is used (unconfirmed). Opening 27 Nov is a press item on impianticortina.it.', 'none: area end used; opening from impianticortina.it'),
}


def stage1d():
    """Round 3 (Verifier G D3, D5): ride-down note on the lift cards, season-end doubts on three lifts, the count of lifts without a winter season (11)."""
    d = load('lifts_official.json')
    for L in d['lifts']:
        if L.get('rideDown') and RIDE_NOTE not in (L.get('note') or ''):
            L['note'] = ((L.get('note') + ' ') if L.get('note') else '') + RIDE_NOTE
        if L['name'] in SEASON_CONFIRM:
            txt, src = SEASON_CONFIRM[L['name']]
            L['confirm'] = True
            cf = list(L.get('confirm_fields') or [])
            if 'season end date' not in cf: cf.append('season end date')
            L['confirm_fields'] = cf
            L['season_end_confirm_source'] = src
            if txt not in (L.get('note') or ''): L['note'] = ((L.get('note') + ' ') if L.get('note') else '') + txt
    c = d['count']
    c['without_hours_in_scope'] = 11
    c['without_hours_in_scope_note'] = (f'Builder {DATE} (Verifier G D5): 11 of the 27 lifts drawn have no published winter season (Averau, Fedare, Croda Negra, Olimpia, Baby Socrepes, Tofana Express, '
                                        'Ra Valles - Cima Tofana, Rio Gere - Son Forca, Padeon, Cortina Skyline 1 and 2); the count of 13 above includes 3 out-of-scope lifts and counts the Skyline once.')
    save('lifts_official.json', d)
    print('stage 1d: ride-down notes, season-end doubts, count 11')


if __name__ == '__main__':
    stage1(); stage1b(); stage1c(); stage1d()
    if '--places' in sys.argv: stage2()
