"""Area Builder edits to Bansko's research files, so build_region.py can read them. Re-runnable (each edit checks whether it is already done; research
values are kept beside the new ones as <field>_research); every edit is listed in builder_edits. `confirm` / `confirm_note` of the research are never
removed and no number is invented.

    python3 source/regions/bansko/prep_research.py              # lifts, runs, POI coordinates for huts and spots (the POI cache must exist)

Edits (8 Dec 2026):
  lifts: OSM way ids by hand from the cached Overpass reply (OSM names are Bulgarian: the pipeline's name match would find none); the gondola is two OSM ways
    (Bansko-Chalin Valog, Chalin Valog-Banderishka Poliana) and becomes two rows so a skier can ride or leave at the mid-station; five OSM-only beginner lifts added (confirm);
    hours by date range from 1 Dec (operator price page season start) instead of 19 Dec (launch event); Tsarna Mogila (listed closed by the operator) closed all season (confirm).
  runs: validation_runs get sub_area (the research row lacks it); OSM-way patches for the ski roads and misnamed ways are in patches.json (see NOTES.md).
  huts and spots: coordinates from OSM (POI query, cached), matched by transliterated name; none guessed."""
import json, pathlib, re, unicodedata, glob, math, difflib, sys, copy
HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parents[1]
RES = HERE / 'research'
CHECKED = '2026-12-08'
sys.path.insert(0, str(SRC / 'pipeline'))


def load(n): return json.loads((RES / n).read_text())
def save(n, d): (RES / n).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')


OSM_ID = {   # research name -> OSM way (cached Overpass reply of 8 Dec 2026: name, type, position, length against the research row)
    'Kolarski': 28006103, 'Mosta': 28006100, 'Banderitsa 1': 28006098, 'Banderitsa 2': 28006101, 'Shiligarnika': 28006099, 'Chalin Valog': 28007934,
    'Plato': 207990828, 'Todorka': 28006097, 'Tsarna Mogila': 28026726, 'Stara kotva': 255964819, 'Detska kotva': 255964821, 'Vlek Chalin': 255964823, 'Panitsa B': 942992805,
}
OSM_NOTE = {
    'Banderitsa 2': 'OSM "Междинна – Тодорка" (name:en "Banderitza 2"): the Bunderitsa 2 chair from the intermediate station up towards Todorka',
    'Shiligarnika': 'OSM "Шилигарник - Тодорка"? no: OSM 28006099 is "Шилигарник - Плато"; see NOTES.md', 'Todorka': 'OSM "Шилигарник - Тодорка" (2,200 m against 2,415 m officially)',
    'Mosta': 'OSM "Железен мост - Плато" (name:en "Mosta")', 'Kolarski': 'OSM "Бъндеришка поляна - Коларски път" (name:en "Kolarski")',
    'Banderitsa 1': 'OSM "Бъндерица 1"', 'Chalin Valog': 'OSM "Chalin Valog" chair, 1,045 m against 1,099 m officially', 'Vlek Chalin': 'OSM "Vlek Chalin" drag',
    'Panitsa B': 'OSM "Panica B" platter', 'Tsarna Mogila': 'OSM "Църна Могила" chair',
}
OSM_NOTE['Shiligarnika'] = 'OSM "Шилигарник - Плато" (name:en "Shiligarnik"): bottom at Banderishka Poliana side, top at Plato; the operator names it Shiligarnika'
GONDOLA = [   # (new name, OSM way, bottom m, top m, section length m, what)
    ('Gondola Bansko - Chalin Valog', 482075639, 994, 1467, 3315, 'lower section, Bansko town to the Chalin Valog mid-station (OSM "Банско - Бъндеришка поляна", name:en "Bansko-Chalin Valog")'),
    ('Gondola Chalin Valog - Banderishka Poliana', 1518974603, 1467, 1594, 2918, 'upper section, Chalin Valog mid-station to Banderishka Poliana (OSM, name:en "Chalin Valog-Bunderishka Polyana")'),
]
ADD = [   # OSM-only beginner lifts (name from OSM, hours not published)
    ('Baby Drag (Bansko gondola base)', 472694165, 'drag', 'rope tow beside the gondola base station in town (OSM "Baby Drag")'),
    ('Panitsa A', 942992807, 'drag', 'rope tow in the Panitsa children\'s area (OSM "Panica A")'),
    ('Panitsa C', 942992808, 'drag', 'rope tow in the Panitsa children\'s area (OSM "Panica C")'),
    ('Panitsa D', 942992806, 'drag', 'rope tow in the Panitsa children\'s area (OSM "Panica D")'),
]
OPEN, CLOSE = '2026-12-01', '2027-04-11'
HRS_NOTE = ('operator lifts page and home page (read 7 Dec 2026; undated, no 2026/27 timetable): daily hours from the season start on the price page, 1 Dec. The official launch is 19 Dec and the lifts open in stages: '
            'only lifts the operator shows open run. Lifts run only as snow and wind allow.')
CLOSED_ALL = ('Listed closed by the operator on 7 Dec 2026 (lift list and run 14) and absent from the 2016 catalogue count of working lifts; no opening date published. '
              'Treated as closed for the whole season; the owner may ask the operator.')


ALT_FIX = {   # name -> (new base_m, why): the third-party base altitude contradicts the operator's rise (Verifier, 8 Dec 2026)
    'Kolarski': (1598, 'Base altitude 1,598 m = top 1,914 m (remontees-mecaniques.net) minus the operator rise of 316 m; the database gives 1,538 m, which gives a 376 m rise and contradicts the operator. The terrain at the OSM station is 1,599 m.'),
    'Mosta': (1626, 'Base altitude 1,626 m = top 2,207 m (remontees-mecaniques.net) minus the operator rise of 581 m; the database gives 1,657 m (550 m rise). The terrain at the OSM station is 1,633 m.'),
}
PANITSA_B = ('Length 412 m is the operator table\'s unnamed drag row (412 m, rise 52 m); the operator names "Panica B" as a 100 m baby drag. Which row is this lift is the builder\'s guess (length and rise fit the OSM platter, 389 m, 50 m): length unconfirmed.')


def lifts():
    L = load('lifts_official.json'); n = 0; rows = L['lifts']
    if any(o['name'].startswith('Bansko Gondola') for o in rows):
        i = next(i for i, o in enumerate(rows) if o['name'].startswith('Bansko Gondola')); base = rows.pop(i)
        for k, (nm, way, zb, zt, ln, what) in enumerate(GONDOLA):
            o = copy.deepcopy(base); o.update(name=nm, name_ascii=nm, base_m=zb, top_m=zt, length_m=ln, osm_id=way, name_research=base['name'])
            o['osm_id_source'] = f'OpenStreetMap way/{way}, paired by the builder {CHECKED}: {what}. The operator lists one gondola (two sections, mid-station Chalin Valog); the map draws it as two lifts so a skier can ride or leave at the mid-station.'
            o['notes'] = list(o.get('notes') or []) + ['Section of the Bansko gondola (operator row: 6,233 m, 18 min); section lengths from the research sections list (remontees-mecaniques.net); the mid-station name is OSM and the research (operator page does not name it): confirm.']
            o['ride_min'] = None; o['ride_source'] = None
            rows.insert(i + k, o)
        n += 1
    nd = L.setdefault('lifts_not_drawn', [])
    for o in [o for o in rows if o['name'] == 'Banderishka Poliana carpet']:
        rows.remove(o); n += 1
        nd.append(dict(name=o['name'], why='OSM magic carpet (way 255966686): the pipeline does not draw carpets; the operator itemises none of its carpets', row=o))
    have = {o['name'] for o in rows}
    for nm, way, typ, why in ADD:
        if nm in have: continue
        rows.append(dict(num=None, name=nm, name_ascii=nm, name_bg=None, sub_area='Bansko', region='Bansko', type=typ, type_letter='s', base_m=None, top_m=None, altitude_source=None,
                         length_m=None, seats=None, ride_min=None, opens=None, closes=[], season={'from': OPEN, 'to': CLOSE, 'expected': True}, new_2026_27=False,
                         source=f'OSM aerialway way {way} (name and type from OpenStreetMap, {CHECKED})', sources=[f'https://www.openstreetmap.org/way/{way}'], notes=[why],
                         confirm=True, confirm_note='beginner lift named from OpenStreetMap: the operator itemises none of its carpets and baby drags; hours not published (area default shown); altitudes from the terrain', osm_id=way, builder_added=True))
        n += 1
    for o in rows:
        if o['name'] in OSM_ID and o.get('osm_id') != OSM_ID[o['name']]:
            o['osm_id'] = OSM_ID[o['name']]; o['osm_id_source'] = f'OpenStreetMap way/{OSM_ID[o["name"]]}, paired by the builder {CHECKED}: ' + OSM_NOTE.get(o['name'], 'name and place'); n += 1
        if o.get('type_letter') not in ('g', 'c', 's', 't'):
            o.setdefault('type_letter_research', o.get('type_letter')); o['type_letter'] = {'chair': 'c', 'drag': 's', 'gondola': 'g'}[o['type']]; n += 1
        if isinstance(o.get('season'), dict) and o['season'].get('from') == '2026-12-19':
            o['season'] = dict(o['season'], **{'from': OPEN, 'note': 'season start 1 Dec and end 11 Apr from the operator price page; the official launch is 19 Dec and lifts open in stages (operator news); the operator may change the dates'}); n += 1
        for c in o.get('closes') or []:
            if c.get('from') == '2026-12-19':
                c['from'] = OPEN; c['note'] = HRS_NOTE; c['source'] = 'https://banskoski.com/en/page/lifts-and-ski-slopes'; c['checked'] = '2026-12-07'; n += 1
        if o['name'] in ALT_FIX and o.get('base_m') != ALT_FIX[o['name']][0]:
            o['base_m_research'] = o['base_m']; o['base_m'] = ALT_FIX[o['name']][0]
            o['altitude_derived'] = ALT_FIX[o['name']][1]; o['confirm'] = True
            o['confirm_note'] = (o.get('confirm_note') or '') + ' ' + ALT_FIX[o['name']][1] + ' Base altitude derived: confirm.'; n += 1
        if o['name'] == 'Panitsa B' and not o.get('length_guess'):
            o['length_guess'] = PANITSA_B; o['confirm'] = True; o['confirm_note'] = (o.get('confirm_note') or '') + ' ' + PANITSA_B; n += 1
        if o['name'] == 'Tsarna Mogila' and not o.get('closed'):
            o['closed'] = [{'from': OPEN, 'to': CLOSE, 'why': CLOSED_ALL, 'source': 'https://banskoski.com/en/page/lifts-and-ski-slopes'}]; n += 1
    if n: L.setdefault('builder_edits', []).append(f'{CHECKED}: osm_id / gondola split / hours from 1 Dec / Tsarna Mogila closed / beginner lifts added: {n} changes')
    save('lifts_official.json', L); return len(rows)


def runs():
    R = load('runs_official.json'); n = 0
    for v in R.get('validation_runs', []):
        if not v.get('sub_area'): v['sub_area'] = 'Bansko'; n += 1
    for r in R['runs']:
        if r.get('no') in ('17', '18') and r.get('colour') != 'blue':
            r['colour_research'] = r['colour']; r['colour'] = 'blue'; r['kind_research'] = r.get('kind'); r['kind'] = 'B'
            r['colour_note'] = ('Orange on the official map (ski road). Drawn as a blue (easy) run: the groomed way home, not an unprepared route; the OSM piste:difficulty of its pieces is novice/easy '
                                '(owner decision 7 Dec 2026: use OSM, else blue).'); n += 1
    if n: R.setdefault('builder_edits', []).append(f'{CHECKED}: validation_runs sub_area = Bansko; ski roads 17/18 drawn blue ({n})')
    save('runs_official.json', R); return len(R['runs'])


# ---- huts and spots ----------------------------------------------------------------------------------------------------------
HUT_OSM = {   # research name -> (OSM element, note)
    'Bachvite (The Barrels) / Restaurant Buchvite': ('node/5018176094', 'OSM "The Barrels" (restaurant at Banderishka Poliana)'),
    'Kolibata': ('way/944734061', 'OSM "Колибата" (restaurant beside the Chalin Valog run); the research names it only from a photo caption'),
}
OFFSET_M = {'VIP Room Club': (-18, 10), 'Shtekite (fast food, The Poles)': (18, 10), 'Cafe Chajnika': (0, -20)}   # (east, north) metres: three places share one station, so their pins are fanned out 18-20 m (not their real positions: OSM has none)
HUT_LIFT = {   # research name -> (drawn lift, end b/t, note): the research puts the place at a named lift area; the position is that station, marked confirm
    'VIP Room Club': ('Banderitsa 1', 'b', 'Banderishka Poliana, lift area of the Bunderitsa lifts (operator page)'),
    'Shtekite (fast food, The Poles)': ('Banderitsa 1', 'b', 'Banderishka Poliana (operator page)'),
    'Cafe Chajnika': ('Banderitsa 1', 'b', 'Banderishka Poliana (operator page)'),
    'Bla-Bla Restaurant': ('Shiligarnika', 'b', 'Shiligarnika, junction of several runs (operator page): the Shiligarnika chair bottom'),
}
SPOT_OSM = {   # research name -> (OSM element, note)
    'Euphoria Bar & Grill': ('node/4665039911', None), 'The Lions Pub': ('node/7208755485', None), 'Amigo Pub': ('node/9995130017', 'OSM "Amigo pub"'),
    'Pirin 75 Bar': ('node/5248764961', 'OSM "Пирин 75"'), 'Mehana Momini Dvori': ('node/4675315399', 'OSM "Механа Момини Двори"'),
    'Kasapinova Mehana': ('way/1141067649', 'OSM "Касапинова"'), 'Baryakova Tavern': ('node/5045285421', 'OSM "Барякова механа" (a second OSM way of that name is 60 m away)'),
    'Obetsanova Mehana': ('node/4287482889', 'OSM "Обецанова Къща"'), 'Tavern Lovna Sreshta': ('way/1141075783', 'OSM "Ловна среща"'),
    'Tavern Dedo Yonkata': ('node/3100698616', 'OSM "Дедо Йонката"'), 'Tavern Matsurev Han': ('node/14031682001', 'OSM "Matsurev Han"'),
    'Tavern Valevitsata': ('node/3100703974', 'OSM "Валевицата"'), 'Tavern Bunare': ('node/14404201735', 'OSM "Механа Бунаре"'),
    'Tavern Voivodata': ('node/9995135317', 'OSM "The Voivodes": the name differs (judgement)'), 'Red Hot Bansko': ('node/4672061984', 'OSM "Red Hot"'),
    'Skabrin RestoBar': ('node/14153770130', 'OSM "Skabrin"'), 'The Station Bansko': ('node/7208716686', 'OSM "The station"'),
    'At Home Restaurant': ('way/1368843640', 'OSM "At Home"'), 'Bistro 7': ('node/14404201742', None),
}


def places():
    import glob
    p = glob.glob(str(SRC / '.cache/osm/bansko-pois-*.json'))
    if not p: return 0, 0
    raw = json.load(open(p[0])); data = raw.get('data', raw); meta = raw.get('meta', {})
    by = {f"{e['type']}/{e['id']}": e for e in data['elements']}
    def pos(k):
        e = by[k]; c = e if e['type'] == 'node' else e['center']; return round(c['lat'], 6), round(c['lon'], 6)
    stamp = f'OpenStreetMap {{k}} (Overpass POI query, read {CHECKED})'
    D = json.loads((HERE / 'data.json').read_text()); R0 = json.loads((HERE / 'region.json').read_text())['origin']
    KX = 111320 * math.cos(math.radians(R0['lat'])); KY = 111190
    def station(name, end):
        l = next(l for l in D['lifts'] if l['n'] == name); i = 0 if end == 'b' else len(l['p']) - 2
        return round(R0['lat'] - l['p'][i + 1] / KY, 6), round(R0['lon'] + l['p'][i] / KX, 6)
    H = load('huts.json'); m = 0
    for h in H['huts']:
        if h.get('lat') is not None and not str(h.get('coord_source') or '').startswith('drawn lift station'): continue
        if h['name'] in HUT_OSM:
            k, note = HUT_OSM[h['name']]; h['lat'], h['lon'] = pos(k); h['coord_source'] = stamp.format(k=k); h['sources'] = list(h.get('sources') or []) + [f'https://www.openstreetmap.org/{k}']
            h['confirm'] = True; h['confirm_note'] = ((h.get('confirm_note') or '') + ' Position from OpenStreetMap: ' + note + '.').strip(); m += 1
        elif h['name'] in HUT_LIFT:
            ln, e, note = HUT_LIFT[h['name']]; h['lat'], h['lon'] = station(ln, e)
            dx, dy = OFFSET_M.get(h['name'], (0, 0))
            if dx or dy: h['lat'] = round(h['lat'] + dy / KY, 6); h['lon'] = round(h['lon'] + dx / KX, 6); note += f'; pin moved {abs(dx) or abs(dy)} m so three places at one station do not overlap'
            h['coord_source'] = f'drawn lift station: {ln} ({"top" if e == "t" else "bottom"}), OpenStreetMap geometry, read {CHECKED}; {note}'
            if 'Position is the lift station' not in (h.get('confirm_note') or ''):
                h['confirm_note'] = ((h.get('confirm_note') or '') + ' Position is the lift station of the area named on the operator page, not the building.').strip()
            h['confirm'] = True; m += 1
    H['builder_edits'] = [f'{CHECKED}: coordinates for {sum(1 for h in H["huts"] if h.get("lat") is not None)} of {len(H["huts"])} huts (OSM POI by name; four at the lift station of their named area); the rest have no OSM place and no position in the research']
    save('huts.json', H)
    S = load('spots.json'); n = 0
    for s in S['spots']:
        if s['name'] in SPOT_OSM and s.get('lat') is None:
            k, note = SPOT_OSM[s['name']]; s['lat'], s['lon'] = pos(k); s['coord_source'] = stamp.format(k=k); s['sources'] = list(s.get('sources') or []) + [f'https://www.openstreetmap.org/{k}']
            s['confirm'] = True; s['confirm_note'] = ((s.get('confirm_note') or '') + ' Position from OpenStreetMap' + (f': {note}.' if note else '.')).strip(); n += 1
    S['builder_edits'] = [f'{CHECKED}: coordinates for {sum(1 for s in S["spots"] if s.get("lat") is not None)} of {len(S["spots"])} spots (OSM POI, name match by hand)']
    save('spots.json', S)
    return sum(1 for h in H['huts'] if h.get('lat') is not None), sum(1 for s in S['spots'] if s.get('lat') is not None)


SKIROAD1 = [945029794, 945029795, 605934726, 605934727, 945029796, 72664157, 718384554, 718384553, 28022475, 718384558, 718384559, 718384550,
            1590029476, 28022050, 28022048, 28015241, 1149307771, 472694162]


def patches():
    f = HERE / 'patches.json'; pj = json.loads(f.read_text())
    pj['nameRuns'] = [
        dict(osm=SKIROAD1, run='Ski road No. 1', sub_area='Bansko', no='17', why='the ski road from the Shiligarnika area down past the hub and Chalin Valog to the gondola base: OSM relation 12734496 (route ref 1, member ways) and the OSM "Банско" ways ref 1 / 1а beside it; OSM ref 1 would otherwise match Kolarski (run 1)'),
        dict(osm=[28007931], run='Ski road No. 2', sub_area='Bansko', no='18', why='OSM "Ски път" ref 2 (novice, 2.3 km, Mosta bottom to the Chalin Valog mid-station); OSM ref 2 would otherwise match Banderitsa (run 2)'),
        dict(osm=[28013487], run="Tomba's sleeve", sub_area='Bansko', no='9a', why='OSM "Алберто Томба" ref 9а: the 9a is typed with a Cyrillic a, so the ref does not match the official 9a'),
    ]
    pj['nameRuns'].append(dict(osm=[1357208430], run='Kolarski', sub_area='Bansko', no='1', why='unnamed OSM piece from the Kolarski chair top down to where OSM ref 1 (Kolarski) continues at 41.7723 N 23.4397 E'))
    pj['removeRuns'] = [dict(osm=i, name_osm='', why='unnamed 22 m stub at the Kolarski chair top: not a run') for i in (28016351, 1357208429)]
    f.write_text(json.dumps(pj, ensure_ascii=False, indent=1) + '\n'); print('patches: nameRuns', len(pj['nameRuns']), 'removeRuns', len(pj['removeRuns']))


def main():
    patches()
    print('lifts', lifts()); print('runs', runs())
    if (HERE / 'data.json').exists(): print('places (huts, spots placed)', places())


if __name__ == '__main__':
    main()
