"""Research fixes for Grandvalira (area-local; shared code untouched; research files edited in place, idempotent).

    <python with rasterio> source/regions/grandvalira/prep_research.py [--apply]

Round 1 (7 Dec 2026):
1. lifts_official.json: sub-area 'Encamp (Funicamp)' -> 'Encamp'; OSM way ids by hand (OSM names are '<operator code> <name>', e.g. 'TSD6 Soldeu', so the
   pipeline's name match finds none): each pairing is the builder's reading of OSM name + sector, marked in `osm_id_source`; the Funicamp funitel is two OSM
   ways (TC Funicamp 1 and 2) and becomes two rows (Funicamp 1, Funicamp 2) chained at the middle station; lift names that occur twice get the operator code
   in brackets so the app can tell them apart ('Soldeu (TSD6)').
2. transport.json lift_access: names follow the renamed lifts.
"""
import sys, json, pathlib, copy
HERE = pathlib.Path(__file__).resolve().parent
CHECKED = '2026-12-07'
# (sector, operator_code, research name) -> OSM way (None: no OSM line known, left unmatched)
IDS = {
 ('Encamp', 'TK', 'Cortals'): 261583958, ('Encamp', 'TK', 'Cortals II'): 271448756, ('Encamp', 'TK', 'Cortals III'): 751010281,
 ('Encamp', 'TSD6', 'Pla de les Pedres'): 48957257, ('Encamp', 'TSF4', 'Colibrí'): 52163739, ('Encamp', 'TSF4', 'Enradort'): 52163683,
 ('Canillo', 'Canillo', 'Canillo'): 6563683, ('Canillo', 'Tapís', 'Jardí Forn'): 261570612, ('Canillo', 'Tapís', 'Tubbing'): 261570609,
 ('Canillo', 'TK', 'Encampadana'): 143323575, ('Canillo', 'TK', 'Forn'): 261571997, ('Canillo', 'TSD4', 'Portella'): 52163704,
 ('Canillo', 'TSF4', 'Clots'): 52163736, ('Canillo', 'TSF4', 'Júnior Canillo'): 52163710, ('Canillo', 'TSF4', 'Seig'): 1228587486,
 ('El Tarter', 'Tapís', 'Escola Riba'): 261573057, ('El Tarter', 'Tapís', 'Jardí Riba'): 261573292, ('El Tarter', 'TC10', 'Tarter'): 52110420,
 ('El Tarter', 'TK', 'Font Roges'): 52171940, ('El Tarter', 'TK', 'Llosada'): 52163714, ('El Tarter', 'TK', 'Refugi'): 1450694403,
 ('El Tarter', 'TK', 'Riba'): 261573063, ('El Tarter', 'TSD4', 'Tarter'): 52110421, ('El Tarter', 'TSD6', 'Llosada'): 48928229,
 ('El Tarter', 'TSD6', 'Tosa Espiolets'): 48928228, ('El Tarter', 'TSF2', 'Riba'): 52171944, ('El Tarter', 'TSF4', 'Pi de Migdia'): 52171943,
 ('Soldeu', 'Soldeu', 'Soldeu'): 6561468, ('Soldeu', 'Tapís', 'Jardí Espiolets'): 261576607, ('Soldeu', 'TK', 'Bassots'): 48928236,
 ('Soldeu', 'TK', 'Escola'): 48957258, ('Soldeu', 'TK', 'Espiolets'): 52171935, ('Soldeu', 'TK', 'Gall de Bosc'): 758157003,
 ('Soldeu', 'TLC', 'Gall de Bosc'): 758578470, ('Soldeu', 'TLC', 'Solana'): 143323580, ('Soldeu', 'TSD6', 'Pla de les Pedres'): 48957256,
 ('Soldeu', 'TSD6', 'Solana'): 48928227, ('Soldeu', 'TSD6', 'Soldeu'): 48928232, ('Soldeu', 'TSF4', 'Assaladors'): 48928230,
 ('Soldeu', 'TSF4', 'Planell de la Font'): 627105209, ('Soldeu', 'TSF4', 'Solanelles'): 48928231,
 ('Peretol', 'TK', 'Bordes'): 758795067, ('Peretol', 'TK', 'Peretol'): 261577226,
 ('Grau Roig', 'Tapís', 'Jardí'): 261581917, ('Grau Roig', 'TK', 'Clot'): 52174959, ('Grau Roig', 'TK', 'Coma III'): 52174952,
 ('Grau Roig', 'TK', 'Llac del Cubil'): 143323576, ('Grau Roig', 'TK', 'Montmalús'): 52174958, ('Grau Roig', 'TK', 'Moretó'): 758152301,
 ('Grau Roig', 'TK', 'Pessons'): 143428585, ('Grau Roig', 'TK', 'Pessons II'): 261581918, ('Grau Roig', 'TK', 'Valira'): 758152303,
 ('Grau Roig', 'TSD4', 'Cubil'): 48957247, ('Grau Roig', 'TSD4', 'Les Antenes'): 52174956, ('Grau Roig', 'TSD6', 'Coma Blanca'): 48957248,
 ('Grau Roig', 'TSD6', 'Pic Blanc'): 48957249, ('Grau Roig', 'TSF4', 'Llac del Cubil'): 48957246, ('Grau Roig', 'TSF4', 'Xavi'): 52174960,
 ('Pas de la Casa', 'Tapís', 'Les Abelletes'): 261583308, ('Pas de la Casa', 'TC10', 'Els Pioners'): 748996375,
 ('Pas de la Casa', 'TK', 'Les Abelletes'): 758768522, ('Pas de la Casa', 'TK', 'Pic Negre'): 749555979, ('Pas de la Casa', 'TLC', 'Riberal I'): 758577832,
 ('Pas de la Casa', 'TSD4', 'Pas de la Casa'): 52174946, ('Pas de la Casa', 'TSD6', 'Font Negre'): 52174950, ('Pas de la Casa', 'TSF2', 'Coll dels Isards'): 52174965,
 ('Pas de la Casa', 'TSF4', 'Costa Rodona'): 52174963, ('Pas de la Casa', 'TSF4', 'Solana'): 52174944,
}
IDNOTE = {   # pairings that are more than an exact name + code match
 ('Soldeu', 'Soldeu', 'Soldeu'): 'OSM "TC8 Soldeu" (ref S9)', ('Canillo', 'Canillo', 'Canillo'): 'OSM "TC8 Canillo" (ref C5)',
 ('Canillo', 'TSF4', 'Clots'): 'OSM "TSF4 els Clots" (ref T12, an El Tarter ref): paired by name with the operator\'s Canillo list',
 ('Grau Roig', 'TK', 'Coma III'): 'OSM "TK Coma Blanca III" (ref GR12)', ('Grau Roig', 'TK', 'Llac del Cubil'): 'OSM "TK2 Llac del Cubil" (ref GR7, a t-bar)',
 ('Grau Roig', 'TSD6', 'Coma Blanca'): 'OSM "TSD Coma Blanca" (ref GR3)', ('Grau Roig', 'TK', 'Pessons'): 'OSM "TK Pessons I" (ref GR9)',
 ('Soldeu', 'Tapís', 'Jardí Espiolets'): 'OSM "Tapis Espiolets" (ref S14, magic carpet)',
 ('Pas de la Casa', 'TK', 'Les Abelletes'): 'OSM "TLC Les Abelletes" (ref PC5, rope tow); the operator list calls it TK: judgement',
 ('Pas de la Casa', 'TK', 'Pic Negre'): 'OSM "TK Pic Negre 1" (ref PC4); a second OSM way "TK Pic Negre" (749009669) is left out as a duplicate',
 ('Pas de la Casa', 'TLC', 'Riberal I'): 'OSM "TLC Riberal" (one way for Riberal I and II): Riberal II has no OSM line',
 ('Pas de la Casa', 'TSF4', 'Solana'): 'OSM "TSF4 La Solana" (ref PC8)',
 ('Encamp', 'TSD6', 'Pla de les Pedres'): 'OSM "TSD6 Pla de les Pedres Encamp" (ref E2)', ('Soldeu', 'TSD6', 'Pla de les Pedres'): 'OSM "TSD6 Pla de les Pedres Soldeu" (ref S1)',
}
FUN = [('Funicamp 1', 52172905, 1330, 2090, 3652, 'lower section, Encamp to the middle station (OSM "TC Funicamp 1", ref E1)'),
       ('Funicamp 2', 1521957145, 2090, 2502, 2476, 'upper section, middle station to Solanelles (OSM "TC Funicamp 2", ref E1)')]


def lifts(apply):
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text()); n = 0; rows = lo['lifts']
    for o in rows:
        if o.get('sub_area') == 'Encamp (Funicamp)': o['sub_area'] = 'Encamp'; n += 1
    if any(o['name'] == 'Funicamp' for o in rows):
        i = next(i for i, o in enumerate(rows) if o['name'] == 'Funicamp'); base = rows.pop(i)
        for k, (nm, way, zb, zt, ln, what) in enumerate(FUN):
            o = copy.deepcopy(base); o.update(name=nm, name_ascii=nm, base_m=zb, top_m=zt, length_m=ln, osm_id=way)
            o['osm_id_source'] = f'OpenStreetMap way/{way}, paired by the builder {CHECKED}: {what}. The operator lists one funitel (two sections joined at a middle station); the map draws it as two lifts.'
            o['notes'] = list(o.get('notes') or []) + ['Section of the Funicamp funitel (operator row "Funicamp"); altitudes from remontees-mecaniques.net (middle station 2,090 m), section lengths from skiresort.com.']
            o['ride_min'] = None
            rows.insert(i + k, o)
        n += 1
    for o in rows:
        k = (o['sub_area'], o['operator_code'], o['name'])
        if k in IDS and not o.get('osm_id'):
            o['osm_id'] = IDS[k]; n += 1
            o['osm_id_source'] = f'OpenStreetMap way/{IDS[k]}, paired by the builder {CHECKED}: ' + IDNOTE.get(k, 'OSM name is the operator code plus the name; same sector')
    # names that occur twice get the operator code (or the sector) after them; no brackets: the pipeline's norm() drops "(word)", which would merge them again
    base = lambda o: o.get('name_research', o['name'])
    cnt = {}
    for o in rows: cnt[base(o)] = cnt.get(base(o), 0) + 1
    for o in rows:
        if cnt[base(o)] > 1:
            b0 = base(o)
            if b0 == 'Pla de les Pedres': new = f"Pla de les Pedres {o['sub_area']}"
            elif b0 == 'Soldeu' and o['type'] == 'gondola': new = 'Soldeu gondola'
            else: new = f"{b0} {o['operator_code']}"
            if o['name'] != new: o['name_research'] = b0; o['name'] = o['name_ascii'] = new; n += 1
    print(f'lifts: {n} changes; {sum(1 for o in rows if o.get("osm_id"))} of {len(rows)} rows with an OSM way')
    if apply and n: f.write_text(json.dumps(lo, ensure_ascii=False, indent=2) + '\n')
    return {o.get('name_research', o['name']) + '|' + o['operator_code']: o['name'] for o in rows}


ACCESS = {  # research lift_access 'lift' text -> lift names on the map
 'Funicamp': 'Funicamp 1', 'TSD6 Pla de les Pedres (Encamp)': 'Pla de les Pedres Encamp', 'Canillo': 'Canillo', 'TC10 Tarter': 'Tarter TC10',
 'Soldeu': 'Soldeu gondola', 'TSD4 Les Antenes / TSD4 Cubil (Grau Roig)': 'Les Antenes / Cubil', 'TSD4 Pas de la Casa': 'Pas de la Casa'}


def transport(apply):
    f = HERE / 'research/transport.json'; t = json.loads(f.read_text()); n = 0
    for a in t['lift_access']:
        k = a.get('lift_research') or a['lift']
        if k in ACCESS and a['lift'] != ACCESS[k]:
            a['lift_research'] = k; a['lift'] = ACCESS[k]; n += 1
    print(f'transport: {n} changes')
    if apply and n: f.write_text(json.dumps(t, ensure_ascii=False, indent=2) + '\n')


# research name -> OSM element, matched by the builder on the 7 Dec 2026 Overpass answer (name match; a note where the OSM name differs)
HUT_OSM = {
 'Racó de Solanelles': ('node/621473079', 'OSM "Solanelles" (restaurant at the Funicamp arrival): paired by place, the name differs'),
 'Colibri': ('node/6305882186', 'OSM "Colibrí" (cafe)'), 'Llac de Cubil': ('node/6305621392', 'OSM "Llac de Cubil" (cafe)'),
 'Roc de les Bruixes': ('node/666793594', None), "L'Abarset": ('node/1568150111', None),
 'Wine & Meat Bar by Jean Leon': ('node/7117547032', None), "La Cabana d'Espiolets Self-Service": ('node/620937074', 'OSM "Restaurant La Cabana Espiolets"'),
 'Frankfurt Gourmet Soldeu (Xiri Frankfurt Espiolets)': ('node/7117547030', 'OSM "Frankfurt gourmet" (fast food)'),
 'Refugi del Llac de Pessons': ('node/1894423912', 'OSM "Restaurant Refugi del Llac de Pessons"'), 'Braseria Piolet': ('way/358085292', 'OSM "El Piolet" (restaurant)'),
 'Vodka Bar': ('way/385230803', None), 'Self-Service Cubil': ('node/621473071', 'OSM "Cubil" (restaurant at Grau Roig): paired by place, the name differs'),
}
HUT_LIFT = {   # research name -> (lift, end b/t, note): the research puts the place at a named lift station
 'La Cuina del Forn (Xiri El Forn and self-service)': ('Canillo', 't', 'at the Canillo gondola arrival (operator page)'),
 'Snowclub El Tarter': ('Tarter TC10', 't', 'a few metres from the gondola arrival (operator page)'),
 'Abelletes La Plage Blanche': ('Els Pioners', 't', 'top station of the Pioners cable car (operator page)'),
 'Borda 1957 / Snack Bar 1960': ('Pla de les Pedres Encamp', 'b', 'base of the Pla de les Pedres chairlift (operator page)'),
 'CBbC Costa Rodona (restaurant and Brugal terrace)': ('Costa Rodona', 'b', 'foot of the Pas de la Casa sector, Costa Rodona car park (operator page)'),
}
SPOT_OSM = {
 'Pub Villager Tapas & Wine': ('node/8964053323', None), 'Ibaya': ('node/8964032514', None), 'La Taverna de la Iaia': ('node/8967848025', None),
 'Bar Colorado (Aspen Bar)': ('node/4010669805', 'OSM "Aspen" (pub)'), 'The Harp (L\'Arpa d\'Or)': ('node/9955122339', 'OSM "The Harp" (pub)'),
 'Braseria Sol i Neu': ('way/761782609', 'OSM "Restaurant Sol i Neu Club Hermitage"'), 'Hotel Naudi bar': ('node/8967794801', 'OSM "Naudi" (restaurant), the hotel bar itself is not mapped'),
 "La Llar de l'Artesà": ('node/5508952122', 'OSM "la llar de l\'artesà - Borda Popaire"'), "Pizzeria L'Avet": ('node/9955144713', 'OSM "L\'avet" (fast food)'),
 'Glass Bar (Sport Hotel Hermitage)': ('node/8964053317', 'OSM "Glassbar 1.850"'), "L'Abarset": ('node/1568150111', None), 'The Boss': ('way/1288987664', None),
 'Snack Bar El Clos': ('node/1568150145', 'OSM "Snackbar El Clos"'), 'Sa Terrasseta': ('node/8552730423', 'OSM "Sa Terrasseta by Mountain Hostel Tarter"'),
 'Dagda Irish Pub': ('node/9311145717', None), 'Molí del Peano': ('way/330823782', 'OSM "El molí del peano"'), 'La Taula': ('node/9812543339', 'OSM "La Taula Dels Amies": the name differs, judgement'),
 'Borda Vella': ('node/11071059207', None), 'Borda del Tremat': ('node/895601494', None), "Paddy's Irish Bar": ('node/8963479971', None),
 'Underground Bar & Grill': ('node/8963556505', 'OSM "The Underground Bar"'), 'Milwaukee': ('node/10926320633', None), 'El Gargantua': ('node/690708568', None),
 'KSB Kamikaze Surf Bar': ('node/13169255260', 'OSM "KSB" (restaurant)'),
}
SPOT_ADD = [   # OSM-only places: name, village, kind, OSM element
 ("Mulligan's", 'Pas de la Casa', 'bar', 'node/690734654'), ('Kyu', 'Pas de la Casa', 'bar', 'node/690734626'), ('Lizarrán', 'Pas de la Casa', 'restaurant', 'node/690708585'),
 ('La Creperie Bretonne', 'Pas de la Casa', 'restaurant', 'node/13169255257'), ('Barcode', 'Soldeu', 'bar', 'node/4559225815'),
 ('Bruxelles Restaurant', 'Soldeu', 'restaurant', 'node/821006310'), ('Koy Hermitage', 'Soldeu', 'restaurant', 'node/8964032515'),
 ("Dylan's", 'El Tarter', 'restaurant', 'node/1568150101'), ("Orlando's Bar", 'Encamp', 'bar', 'node/4454982589'), ('Liguana', 'Canillo', 'bar', 'node/5981150133'),
]
VENUE_Q = ('[out:json][timeout:120];(nwr["name"]["amenity"~"^(bar|pub|restaurant|cafe|nightclub|fast_food|biergarten)$"](42.50,1.54,42.60,1.78);'
           'nwr["name"]["tourism"~"^(alpine_hut|wilderness_hut|chalet)$"](42.50,1.54,42.60,1.78);nwr["name"]["shop"="ski"](42.50,1.54,42.60,1.78);'
           'nwr["name"]["amenity"="ski_rental"](42.50,1.54,42.60,1.78););out center tags;')


def places(apply):
    sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
    import math
    from regionkit.fetch import overpass
    data, meta = overpass(VENUE_Q.replace('(42.50,1.54,42.60,1.78)', '(42.50,1.54,42.60,1.78)'), 'grandvalira-venues')   # cached answer of 7 Dec 2026
    by = {f"{e['type']}/{e['id']}": e for e in data['elements']}
    def pos(k):
        e = by[k]; c = e if e['type'] == 'node' else e['center']; return round(c['lat'], 6), round(c['lon'], 6), e['tags']
    src = lambda k: f'https://www.openstreetmap.org/{k}'
    stamp = f"OpenStreetMap {{k}} (Overpass, data as of {meta['osm_base'][:10]}, read {CHECKED})"
    reg = json.loads((HERE / 'region.json').read_text()); D = json.loads((HERE / 'data.json').read_text()); O = reg['origin']
    KX = 111320 * math.cos(O['lat'] * math.pi / 180); KY = 111190
    def station(n, end):
        l = next(l for l in D['lifts'] if l['n'] == n); i = 0 if end == 'b' else len(l['p']) - 2
        return round(O['lat'] - l['p'][i + 1] / KY, 6), round(O['lon'] + l['p'][i] / KX, 6)
    f = HERE / 'research/huts.json'; hu = json.loads(f.read_text()); m = 0
    for h in hu['huts']:
        if h.get('sub_area') == 'Encamp (Funicamp)': h['sub_area'] = 'Encamp'; m += 1
        if h.get('sub_area') == 'Soldeu / El Tarter': h['sub_area'] = 'Soldeu'; m += 1
        if h.get('lat') is not None: continue
        if h['name'] in HUT_OSM:
            k, note = HUT_OSM[h['name']]; la, lo, t = pos(k); h['lat'], h['lon'] = la, lo; m += 1
            h['coord_source'] = stamp.format(k=k); h['sources'] = list(h.get('sources') or []) + [src(k)]
            h['confirm'] = True; h['confirm_note'] = ((h.get('confirm_note') or '') + ' Position from OpenStreetMap' + (f': {note}.' if note else '.')).strip()
        elif h['name'] in HUT_LIFT:
            ln, e, note = HUT_LIFT[h['name']]; la, lo = station(ln, e); h['lat'], h['lon'] = la, lo; m += 1
            h['coord_source'] = f'drawn lift station: {ln} ({"top" if e == "t" else "bottom"}), OpenStreetMap geometry, read {CHECKED}; {note}'
            h['confirm'] = True; h['confirm_note'] = ((h.get('confirm_note') or '') + ' Position is the lift station named on the operator page, not the building.').strip()
    print(f'huts: {m} changes, {sum(1 for h in hu["huts"] if h.get("lat") is not None)} of {len(hu["huts"])} placed')
    if apply and m: f.write_text(json.dumps(hu, ensure_ascii=False, indent=2) + '\n')
    f = HERE / 'research/spots.json'; sp = json.loads(f.read_text()); n = 0
    for s in sp['spots']:
        if s['name'] in SPOT_OSM and s.get('lat') is None:
            k, note = SPOT_OSM[s['name']]; la, lo, t = pos(k); s['lat'], s['lon'] = la, lo; n += 1
            s['coord_source'] = stamp.format(k=k); s['sources'] = list(s.get('sources') or []) + [src(k)]
            if t.get('opening_hours') and not s.get('hours'): s['hours'] = t['opening_hours'] + ' (OpenStreetMap, not confirmed)'
            s['confirm'] = True; s['confirm_note'] = ((s.get('confirm_note') or '') + ' Position from OpenStreetMap' + (f': {note}.' if note else '.')).strip()
    have = {s['name'] for s in sp['spots']}
    for nm, v, kind, k in SPOT_ADD:
        if nm in have: continue
        la, lo, t = pos(k); n += 1
        sp['spots'].append(dict(name=nm, name_ascii=nm, village=v, part='', lat=la, lon=lo, kind=kind, hours=(t['opening_hours'] + ' (OpenStreetMap)') if t.get('opening_hours') else None,
                                phone=None, note='Listed in OpenStreetMap only.', source=src(k), sources=[src(k)], coord_source=stamp.format(k=k), confirm=True,
                                confirm_note='Only OpenStreetMap: name, kind and position are not confirmed by an operator or tourist-office page; no 2026/27 hours.'))
    print(f'spots: {n} changes, {sum(1 for s in sp["spots"] if s.get("lat") is not None)} of {len(sp["spots"])} placed')
    if apply and n: f.write_text(json.dumps(sp, ensure_ascii=False, indent=2) + '\n')


NAME_RUNS = [   # (official run, sub_area, OSM ways, why)
 ('Concòrdia', 'Encamp', [48979057], 'OSM "La Concordia"'),
 ('Forn I', 'Canillo', [261570614], 'OSM has two ways named "Forn" (this one and 758157007); which is Forn I and which Forn II is not stated: paired by way id order, judgement'),
 ('Forn II', 'Canillo', [758157007], 'second OSM "Forn" way, judgement (see Forn I)'),
 ('Pi de Migdia', 'El Tarter', [777540255, 1266823268, 1291516915, 52171946, 760570888], 'OSM "Pi di Migdia" (typo), five ways'),
 ('Miquel Baró', 'El Tarter', [48969499], 'OSM "Miquel"'),
 ('Tamarro', 'El Tarter', [52163705, 777540256], 'OSM "Tamarro (El Tarter)"'),
 ('Tamarro', 'Grau Roig', [143428586], 'OSM "Tamarro" (advanced) at Grau Roig: the operator lists two Tamarro runs, El Tarter (red) and Grau Roig (black); matched by sector, Verifier D1'),
 ('Obac de la Solana', 'Soldeu', [760899858], 'OSM "Obac Solana"'),
 ('Pla de les Pedres', 'Soldeu', [52163691], 'OSM "Pla de les Pedres - Andorre"'),
 ('Bordes 1', 'Peretol', [758795068], 'OSM "Bordes I"'), ('Bordes 2', 'Peretol', [758795069], 'OSM "Bordes II"'),
 ('Camí dels Pessons', 'Grau Roig', [759011156, 48957250, 759901947], 'OSM "Cami de Pessons" / "Camí de Pessons", three ways'),
 ('Jardí de neu', 'Grau Roig', [759097654, 759097655, 759551030, 759551031, 759551032, 759551033], 'OSM "Jardi Grau Roig" (the snow garden at Grau Roig), six short ways'),
 ('Escola', 'Pas de la Casa', [758768523, 758768528, 758768525, 758768531, 758799371], 'OSM "Pista Escola", five ways, Pas de la Casa'),
 ('Port', 'Pas de la Casa', [758397020, 779303231], 'OSM "Pista Port", two ways'),
 ('Estadi Francesc Viladomat', 'Pas de la Casa', [758397021], 'OSM "Estadi Francesc Vialdomat" (typo)'),
]
FRENCH_LON = 1.7455   # east of this the OSM pistes are on the French side (L'Hospitalet / Porté-Puymorens), not Grandvalira


def runs(apply):
    """research runs: HTML entities in names (the research text has &#039;) are decoded"""
    import html
    f = HERE / 'research/runs_official.json'; ro = json.loads(f.read_text()); n = 0
    for o in ro['runs']:
        for k in ('name', 'name_ascii', 'key'):
            if o.get(k) and '&' in o[k]: o[k] = html.unescape(o[k]); n += 1
    print(f'runs: {n} entity fixes')
    if apply and n: f.write_text(json.dumps(ro, ensure_ascii=False, indent=1) + '\n')


def patches(apply):
    sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
    import glob
    from regionkit.fetch import OSM
    d = json.loads(open(glob.glob(str(HERE.parent.parent / '.cache/osm/grandvalira-ski-*.json'))[0]).read()); d = d.get('data', d); o = OSM(d)
    f = HERE / 'patches.json'; pj = json.loads(f.read_text())
    pj['nameRuns'] = [dict(osm=w, run=r, sub_area=a, why=why) for r, a, w, why in NAME_RUNS]
    rm = []
    for w in sorted(o.ways.values(), key=lambda w: w['id']):
        t = w['tags']
        if t.get('piste:type') and max(c[1] for c in o.coords(w)) > FRENCH_LON and min(c[1] for c in o.coords(w)) > FRENCH_LON - 0.004:
            rm.append(dict(osm=w['id'], name_osm=t.get('name') or '', why='French side (L\'Hospitalet / Porté-Puymorens, east of the Andorra border at Pas de la Casa): not Grandvalira, not on the operator list'))
    pj['removeRuns'] = rm
    print(f'patches: {len(pj["nameRuns"])} nameRuns, {len(rm)} removeRuns (French side)')
    if apply: f.write_text(json.dumps(pj, ensure_ascii=False, indent=1) + '\n')


def main():
    apply = '--apply' in sys.argv
    lifts(apply)
    transport(apply)
    runs(apply)
    patches(apply)
    if (HERE / 'data.json').exists(): places(apply)


if __name__ == '__main__':
    main()
