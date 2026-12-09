"""Area Builder edits to Alpe d'Huez's research files, so build_region.py can read them. Re-runnable (each edit checks whether
it is already done; the research value is kept beside the new one as <field>_research); every edit is listed in builder_edits.
confirm / confirm_note are never touched and no number is added.

    python3 source/regions/alpe-dhuez/prep_research.py            # lifts, transport, POI coordinates, runs (after a first build)

Edits (7 Dec 2026):
  lifts: sub_area names of the research become region.json areas (the research has "Oz-Vaujany" as one sector and puts Villard-Reculas
    and Poutran lifts under Alpe d'Huez); osm_id by hand from the cached OSM reply (lift names differ: "Vallonet", "TC Alpette", "Pic Blanc 3";
    gondolas drawn in 2-3 ways are joined in build.py CHAIN); rideDown for the two-way valley gondola.
  transport: lift_access rows from the Residence shuttle stops that stand at a drawn lift bottom (research had one row for a lift that does not
    exist ("Alpe Express (top)"), stops split with ";" which places.links reads as alternatives and lines split with ";" where it needs ",").
  huts and spots: coordinates from OSM (POI query, cached) where one OSM place of the same name stands in the box; none guessed.
  runs: the operator's list is not readable (research/runs_official.json), so the rows are the 11 official rows plus one row per piste
    name of the official map label list (95 labels, research) that matches an OSM downhill name; colour from OSM piste:difficulty
    (confirm); sub-area from the pieces' nearest lift in the last build. Totals are compared with the operator's 34/31/30/16 in NOTES.md.
"""
import json, pathlib, re, unicodedata, collections, glob, math, difflib, sys
HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parents[1]
RES = HERE / 'research'
sys.path.insert(0, str(SRC / 'pipeline'))


def load(n): return json.loads((RES / n).read_text())
def save(n, d): (RES / n).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')


# ---- lifts -------------------------------------------------------------------------------------------------------------------
BY_NAME = {   # official lift name -> region.json area (position of the lift on the OSM map)
    "Villard-Reculas": ["Ascenseur Incliné Villard Reculas", "Le Villarais", "Cloudit", "Langaret", "Tortue", "Petit Prince 2", "Tapis Escargots"],
    "Oz-en-Oisans": ["Ascenseur de l'Eau d'Olle Express", "Eau d'Olle Express", "Poutran 1", "Poutran 2", "L'Alpette", "Olmet", "Tapis Olmet", "Clos du Pré"],
    "Vaujany": ["Vaujany-Alpette", "Alpette-Rousses", "Vaujany-Enversin", "Vaujany-Villette", "Villette-Montfrais", "Montfrais", "Montfrais 1", "Vallonnet",
                "Clos Giraud", "Tapis Montfrais", "Lama", "L'Alpette (drag)"],
    "Alpe d'Huez": ["Poutran (drag)"],
}
SUB = {"Pic Blanc (summit access)": "Pic Blanc", "Oz-Vaujany": "Vaujany"}
# OSM way per official lift (cached Overpass reply: name, type, position, length against the research row). First way of a chain; the rest in build.py CHAIN.
OSM_ID = {
    "Vaujany-Alpette": 184501659, "Alpette-Rousses": 23256886, "Pic Blanc": 23256294, "Marmottes 3": 23256324, "Télécentre": 23258072,
    "Pic Blanc 1": 184501664, "Pic Blanc 2": 23256268, "L'Alpette": 23256310, "Rif Nel": 184653571, "Poutran 1": 23256311, "Poutran 2": 924769372,
    "Huez Express": 1453146523, "Eau d'Olle Express": 799307375, "Alpe Express": 1454958566, "Vaujany-Enversin": 23424542, "Marmottes 2": 23256322,
    "Villette-Montfrais": 23424545, "Vaujany-Villette": 23424544, "Le Signal": 432466659, "Les Jeux": 224985996, "Les Sures": 1109991077,
    "Clos Giraud": 222119599, "Marmottes 1": 23256261, "Chalvet Express": 985030442, "Fontfroide": 23424332, "Romains": 23256253,
    "Le Villarais": 23256201, "Louvets": 23424100, "Auris Express": 23424329, "Alpauris": 23424099, "La Grande Sûre": 184501641,
    "Lombards": 184501652, "Lac Blanc": 23422432, "Herpie": 23257799, "Lièvre Blanc": 23256742, "Vallonnet": 23424547, "Montfrais": 23424546,
    "Maronne": 49152988, "Champ Clotury": 23257325, "Montfrais 1": 924769373, "Olmet": 23257285, "Langaret": 184653566, "Sagnes": 235607575,
    "Clos du Pré": 23427504, "L'Alpette (drag)": 23257159, "Tortue": 184653580, "Cloudit": 184653560, "Lama": 23422623, "Ecole 1": 184653603,
    "Ecole 2": 184653605, "Petit Prince 2": 23423057, "Poutran (drag)": 247870810, "Babars": 184501634, "Stade": 184653598, "Piégut": 379391656,
    "Forêt": 379391657,
}
RIDE_DOWN = {"Eau d'Olle Express": "Builder 7 Dec 2026: the valley gondola Allemont - Oz carries passengers both ways (alpes-isere.com, daily 08:30-18:00; pedestrians EUR 1.80 with a skipass); without it Oz has no way back to the valley"}


def lifts():
    L = load('lifts_official.json'); n = 0
    area_of = {x: a for a, xs in BY_NAME.items() for x in xs}
    for o in L['lifts']:
        new = area_of.get(o['name']) or SUB.get(o['sub_area']) or o['sub_area']
        if o['sub_area'] != new:
            o.setdefault('sub_area_research', o['sub_area']); o['sub_area'] = new; n += 1
        oid = OSM_ID.get(o['name'])
        if oid and o.get('osm_id') != oid:
            o['osm_id'] = oid; o['osm_id_note'] = 'prep_research.py OSM_ID: set by hand from the cached Overpass reply (name, type, position, length)'; n += 1
        if o['name'] in RIDE_DOWN and not o.get('rideDown'):
            o['rideDown'] = True; o['rideDown_source'] = RIDE_DOWN[o['name']]; n += 1
    if n: L.setdefault('builder_edits', []).append(f'sub_area / osm_id / rideDown: {n} changes')
    save('lifts_official.json', L); return n


# ---- transport ---------------------------------------------------------------------------------------------------------------
STOPS = [("Huez Express", "Huez Bas", 'the Huez Express bottom station, Huez village (OSM 45.0826 N 6.0563 E); the GTFS stop is 200 m away'),
         ("Alpe Express", "Paganon", 'the Alpe Express bottom station (45.0896 N 6.0662 E) is about 60 m from the Paganon stop'),
         ("Télécentre", "Place Jean Moulin", "the Télécentre line passes Place Jean Moulin (tourist office); its bottom station is 350 m south-west, so the bus link ends at the bottom"),
         ("Pic Blanc 1", "Rond-point des Grandes Rousses", 'the Pic Blanc 1 bottom station (45.0978 N 6.0701 E) is about 100 m from the roundabout stop'),
         ("Marmottes 1", "Les Bergers", 'the Marmottes 1 bottom station (45.0902 N 6.0774 E) is about 140 m from the Les Bergers stop')]


def transport():
    T = load('transport.json')
    rows = []
    for lift, stop, why in STOPS:
        lines = [l['id'] for l in T['lines'] if any(s['name'] == stop for s in l['stops'])]
        rows.append(dict(lift=lift, village="Alpe d'Huez" if lift != 'Huez Express' else 'Huez', stop=stop, lines=','.join(lines), confirm=True,
                         confirm_note=why + ': matched by position, walking distance not timed',
                         source='https://www.data.gouv.fr/datasets/61fd29da29ea95c7bc0e1211 (Résalp GTFS, ODbL) + OSM lift stations'))
    if T.get('lift_access') != rows:
        if 'lift_access_research' not in T: T['lift_access_research'] = T.get('lift_access')
        T['lift_access'] = rows
        T.setdefault('builder_edits', []).append('lift_access: five drawn lifts whose bottom station is at a published Résalp stop (per-stop first times in lines[].stops)')
        save('transport.json', T)
    return len(rows)


# ---- POI coordinates for huts and spots ---------------------------------------------------------------------------------------
ART = {'le', 'la', 'les', 'l', 'de', 'du', 'des', 'd', 'a', 'au', 'aux', 'et', 'chez'}
def stem(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(.*?\)', ' ', s); s = re.sub(r"[^a-z0-9 ]", ' ', s.replace("'", ' '))
    return ' '.join(x for x in s.split() if x not in ART)


VILLAGE_XY = {"Alpe d'Huez": (45.0925, 6.0695), 'Huez': (45.0813, 6.0595), 'Vaujany': (45.1572, 6.0788), 'Auris-en-Oisans': (45.0558, 6.0765),
              'Oz-en-Oisans': (45.1275, 6.0720), 'Villard-Reculas': (45.0935, 6.0325)}
ALIAS_NAMES = {   # research name -> the OSM name of the same place (same venue, spelling or word order differs); everything else needs an exact stem match
    'La Folie Douce La Fruitière': 'La folie douce', 'La Folie Douce La Petite Cuisine': 'La folie douce',
    'Chantebise 2100': 'Le Chantebise', 'Auberge de la Combe Haute': 'La Combe Haute', 'La Grange': 'La Grange Restaurant',
    'Plage des Neiges (La)': 'Plage des Neiges', 'Signal 2108 (Le Comptoir)': 'Signal 2108', "Smithy's Tavern": "Smithy's",
    'Underground Bar': 'Underground Pub', "Eight Bar x Les Caves de l'Alpe": 'Les Caves de l’Alpe', 'Free Ride': 'Pub free ride',
    'New Sphere Bar': 'Sphere Bar', 'Taverne des Bergers': 'La Taverne', 'Bar Bichette': 'Le Barbichette', "L'Igloo": 'igloo',
    "Sol & Monta": 'Sol&Monta'}
ALIAS = {stem(k): stem(v) for k, v in ALIAS_NAMES.items()}


def pois():
    p = glob.glob(str(SRC / '.cache/osm/alpe-dhuez-pois-*.json'))
    if not p: return []
    out = []
    for e in json.load(open(p[0]))['data']['elements']:
        t = e.get('tags', {}); c = e.get('center') or e
        if t.get('name') and 'lat' in c: out.append((stem(t['name']), t['name'], c['lat'], c['lon'], f"{e['type']}/{e['id']}"))
    return out


def place(rows, P, kind):
    n = 0; log = []
    for r in rows:
        if r.get('lat') is not None and not r.get('coords_source', '').startswith('OSM'): continue
        k = ALIAS.get(stem(r['name']), stem(r['name']))
        if not k: continue
        vxy = VILLAGE_XY.get(r.get('village'))
        c = [p for p in P if p[0] == k or (len(k) >= 5 and (difflib.SequenceMatcher(None, k, p[0]).ratio() >= .88 or (p[0].startswith(k) and len(k.split()) >= 2)))]
        if vxy: c = [p for p in c if math.hypot((p[2] - vxy[0]) * 111.2, (p[3] - vxy[1]) * 78.7) <= 2.5] or []
        if not c: log.append(f'{kind} {r["name"]}: no OSM place of that name'); continue
        if len({(round(p[2], 3), round(p[3], 3)) for p in c}) > 1: log.append(f'{kind} {r["name"]}: {len(c)} OSM places of that name, none taken'); continue
        p = c[0]; r['lat'], r['lon'] = round(p[2], 6), round(p[3], 6); r['coords_source'] = f'OSM {p[4]} "{p[1]}" (prep_research.py, POI query cached)'; n += 1
    return n, log


def places():
    P = pois()
    if not P: return 0, ['no POI cache yet']
    H = load('huts.json'); S = load('spots.json'); VIL = {'Alpe d\'Huez': "Alpe d'Huez"}
    for h in H['huts']:
        if h.get('sub_area') != "Alpe d'Huez" or True:
            h.setdefault('village', None)
    n1, l1 = place(H['huts'], P, 'hut'); n2, l2 = place(S['spots'], P, 'spot')
    H['builder_edits'] = [e for e in H.get('builder_edits', []) if not e.startswith('coordinates')] + [f'coordinates from OSM POI query for {n1} huts (unique name match)']
    S['builder_edits'] = [e for e in S.get('builder_edits', []) if not e.startswith('coordinates')] + [f'coordinates from OSM POI query for {n2} spots (unique name match within 2.5 km of the village)']
    H['coords_log'] = l1; S['coords_log'] = l2
    save('huts.json', H); save('spots.json', S); return n1 + n2, l1 + l2


# ---- runs --------------------------------------------------------------------------------------------------------------------
MAP_ALIAS = {'bd marmottes': 'boulevard marmottes', 'ch demoiselles': 'chemin demoiselles', 'champclotury': 'champ clotury', 'rif nel': 'rifnel', 'fare': 'fare',
             'chavanus': 'chavannus', 'chevreau': 'chevreaux', 'ecureuil': 'ecureuils', 'bergerie': 'bergeries', 'breche': 'breche',
             'canetons': 'canetons', 'rhodos': 'rhodos', 'alpette': 'alpette', 'clarines': 'clarines', 'olmet': 'olmet'}
COL = {'novice': 'green', 'easy': 'blue', 'intermediate': 'red', 'advanced': 'black', 'expert': 'black'}
AREAS = {"Alpe d'Huez", 'Pic Blanc', 'Oz-en-Oisans', 'Vaujany', 'Auris-en-Oisans', 'Villard-Reculas'}
OUTSIDE = [('Les 2 Alpes / Mont-de-Lans', (45.03, 6.09, 45.045, 6.18))]


def runs():
    R = load('runs_official.json')
    ski = glob.glob(str(SRC / '.cache/osm/alpe-dhuez-ski-*.json'))
    if not ski: return 0, 0
    d = json.load(open(ski[0]))['data']
    nodes = {e['id']: e for e in d['elements'] if e['type'] == 'node'}
    ways = [e for e in d['elements'] if e['type'] == 'way' and e.get('tags', {}).get('piste:type') == 'downhill']
    # name given by a route relation to unnamed ways is the pipeline's job; here only named ways
    bn = collections.defaultdict(list)
    for w in ways:
        t = w['tags']; nm = (t.get('name') or t.get('piste:name') or '').strip()
        if nm: bn[nm].append(w)
    def ln(w):
        c = [nodes[i] for i in w['nodes'] if i in nodes]
        return sum(math.hypot((a['lat'] - b['lat']) * 111200, (a['lon'] - b['lon']) * 78700) for a, b in zip(c, c[1:])) if len(c) > 1 else 0
    osm_stem = collections.defaultdict(set)
    for nm in bn: osm_stem[stem(nm)].add(nm)
    ds = {}
    if (HERE / 'data.json').exists():
        D = json.loads((HERE / 'data.json').read_text())
        for r in D['runs']:
            if r.get('n'): ds.setdefault(stem(r['n']), collections.Counter())[r['a']] += r['L']
    near = {}   # run name -> area of the nearest lift to the run's top, from the last build's data.json (as pistes.build_runs does)
    if (HERE / 'data.json').exists():
        for r in D['runs']:
            ps = [(r['p'][i], r['p'][i + 1]) for i in range(0, len(r['p']), 2)]
            def dist(L):
                q = [(L['p'][i], L['p'][i + 1]) for i in range(0, len(L['p']), 2)]
                return min(math.dist(ps[0], q[-1]) * .8, min(math.dist(ps[0], x) for x in q))
            near.setdefault(stem(r['n']), min(D['lifts'], key=dist)['a'])
    rows = [r for r in R['runs'] if not r.get('builder_added')]
    have = {stem(r['name']) for r in rows}
    for r in rows:   # official rows: OSM spelling
        s = stem(r['name']); cand = sorted(osm_stem.get(s) or osm_stem.get(MAP_ALIAS.get(s, s)) or [])
        if r['name'] == 'Le Tunnel': cand = ['Tunnel']
        if r['sub_area'] not in AREAS:   # the researcher's sector names ("Oz Vaujany", "Marmottes", "Auris"): the area of the run's pieces in the last build
            new = near.get(stem(r['name'])) or {'Auris': 'Auris-en-Oisans', 'Marmottes': "Alpe d'Huez"}.get(r['sub_area'])
            if new and new != r['sub_area']: r.setdefault('sub_area_research', r['sub_area']); r['sub_area'] = new
        if cand and r.get('osm_names') != cand: r.setdefault('osm_names_research', r.get('osm_names')); r['osm_names'] = cand
    added = []
    for lab in R['map_label_inventory']['names']:
        s = stem(lab); s = MAP_ALIAS.get(s, s)
        if s in have or stem(lab) in have or (lab == 'Tunnel') or (lab == 'Fare' and 'fare' in have): continue
        names = sorted(osm_stem.get(s) or [])
        if not names:
            near = [k for k in osm_stem if len(s) >= 5 and difflib.SequenceMatcher(None, s, k).ratio() >= .88]
            names = sorted(n for k in near for n in osm_stem[k])
        if not names: added.append((lab, None, None)); continue
        ws = [w for n in names for w in bn[n]]
        by = collections.Counter()
        for w in ws:
            t = w['tags']
            if t.get('piste:difficulty') in COL and t.get('piste:grooming') != 'backcountry': by[COL[t['piste:difficulty']]] += ln(w)
        if not by:
            for w in ws:
                if w['tags'].get('piste:difficulty') in COL: by[COL[w['tags']['piste:difficulty']]] += ln(w)
        col = by.most_common(1)[0][0] if by else None
        sa = sum((ds.get(stem(n), collections.Counter()) for n in names), collections.Counter()).most_common(1)
        have.add(s)
        added.append((lab, dict(key=f"auto:{s.replace(' ', '-')}", sub_area=sa[0][0] if sa else "Alpe d'Huez", no=None, name=lab, colour=col, kind=None, length_m=None,
                                drop_m=None, status='current', osm_names=names, in_osm=True, builder_added=True,
                                source='map label: https://skipass.alpedhuez.com/wp-content/uploads/2026/11/plan-des-pistes-2026-27.pdf (research/runs_official.json map_label_inventory); colour: OSM piste:difficulty',
                                confirm=True, confirm_note='the operator publishes no per-run list: name from the official map labels, colour from OSM (novice green, easy blue, intermediate red, advanced and expert black); no length'), names))
    for v in R['validation_runs']:
        o = next((r for r in rows if r['name'] == v['name']), None)
        if o and v['sub_area'] != o['sub_area']: v.setdefault('sub_area_research', v['sub_area']); v['sub_area'] = o['sub_area']
    R['runs'] = rows + [a[1] for a in added if a[1]]
    R['builder_edits'] = [f"runs: {len([a for a in added if a[1]])} rows added from the official map label list (OSM name match); {len([a for a in added if not a[1]])} labels with no OSM downhill name: {', '.join(a[0] for a in added if not a[1])}"]
    # official-total comparison
    tot = collections.Counter(r['colour'] for r in R['runs'] if r.get('colour'))
    R['builder_totals'] = {'rows_by_colour': dict(tot), 'operator': {'green': 34, 'blue': 31, 'red': 30, 'black': 16}, 'rows': len(R['runs']), 'operator_runs': 111}
    save('runs_official.json', R)
    return len(R['runs']), dict(tot)


def main():
    print('lifts', lifts()); print('transport', transport()); n, log = places(); print('places', n); [print('  ', x) for x in log]
    print('runs', runs())


if __name__ == '__main__':
    main()
