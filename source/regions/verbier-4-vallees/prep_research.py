"""Area Builder edits to Verbier 4 Vallées' research files, so build_region.py can read them. Re-runnable (each edit checks whether it is
already done; the research value is kept beside the new one as <field>_research); every edit is listed in builder_edits.
confirm / confirm_note are never touched and no number is added.

    python3 source/regions/verbier-4-vallees/prep_research.py            # lifts, huts, runs, transport (after a first build for the OSM-based parts)

Edits (7 Dec 2026):
  lifts: sub_area names of the research become region.json areas (Verbier, La Tzoumaz, Bruson, Mont-Fort, Nendaz, Veysonnaz, Thyon); `note` carries the
    pass the operator's PDF gives for the lift (Verbier-La Tzoumaz pass, 4 Vallées pass, Bruson pass), shown on the lift card, never used for routing;
    osm_id by hand from the cached OSM reply (OSM_ID below; the OSM names carry no operator codes); rideDown for the two valley gondolas.
  huts: sub_area names mapped to the same areas; coordinates from OSM (POI query, cached) where one OSM place of the same name stands near the village.
  runs: the operator's live list has names and colours but no numbers: each row gets osm_ids by name + colour from the cached OSM reply (the
    live page has duplicate names, Lacs blue/red/black, Chaux blue/red) and the area of the pieces' nearest lift (the research lumps Nendaz, Siviez,
    Veysonnaz, Thyon and Mont-Fort under '4 Vallées').
  transport: lift_access rows re-pointed at drawn lifts that stand at a published stop.
"""
import json, pathlib, re, unicodedata, collections, glob, math, difflib, sys
HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parents[1]
RES = HERE / 'research'
sys.path.insert(0, str(SRC / 'pipeline'))


def load(n): return json.loads((RES / n).read_text())
def save(n, d): (RES / n).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')


AREA = {'Verbier–Les Ruinettes': 'Verbier', 'Verbier Station (beginner sector)': 'Verbier', 'Le Châble–Verbier (valley access)': 'Verbier',
        'Gentianes–Mont-Fort': 'Mont-Fort', 'Savoleyres–La Tzoumaz': 'La Tzoumaz', 'Bruson': 'Bruson', 'Siviez (Nendaz)': 'Nendaz',
        'Nendaz (Tracouet)': 'Nendaz', 'Siviez (Nendaz)–Veysonnaz': 'Nendaz', 'Veysonnaz': 'Veysonnaz', 'Thyon': 'Thyon',
        'Mont-Fort': 'Mont-Fort', 'Siviez': 'Nendaz', 'La Tzoumaz': 'La Tzoumaz', 'Verbier': 'Verbier', 'Nendaz': 'Nendaz'}
# OSM way per official lift (decided by hand from the cached Overpass reply: name, aerialway type and end positions against the research row).
# Multi-way lifts: build.py reads the follow-on ways from chain.json. Filled after the first build (see NOTES.md).
OSM_ID = json.loads((HERE / 'osm_ids.json').read_text()) if (HERE / 'osm_ids.json').exists() else {}
RIDE_DOWN = {
    'Le Châble–Verbier': 'Builder 7 Dec 2026: the valley gondola carries passengers both ways (live page: open 05:10-23:55, night service); it is the way back to the Le Châble train station',
    'Châble–Bruson': 'Builder 7 Dec 2026: the valley gondola is the way back to Le Châble station for the Bruson side (down-ride last times not published: confirm)'}


EXTRA = {   # operator PDF / Nendaz timetable remarks (research flags run_only_some_days_or_dates, new_or_removed_2026_27), shown after the pass line
    'Les Etablons': 'Runs in peak periods and weekends only.', 'Les Moulins': 'From 19 Dec 2026, with a lunch break.',
    'Alpage': 'Runs in peak season and at weekends.', 'Prarion–Plan du Fou': 'Weekends only before the daily period.',
    'Baby-Lift Siviez': 'Weekends only before the daily period.', 'Cheminée': 'Weekends only before the daily period.', 'Inalpe': 'Weekends only before the daily period.',
    'Esserts–Planards–Savoleyres': 'Opening date depends on construction (operator PDF footnote 5).',
    'Les Chottes (new)': 'New 6-seat bubble chair Nendaz-Veysonnaz, planned in service 19 Dec 2026 (replaces two drags and a 2-seat chair).'}


def pass_note(o):
    """the lift card's pass line (never used for routing): wording by the operator's pass the research gives for the lift"""
    p = o.get('pass_needed') or ''
    if not p: return None
    if p.startswith('Bruson pass'):
        return 'Pass: Bruson pass or 4 Vallées pass. Bruson has its own ticket (one seller says the Verbier-La Tzoumaz pass covers it: confirm).'
    if p.startswith('4 Vallées pass (Mont-Fort'):
        return 'Pass: 4 Vallées pass (the operator does not state coverage per sector: confirm).'
    if p.startswith('Verbier–La Tzoumaz pass or 4 Vallées pass'):
        return 'Pass: Verbier-La Tzoumaz pass or 4 Vallées pass' + (' (confirm).' if 'confirm' in p else '.')
    if p.startswith('4 Vallées pass'): return 'Pass: 4 Vallées pass.'
    return 'Pass: ' + p.rstrip('.') + ' (confirm).'


def lifts():
    L = load('lifts_official.json'); n = 0
    for o in L['lifts']:
        new = AREA.get(o['sub_area'], o['sub_area'])
        if o['sub_area'] != new:
            o.setdefault('sub_area_research', o['sub_area']); o['sub_area'] = new; n += 1
        pn = pass_note(o)
        if o['name'] in EXTRA: pn = (pn + ' ' if pn else '') + EXTRA[o['name']]
        if pn and o.get('note') != pn:
            o['note'] = pn; n += 1
        oid = OSM_ID.get(o['name'])
        if oid and o.get('osm_id') != oid:
            o['osm_id'] = oid; o['osm_id_note'] = 'prep_research.py OSM_ID (osm_ids.json): set by hand from the cached Overpass reply (name, type, position, length)'; n += 1
        if o['name'] in RIDE_DOWN and not o.get('rideDown'):
            o['rideDown'] = True; o['rideDown_source'] = RIDE_DOWN[o['name']]; n += 1
    if n: L.setdefault('builder_edits', []).append(f'sub_area / note (pass) / osm_id / rideDown: {n} changes')
    save('lifts_official.json', L); return n


def huts():
    H = load('huts.json'); n = 0
    for h in H['huts']:
        new = AREA.get(h.get('sub_area'), h.get('sub_area'))
        if h.get('sub_area') != new:
            h.setdefault('sub_area_research', h['sub_area']); h['sub_area'] = new; n += 1
    if n: H.setdefault('builder_edits', []).append(f'sub_area names mapped to the region.json areas: {n} huts')
    save('huts.json', H); return n


# ---- extra lifts: OSM aerialways with an operator tag or a ref that no research list carries (the research lists are the operator PDF for Verbier / La Tzoumaz /
# Bruson / Mont-Fort and Nendaz's own page plus skiresort for the rest); the runs Muraz and La Meina are on the operator's slope list and need their lift.
EXTRA_LIFTS = [
    dict(name='Muraz', sub_area='Thyon', osm_id=31153926, length_m=962, kind='t-bar, OSM ref 38'),
    dict(name='La Meina', sub_area='Nendaz', osm_id=29270429, length_m=1056, kind='platter, OSM ref 65'),
    dict(name='La Combyre', sub_area='Veysonnaz', osm_id=45452322, length_m=1895, kind='drag lift, OSM way (Veysonnaz to Thyon 2000)')]


def extra_lifts():
    L = load('lifts_official.json'); have = {o['name'] for o in L['lifts']}; n = 0
    for e in EXTRA_LIFTS:
        if e['name'] in have: continue
        L['lifts'].append(dict(num=None, name=e['name'], sub_area=e['sub_area'], region='Nendaz-Veysonnaz-Thyon (CH)', type='drag', type_letter='s', official_type=e['kind'],
                               base_m=None, top_m=None, altitude_source=None, length_m=e['length_m'],
                               length_source='measured from the OSM line (not an operator figure)', seats=None, ride_min=None, opens=None, closes=[], season=None, new_2026_27=False,
                               pass_needed='4 Vallées pass', note='Pass: 4 Vallées pass. Not on the operator\'s lift lists we could read: drawn from OpenStreetMap, hours not published.',
                               source=f"https://www.openstreetmap.org/way/{e['osm_id']}", sources=[f"https://www.openstreetmap.org/way/{e['osm_id']}"], notes=[],
                               osm_id=e['osm_id'], builder_added=True, confirm=True,
                               confirm_note='In OSM (way ' + str(e['osm_id']) + ') and the operator lists a run for it, but no lift list or timetable we could read has it: opening hours and pass coverage are unconfirmed'))
        n += 1
    if n: L.setdefault('builder_edits', []).append(f'{n} OSM-only lifts added (builder_added, confirm)')
    save('lifts_official.json', L); return n


# ---- runs ---------------------------------------------------------------------------------------------------------------------
def stem(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return ' '.join(re.sub(r"[^a-z0-9]+", ' ', s).split())


# official row (name) -> OSM piste names (the OSM spelling differs); (name, colour) keys split rows that share a name. Decided by hand from the cached
# OSM reply (names, difficulty, length, position) against the operator's live slope list; rows not listed use the name as it is.
ALIAS = {
    'Mont-Gelé-Chaux': ['Mt-Gelé - Chaux'], 'Mont-Gelé-Tortin (Grande Journée)': ['Grande Journée'], 'Esserts': ['Les Esserts'], 'Grand Creux': ['Grands Creux'],
    'Moulins': ['Les Moulins'], 'Piste des Profs': ['Les Profs'], 'Rouge': ['Le Rouge', 'Esserts-Le Rouge'], 'Route de Médran': ['Route des Ruinettes'],
    'Chaux': ['La Chaux'], 'Lacs': ['Lac'], 'Lacs II': ['Chassoure - Lacs'], 'Planards-Esserts': ['Les Esserts'],
    'Grand-Tsai': ['Grand Tsaï'], 'La Côt-Bruson': ['Itinéraire Bruson'], 'La Côt-Le Châble': ['Itinéraire Le Châble'], 'Moay': ['Moay'], 'Monneyeux': ['Moneyeu'],
    'Pasay': ['La Pasay', 'La Pasay FIS'], 'Ethérolla': ["L'Etherolla"], 'Gentianes': ['Gentianes', 'Gentianes - La Chaux'], 'Gentianes-Tortin': ['Gentianes - Tortin', 'Gentianes-Tortin'],
    'Greppon Blanc piste de téléskis, partie inférieure (III)': ['Greppon Blanc 1&2 inf.'], 'Greppon Blanc, piste des téléskis, partie supérieure (I et II)': ['Greppon Blanc 1&2 sup.'],
    'Greppon Blanc, piste du télésiège (III)': ['Greppon Blanc 3'], 'Jean-Pierre-rouge': ['Grande Jean-Pierre'], 'La Jean-Pierre': ['Petite Jean-Pierre'], 'JOC': ['La Joc'],
    "L'Alpage": ['Alpage'], 'La petite Combe': ['Petite Combe'], 'Plan du Fou - Les Fontaines': ['Plan du Fou - Fontaines'], 'Plan du Fou – Fontaines': ['Plan du Fou - Fontaines'],
    'FIS - inférieure': ['FIS'], 'FIS - intermédiaire': ['FIS'], 'FIS - supérieure': ['FIS'], 'Chassoure-Tortin': ['Chassoure - Tortin', 'Chassoure-Tortin', 'Châssoure - Tortin'],
    'Croix de coeur - Planards': ['Route de la Croix de Coeur', 'Route des Planards']}
OSM_COL = lambda t: ('ski route' if t.get('piste:difficulty') == 'freeride' or t.get('piste:grooming') == 'backcountry' else
                     {'novice': 'blue', 'easy': 'blue', 'intermediate': 'red', 'advanced': 'black', 'expert': 'black', 'extreme': 'black'}.get(t.get('piste:difficulty')))
SAME_NAME_ONE_COLOUR = {'Chaux', 'Lacs'}     # name shared by several rows: ways only by colour, never the whole name


def osm_ways():
    p = glob.glob(str(SRC / '.cache/osm/verbier-4-vallees-ski-*.json'))
    if not p: return None, None, None
    d = json.load(open(p[0]))['data']
    nodes = {e['id']: e for e in d['elements'] if e['type'] == 'node'}
    ways = {e['id']: e for e in d['elements'] if e['type'] == 'way'}
    return nodes, ways, d


def runs():
    nodes, ways, d = osm_ways()
    if not nodes: return 0
    R = load('runs_official.json'); L = load('lifts_official.json')
    # lift lines by area (paired lifts) for the nearest-lift area of each run, as pistes.build_runs does for unmatched runs
    lift_pts = [(o['sub_area'], [(nodes[i]['lat'], nodes[i]['lon']) for i in ways[o['osm_id']]['nodes'] if i in nodes]) for o in L['lifts'] if o.get('osm_id') in ways]
    byname = collections.defaultdict(list)
    for w in ways.values():
        t = w['tags']
        if t.get('piste:type') != 'downhill': continue
        nm = t.get('name') or t.get('piste:name')
        if nm: byname[stem(nm)].append(w)
    def area_of(ws):
        pts = [(nodes[i]['lat'], nodes[i]['lon']) for w in ws for i in w['nodes'] if i in nodes]
        if not pts: return None
        lat = sum(p[0] for p in pts) / len(pts); lon = sum(p[1] for p in pts) / len(pts)
        best = min(lift_pts, key=lambda a: min(math.hypot((lat - q[0]) * 111200, (lon - q[1]) * 77000) for q in a[1]))
        return best[0]
    dup = collections.Counter(r['name'] for r in R['runs']); n = 0; unmatched = []
    for r in R['runs']:
        names = ALIAS.get(r['name'], [r['name']]); ws = [w for nm in names for w in byname.get(stem(nm), [])]
        col = r.get('colour')
        if col in ('blue', 'red', 'black', 'ski route') and ws:
            by_col = [w for w in ws if OSM_COL(w['tags']) == col]
            if by_col or r['name'] in SAME_NAME_ONE_COLOUR or dup[r['name']] > 1: ws = by_col
        if r['name'] in ALIAS and ws:
            ids = sorted({w['id'] for w in ws})
            if r.get('osm_ids') != ids:
                r['osm_ids'] = ids; r['osm_ids_note'] = 'prep_research.py ALIAS: OSM ways of ' + ', '.join(names) + (f' with colour {col}' if col else '') + ' (by hand from the cached OSM reply)'; n += 1
        a = area_of(ws) if ws else None
        new = a or AREA.get(r['sub_area'], 'Nendaz' if r['sub_area'] == '4 Vallées' else r['sub_area'])
        if r['sub_area'] != new:
            r.setdefault('sub_area_research', r['sub_area']); r['sub_area'] = new; n += 1
        if not ws and r['name'] not in ALIAS: unmatched.append(r['name'])
    R['builder_edits'] = [f"runs: osm_ids for {sum(1 for r in R['runs'] if r.get('osm_ids'))} rows (ALIAS), sub_area = area of the nearest paired lift to the run's OSM ways (centroid) where the name finds any"]
    save('runs_official.json', R); return n


def main():
    print('lifts', lifts()); print('extra lifts', extra_lifts()); print('huts', huts()); print('runs', runs())


if __name__ == '__main__':
    main()
