"""Area Builder edits to Chamonix's research files, so build_region.py can read them. Re-runnable (each edit checks whether it is already done;
the research value is kept beside the new one as <field>_research); every edit is listed in builder_edits. `confirm` / `confirm_note` of the
research are never removed and no number is invented.

    python3 source/regions/chamonix/prep_research.py            # lifts, transport, POI coordinates for huts and spots, runs (after a first build)

Edits (7 Dec 2026):
  lifts: sub_area slugs of the research become region.json areas (Brevent, Flegere, Grands Montets, Balme, Les Houches, Aiguille du Midi, Montenvers);
    type_letter from `type` (the research used d for drags, which the pipeline has no speed for); osm_id by hand from the cached OSM answer
    (names carry operator codes: TC, TPH, TSD, TS, TK); rows left out (Saint-Gervais side, summer-only, outside the map) moved to lifts_not_drawn;
    nine valley beginner lifts named in OSM added (confirm); closed {from, to} for lifts the operator's live page says open later; rideDown for the excursion lifts.
  transport: the research's per-stop `first` times mix trips (a bus line's stop times are the first bus at each stop, not one trip), so the three
    SKI DIRECT lines and the Mont-Blanc Express are rebuilt as single-trip lines from monotone runs of the research table; lift_access rows from the stops
    that stand at a drawn lift bottom.
  huts and spots: area names; coordinates from OSM (POI query, cached) where one OSM place of the same name stands in the village; none guessed.
  runs: research rows keep the map labels; sub-area = the area of the nearest lift to the run in the last build (as Alpe d'Huez)."""
import json, pathlib, re, unicodedata, collections, glob, math, difflib, sys
HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parents[1]
RES = HERE / 'research'
sys.path.insert(0, str(SRC / 'pipeline'))


def load(n): return json.loads((RES / n).read_text())
def save(n, d): (RES / n).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')


# ---- lifts -------------------------------------------------------------------------------------------------------------------
BREVENT = {"Funi 2000", "TPH Plan Praz-Brévent", "TC Chamonix-Plan Praz", "La Parsa", "TK 2000", "TK Savoy", "TK de Samaran", "TSD Cornu", "TS les Sources"}
FLEGERE = {"Liaison Brévent-Flégère", "Flégère", "Évettes", "TSD de l'Index", "TS de Charlanon", "TS la Trappe", "TS des Chavanne", "TK Floria"}
SUBS = {'grands-montets': 'Grands Montets', 'balme': 'Balme', 'les-houches': 'Les Houches', 'valley-beginner': 'Balme'}
OSM_ID = {   # official name -> OSM way (cached Overpass reply: name, type, position, length against the research row; checked 7 Dec 2026)
    "TPH Plan Praz-Brévent": 4821092, "Liaison Brévent-Flégère": 217343492, "Flégère": 25277191, "TC Chamonix-Plan Praz": 187932942, "Évettes": 217807403,
    "La Parsa": 435032514, "TSD Cornu": 22876846, "TSD de l'Index": 25283855, "TS les Sources": 232973541, "TS de Charlanon": 22876847, "TS la Trappe": 217807417,
    "TS des Chavanne": 217807399, "TK 2000": 463223838, "TK Floria": 1110838534, "TK de Samaran": 231452314, "TK Savoy": 217804698,
    "Bochard": 23266367, "Argentière–Lognan gondola (new)": 1447077066, "Plan Joran": 305162724, "Tabé": 624174241, "La Herse": 23266370, "Retour Pendant": 23266365,
    "Marmottons": 1150889370, "Petits Marmottons": 1483322424,
    "Balme–Charamillon gondola (Le Tour)": 23186074, "Vallorcine": 37281908, "Tête de Balme": 23186406, "Les Autannes": 23186402, "Posettes": 740929569,
    "Minivor": 232973653, "L'Aiguillette": 23189489, "Plan des Reines": 23186403, "Vormaine 1": 252865341, "Vormaine 2": 39222100, "Vormaine 3": 39222101,
    "Le Col": 23186404, "L'Arve": 23186405,
    "TC Les Houches-Prarion": 23575302, "TPH de Bellevue": 23575314, "TS Ecole": 201275212, "TS Schuss des Dames": 201248180, "TS Voza Prarion": 23575326,
    "TS Coupe du Monde": 23575292, "TS du Kandahar": 23575308, "TS de Maison Neuve": 23575304, "TK des Grands Bois": 23575323, "TK du Mont-Blanc": 201244754,
    "TK du Col de Voza": 258685725,
    "Aiguille du Midi cable car, section 1 (Chamonix–Plan de l'Aiguille)": 4821009, "Aiguille du Midi cable car, section 2 (Plan de l'Aiguille–Aiguille du Midi)": 231454637,
    "Mer de Glace gondola (Montenvers–ice cave)": 1183440386,
}
NOT_DRAWN = {   # official name -> why it is left out of the map (kept in lifts_not_drawn)
    "Les Mélèzes": "Saint-Gervais side: bottom station at 6.737 E, west of the Prarion ridge (Lead's scope decision 7 Dec: Les Houches lift-linked area only)",
    "TS du Crozat": "Saint-Gervais side: bottom station at 6.733 E, west of the Prarion ridge (scope decision)",
    "TK des Plancerts": "Saint-Gervais side: both ends at 6.729-6.744 E, outside the Les Houches map (scope decision)",
    "Panoramic Mont-Blanc gondola (Aiguille du Midi–Pointe Helbronner)": "closed until 29 May 2027 (chamonix.net; another site says 16 May: confirm), runs on to Pointe Helbronner in Italy, outside the map; not drawn",
    "Bossons glacier chairlift": "summer sightseeing lift, closed 14 Sep 2026 to 11 Jun 2027 (chamonixmontblanc365; the operator's live page shows it closed): not a winter lift",
}
ADD = [   # beginner lifts that OSM names and the research did not itemise ("names not read"): name from OSM, hours not published
    ("TS Planards", "Montenvers", 'chair', 42681322, "Les Planards beginner area, Chamonix (live page 7 Dec: TS PLANARDS closed; TK BABY and TK GREPON open)"),
    ("TK Baby", "Montenvers", 'drag', 231430219, "Les Planards beginner area (live page 7 Dec: open)"),
    ("TK Grépon", "Montenvers", 'drag', 234296399, "Les Planards beginner area (live page 7 Dec: open)"),
    ("Chosalets", "Grands Montets", 'drag', 252860368, "Les Chosalets beginner area, Argentière"),
    ("Baby Chosalets", "Grands Montets", 'drag', 252860370, "Les Chosalets beginner area, Argentière"),
    ("Poya 1", "Balme", 'drag', 252864516, "La Poya beginner area, Vallorcine"),
    ("Poya 2", "Balme", 'drag', 252864517, "La Poya beginner area, Vallorcine"),
    ("Tourchet", "Les Houches", 'drag', 249342909, "Le Tourchet beginner area, Les Houches"),
    ("École du Tourchet", "Les Houches", 'drag', 249342912, "Le Tourchet beginner area, Les Houches"),
]
LETTER = {'chair': 'c', 'drag': 's', 'gondola': 'g', 'cable car': 'g', 'funicular': 'g', 'train': 't'}
SRC_LIVE = 'https://www.montblancnaturalresort.com/en/info-live (one GET, 7 Dec 2026; the parsed sample file was removed from the repo on 8 Dec 2026, facts kept in NOTES.md)'
CLOSED = {   # lifts the operator's own dates say open later than their area (dates as the operator gives them; never guessed)
    "Argentière–Lognan gondola (new)": [dict(**{'from': '2026-12-05', 'to': '2026-12-18'}, why="new 10-seat gondola: the operator's area page and live page (7 Dec: CLOSED, scheduled 19 Dec) say it opens 19 Dec; chamonix.com prints hours from 5 Dec and chamonix.net said unavailable on the 5-6 Dec weekend",
                                         source=SRC_LIVE, confirm=True)],
    "La Herse": [dict(**{'from': '2026-12-05', 'to': '2026-12-11'}, why="live page 7 Dec: TSD LA HERSE closed; the operator's area page says it is scheduled to open 12 Dec", source=SRC_LIVE, confirm=True)],
}
RIDE_DOWN = {n: "excursion lift for walkers and sightseers: carries passengers both ways (operator timetable, last return after the last climb); no piste leads back" for n in (
    "Aiguille du Midi cable car, section 1 (Chamonix–Plan de l'Aiguille)", "Aiguille du Midi cable car, section 2 (Plan de l'Aiguille–Aiguille du Midi)",
    "Montenvers rack railway (Chamonix–Montenvers/Mer de Glace)", "Mer de Glace gondola (Montenvers–ice cave)")}
# the Brévent cable car also carries skiers down to Plan Praz (Lead and Verifier, 8 Dec 2026): the top of the area has a way back to the valley other than the black run
RIDE_DOWN["TPH Plan Praz-Brévent"] = "cable car carries passengers both ways; the only piste from the top is the black Charles Bozon (Verifier defect 3, 8 Dec 2026: confirm with the operator)"
# Les Houches: the printed hours of every lift but the Prarion gondola and the Ecole chair end 4 Apr (chamonix.net grid); the research says only part of the area runs 5-11 Apr
HOUCHES_ALL_SEASON = {"TC Les Houches-Prarion", "TS Ecole", "Tourchet", "École du Tourchet"}
HOUCHES_END = "2027-04-04"
LIFT_NOTE = {"Plan Joran": "Drawn on the OpenStreetMap line, which ends higher (about 2,135 m on the survey terrain) than the published top of 1,923 m: the exact station position is not confirmed."}


def lifts():
    L = load('lifts_official.json'); n = 0
    keep, nd = [], L.get('lifts_not_drawn', [])
    for o in L['lifts']:
        if o['name'] in NOT_DRAWN:
            if not any(x['name'] == o['name'] for x in nd): nd.append(dict(name=o['name'], why=NOT_DRAWN[o['name']], row=o)); n += 1
            continue
        keep.append(o)
    L['lifts'] = keep; L['lifts_not_drawn'] = nd
    have = {o['name'] for o in keep}
    for nm, area, typ, oid, why in ADD:
        if nm in have: continue
        L['lifts'].append(dict(num=None, name=nm, name_ascii=unicodedata.normalize('NFKD', nm).encode('ascii', 'ignore').decode(), sub_area=area, region='Chamonix Mont-Blanc',
                               type=typ, type_letter=LETTER[typ], base_m=None, top_m=None, altitude_source=None, length_m=None, seats=None, ride_min=None, opens=None, closes=[],
                               season={'from': None, 'to': None}, new_2026_27=False, source=f'OSM aerialway way {oid} (name and type from OpenStreetMap, 7 Dec 2026)',
                               sources=[f'https://www.openstreetmap.org/way/{oid}'], notes=[why], confirm=True,
                               confirm_note='beginner lift named from OpenStreetMap: the operator names, hours and dates are not published on a page we may read; altitudes from the terrain', builder_added=True))
        n += 1
    for o in L['lifts']:
        new = 'Brévent' if o['name'] in BREVENT else 'Flégère' if o['name'] in FLEGERE else SUBS.get(o['sub_area'])
        if o['sub_area'] == 'excursion': new = 'Aiguille du Midi' if o['name'].startswith('Aiguille du Midi') else 'Montenvers'
        new = new or o['sub_area']
        if o['sub_area'] != new:
            o.setdefault('sub_area_research', o['sub_area']); o['sub_area'] = new; n += 1
        if o.get('type') in LETTER and o.get('type_letter') != LETTER[o['type']]:
            o.setdefault('type_letter_research', o.get('type_letter')); o['type_letter'] = LETTER[o['type']]; n += 1
        oid = OSM_ID.get(o['name'])
        if oid and o.get('osm_id') != oid:
            o['osm_id'] = oid; o['osm_id_note'] = 'prep_research.py OSM_ID: set by hand from the cached Overpass reply (name, type, position, length)'; n += 1
        if o['name'] in CLOSED and not o.get('closed'): o['closed'] = CLOSED[o['name']]; n += 1
        if o.get('sub_area') == 'Les Houches' and o['name'] not in HOUCHES_ALL_SEASON and isinstance(o.get('season'), dict) and o['season'].get('to') != HOUCHES_END:
            o['season'] = dict(o['season'], to=HOUCHES_END, note=(o['season'].get('note') or '') + ' Season end set to 4 Apr (printed hours end there); only the Prarion gondola, the Ecole chair and the carpets run 5-11 Apr (research/Verifier O6, 8 Dec 2026): confirm.'); n += 1
        if o['name'] in LIFT_NOTE and o.get('note') != LIFT_NOTE[o['name']]: o['note'] = LIFT_NOTE[o['name']]; n += 1
        if o['name'] in RIDE_DOWN and not o.get('rideDown'): o['rideDown'] = True; o['rideDown_source'] = RIDE_DOWN[o['name']]; n += 1
    if n: L.setdefault('builder_edits', []).append(f'sub_area / type_letter / osm_id / closed / rideDown / not drawn / beginner lifts added: {n} changes')
    save('lifts_official.json', L); return len(L['lifts'])


# ---- transport ---------------------------------------------------------------------------------------------------------------
def hm(t): h, m = map(int, t.split(':')); return h * 60 + m
def clock(m): return f'{m // 60:02d}:{m % 60:02d}'


def chain(line, names, base='08:00'):
    """a single-trip copy of the research line: stops in `names` order with their ride minutes from the first one (cumulative, given as gaps list)"""
    return None


def transport():
    T = load('transport.json'); L = {l['id']: l for l in T['lines']}
    if 'lines_research' not in T: T['lines_research'] = json.loads(json.dumps(T['lines']))
    R = {l['id']: l for l in T['lines_research']}
    def stop(src, name):
        s = next(x for x in R[src]['stops'] if x['name'] == name); return dict(s)
    def trip(new_id, ref, name_, parts, note):
        """parts: [(research line id, [stop names in order])]: each part is one monotone run in the research table; the parts are joined by a ride time taken from
        the same table of the opposite direction (gap minutes given as ('gap', minutes, why))"""
        t0, stops, last = 480, [], None
        for p in parts:
            if p[0] == 'gap': t0 += p[1]; continue
            src, names = p
            base = hm(next(x for x in R[src]['stops'] if x['name'] == names[0])['first'])
            for nm in names:
                s = stop(src, nm); s['first'] = clock(t0 + hm(s['first']) - base); s['last'] = None; s['first_note'] = f'single-trip time rebuilt from research line {src} (08:00 = start of the first stop)'
                stops.append(s)
            t0 = t0 + hm(next(x for x in R[src]['stops'] if x['name'] == names[-1])['first']) - base
        o = dict(R[parts[0][0]]); o.update(id=new_id, ref=ref, name=name_, stops=stops, confirm=True, confirm_note=note)
        return o
    new = {}
    # SKI1 DIRECT: Les Praz -> Place Mont Blanc 6 min (a: 08:03 -> 08:09), Place Mont Blanc -> Le Prarion 20 min (b: 07:49 -> 08:09), 2025/26 table
    new['ski1-direct'] = trip('ski1-direct', 'SKI1 DIRECT', 'SKI1 DIRECT: Les Praz Flégère - Chamonix - Les Houches Le Prarion (express, both ways)',
        [('ski1-direct-b', ['Place Mont Blanc', 'Chamonix Centre', 'Chamonix Sud Gare Routière', 'Le Grépon', 'Les Houches Mairie', 'Bellevue', 'Le Prarion'])],
        "2025/26 printed timetable, all stops of the direction Les Praz to Le Prarion read from one trip (b table, Place Mont Blanc to Le Prarion 20 min); Les Praz Flégère to Place Mont Blanc 6 min from the a table (08:03 to 08:09), placed before it as a gap. Rebuilt as a single trip because the research lists the first bus at each stop, which mixes trips. 2026/27 times not published: confirm.")
    new['ski1-direct']['stops'].insert(0, dict(name='Les Praz Flégère', first='07:54', last=None, lat=45.940776, lon=6.886811, first_note='6 min before Place Mont Blanc 08:00 (a table 08:03 to 08:09): 07:54; the research table printed 07:43, which contradicts its own note (Verifier defect 5, 8 Dec 2026)'))
    new['ski2-direct'] = trip('ski2-direct', 'SKI2 DIRECT', 'SKI2 DIRECT: Chamonix Sud - Les Grands Montets (express)', [('ski2-direct-a', ['Chamonix Sud Gare Routière', 'Chamonix Centre', 'Place Mont Blanc', 'Les Grands Montets'])],
        '2025/26 printed timetable, outbound trip (Chamonix Sud 08:05 to Les Grands Montets 08:29). 2026/27 times not published: confirm.')
    new['ski3-direct'] = trip('ski3-direct', 'SKI3 DIRECT', 'SKI3 DIRECT: Chamonix Sud - Le Tour (Balme, express)', [('ski3-direct-a', ['Chamonix Sud Gare Routière', 'Chamonix Centre', 'Place Mont Blanc', 'Le Tour'])],
        '2025/26 printed timetable, outbound trip (Chamonix Sud 07:40 to Le Tour 08:07). 2026/27 times not published: confirm.')
    mbx = R['mbx']
    def mb(new_id, names, label):
        o = dict(mbx); o.update(id=new_id, name=f'Mont-Blanc Express ({label})', stops=[dict(next(s for s in mbx['stops'] if s['name'] == n)) for n in names],
                                  confirm_note=mbx['confirm_note'] + f' Split into one monotone run ({label}) because the research merges both directions; the minutes between stops are those of the earliest train of that direction. Confirm against the SNCF timetable.')
        return o
    new['mbx-east'] = mb('mbx-east', ['Chedde', 'Servoz', 'Vaudagne', 'Viaduc Sainte-Marie', 'Les Houches', 'Taconnaz', 'Les Bossons', 'Chamonix-Mont-Blanc'], 'Chedde to Chamonix')
    new['mbx-west'] = mb('mbx-west', ['Vallorcine', 'Montroc-le-Planet', 'Argentière', 'Les Praz de Chamonix', 'Chamonix-Mont-Blanc'], 'Vallorcine to Chamonix')
    drop = {'ski1-direct-a', 'ski1-direct-b', 'ski2-direct-a', 'ski2-direct-b', 'ski3-direct-a', 'ski3-direct-b', 'mbx'}
    T['lines'] = [l for l in R.values() if l['id'] not in drop] + list(new.values())
    SRC_T = ['https://www.chamonix.com/sites/default/files/media/brochures/Guide-Hiver-Chamonix-2025-2026.pdf', 'https://transport.data.gouv.fr/datasets/horaires-sncf']
    def row(lift, stop, lines, why):
        return dict(lift=lift, stop=stop, lines=lines, confirm=True, confirm_note=why + ': matched by the position of the stop, walking time not measured; 2026/27 times not published', source=SRC_T + ['OSM lift stations'])
    rows = [row("TC Chamonix-Plan Praz", "Le Brévent", "SKI14", "stop 'Le Brévent' (GTFS 45.9250 N 6.8634 E) at the Planpraz gondola bottom station (OSM 45.9240 N 6.8632 E)"),
            row("Flégère", "Les Praz Flégère;Les Praz de Chamonix", "SKI1 DIRECT,SKI15,mbx", "Les Praz bus stop (45.9408 N 6.8868 E) and Les Praz de Chamonix railway station (45.9395 N 6.8888 E) at the Flégère gondola bottom (OSM 45.9418 N 6.8853 E)"),
            row("Plan Joran / Argentière–Lognan gondola (new)", "Les Grands Montets;Argentière", "SKI2 DIRECT,SKI15,mbx", "Les Grands Montets bus stop (no published coordinates) and Argentière railway station (45.9819 N 6.9265 E); both gondolas leave from Argentière (OSM 45.9790 N 6.9282 E, 45.9786 N 6.9266 E)"),
            row("Balme–Charamillon gondola (Le Tour)", "Le Tour;Le Tour Village", "SKI3 DIRECT,SKI15", "Le Tour terminus (GTFS 46.0039 N 6.9467 E) at the Charamillon gondola bottom (OSM 46.0041 N 6.9474 E)"),
            row("Vallorcine", "Vallorcine", "mbx", "Vallorcine railway station (GTFS 46.0325 N 6.9327 E) next to the Vallorcine gondola bottom (OSM 46.0334 N 6.9332 E)"),
            row("TC Les Houches-Prarion / TPH de Bellevue", "Le Prarion;Bellevue", "SKI1 DIRECT,SKI16", "Les Houches Le Prarion (45.8946 N 6.7826 E) and Bellevue (45.8898 N 6.7891 E) stops at the two lift bottoms (OSM 45.8946 N 6.7816 E, 45.8896 N 6.7889 E)"),
            row("Tourchet / École du Tourchet", "La Griaz / Le Tourchet", "SKI16", "La Griaz / Le Tourchet stop (GTFS 45.8932 N 6.8006 E) about 100 m from the Tourchet drag lift bottom (OSM 45.8923 N 6.8006 E); SKI16 has times at this stop and at Le Prarion (08:40 and 08:46); the lift is the beginner area of Les Houches village, and without this row the village sat on an island (islands check 8 Dec 2026)"),
            row("Chosalets / Baby Chosalets", "Les Chosalets", "SKI15", "Les Chosalets stop (GTFS 45.9756 N 6.9215 E) about 200 m from the Chosalets drag lift bottom (OSM 45.9750 N 6.9240 E); SKI15 has a time at this stop (08:42); beginner area of Argentière, an island without this row (islands check 8 Dec 2026)"),
            row("TS Planards / TK Baby / TK Grépon", "Les Planards", "SKI14", "stop Les Planards on SKI14 (first stop of the line, 08:20; no published coordinates); research areas_to_lines lists Planards on SKI14; the beginner lifts stand at 45.925 N 6.880 E; matched by name, walking time not measured; an island without this row (islands check 8 Dec 2026)"),
            row("Aiguille du Midi cable car, section 1 (Chamonix–Plan de l'Aiguille)", "Chamonix Sud Gare Routière;Chamonix Centre", "SKI1 DIRECT,SKI2 DIRECT,SKI3 DIRECT,SKI14", "the cable car bottom (OSM 45.9181 N 6.8701 E) is about 250 m from the bus station stop (45.9173 N 6.8672 E)"),
            row("Montenvers rack railway (Chamonix–Montenvers/Mer de Glace)", "Chamonix-Mont-Blanc;Montenvers Mer de Glace", "mbx,SKI14", "the rack railway starts beside the SNCF station (OSM 45.9212 N 6.8733 E; station 45.9228 N 6.8736 E)")]
    if T.get('lift_access') != rows:
        if 'lift_access_research' not in T: T['lift_access_research'] = T.get('lift_access')
        T['lift_access'] = rows
    T['builder_edits'] = ['lines: SKI1/2/3 DIRECT and the Mont-Blanc Express rebuilt as single-trip lines (the research lists the first bus at each stop, which mixes trips; the originals are in lines_research)',
                          'lift_access: eleven rows for lifts whose bottom station is at a published stop; the research rows are in lift_access_research']
    save('transport.json', T); return len(rows)


# ---- POI coordinates for huts and spots ---------------------------------------------------------------------------------------
ART = {'le', 'la', 'les', 'l', 'de', 'du', 'des', 'd', 'a', 'au', 'aux', 'et', 'chez', 'the'}
def stem(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(.*?\)', ' ', s); s = re.sub(r"[^a-z0-9 ]", ' ', s.replace("'", ' '))
    return ' '.join(x for x in s.split() if x not in ART)


VILLAGE_XY = {'Chamonix': (45.9231, 6.8697), 'Argentière': (45.9819, 6.9265), 'Les Praz': (45.9394, 6.8887), 'Vallorcine': (46.0325, 6.9327), 'Les Houches': (45.8908, 6.7992)}
HUT_AREA = {'brevent-flegere': 'Flégère', 'grands-montets': 'Grands Montets', 'balme': 'Balme', 'les-houches': 'Les Houches', 'excursion-montenvers': 'Montenvers', 'excursion-aiguille-du-midi': 'Aiguille du Midi'}
BREVENT_HUTS = {'La Bergerie de Planpraz', 'Le Panoramic (Brévent)', "Brev'Bar", 'Le Comptoir de Planpraz'}
ALIAS_NAMES = {   # research name -> OSM name of the same venue (same place and function; checked against the OSM POI list 8 Dec 2026)
    'Le Panoramic (Brévent)': 'Le Panoramic Restaurant',                 # both OSM entries are at the Brévent top station (45.9333 N 6.8378 E)
    'Montenvers Restaurant (Refuge du Montenvers)': 'Le Restaurant du Refuge',   # at the Montenvers station (45.9333 N 6.9171 E)
    'Plan Joran Food Court': 'Plan Joran', 'Le Spot de Lognan': 'Le Spot', 'Refuge de la Flégère': 'La Flégère',
    'Hôtel-Restaurant du Buet (bar-restaurant de la Poya)': 'Le Buet', 'Hôtel Restaurant Le Prarion': 'Hôtel Le Prarion',
    'La Chalette 1800': 'La Chalette', 'Snack Bar APAS, Col de Voza': 'Snack Bar du Col de Voza',
    'Bighorn Bistro Bar': 'Bighorn', "Beer O'Clock Bar": "Beer O'Clock Chamonix", 'Le Shack Restaurant & Bar': 'Le Shack!', 'The Office Bar': 'The Office'}


def pois():
    p = glob.glob(str(SRC / '.cache/osm/chamonix-pois-*.json'))
    if not p: return []
    out = []
    for e in json.load(open(p[0]))['data']['elements']:
        t = e.get('tags', {}); c = e.get('center') or e
        if t.get('name') and 'lat' in c: out.append((stem(t['name']), t['name'], c['lat'], c['lon'], f"{e['type']}/{e['id']}"))
    return out


def place(rows, P, kind, radius_km):
    n = 0; log = []; ALIAS = {stem(k): stem(v) for k, v in ALIAS_NAMES.items()}
    for r in rows:
        if r.get('lat') is not None and not r.get('coords_source', '').startswith('OSM'): continue
        k = ALIAS.get(stem(r['name']), stem(r['name']))
        if not k: continue
        vxy = VILLAGE_XY.get(r.get('village')) if kind == 'spot' else None
        c = [p for p in P if p[0] == k or (len(k) >= 5 and (difflib.SequenceMatcher(None, k, p[0]).ratio() >= .88 or (p[0].startswith(k) and len(k.split()) >= 2)))]
        if vxy: c = [p for p in c if math.hypot((p[2] - vxy[0]) * 111.2, (p[3] - vxy[1]) * 78.7) <= radius_km] or []
        if not c: log.append(f'{kind} {r["name"]}: no OSM place of that name'); continue
        if len({(round(p[2], 3), round(p[3], 3)) for p in c}) > 1: log.append(f'{kind} {r["name"]}: {len(c)} OSM places of that name, none taken'); continue
        p = c[0]; r['lat'], r['lon'] = round(p[2], 6), round(p[3], 6); r['coords_source'] = f'OSM {p[4]} "{p[1]}" (prep_research.py, POI query cached)'; n += 1
    return n, log


def places():
    P = pois()
    if not P: return 0, ['no POI cache yet']
    H = load('huts.json'); S = load('spots.json')
    for h in H['huts']:
        a = 'Brévent' if h['name'] in BREVENT_HUTS else HUT_AREA.get(h.get('sub_area'), h.get('sub_area'))
        if h.get('sub_area') != a: h.setdefault('sub_area_research', h['sub_area']); h['sub_area'] = a
    n1, l1 = place(H['huts'], P, 'hut', 99); n2, l2 = place(S['spots'], P, 'spot', 2.5)
    H['builder_edits'] = [f'sub_area names = region.json areas; coordinates from the OSM POI query for {n1} huts (unique name match)']
    S['builder_edits'] = [f'coordinates from the OSM POI query for {n2} spots (unique name match within 2.5 km of the village)']
    H['coords_log'] = l1; S['coords_log'] = l2
    save('huts.json', H); save('spots.json', S); return n1 + n2, l1 + l2


# ---- runs --------------------------------------------------------------------------------------------------------------------
RUN_AREA = {'brevent-flegere': 'Brévent', 'grands-montets': 'Grands Montets', 'balme': 'Balme', 'les-houches': 'Les Houches'}
AREAS = {'Brévent', 'Flégère', 'Grands Montets', 'Balme', 'Les Houches', 'Aiguille du Midi', 'Montenvers'}


def runs():
    R = load('runs_official.json'); n = 0
    near = {}
    if (HERE / 'data.json').exists():
        D = json.loads((HERE / 'data.json').read_text())
        for r in D['runs']:
            if not r.get('n'): continue
            ps = [(r['p'][i], r['p'][i + 1]) for i in range(0, len(r['p']), 2)]
            def dist(Lf):
                q = [(Lf['p'][i], Lf['p'][i + 1]) for i in range(0, len(Lf['p']), 2)]
                return min(math.dist(ps[0], q[-1]) * .8, min(math.dist(ps[0], x) for x in q))
            near.setdefault(stem(r['n']), min(D['lifts'], key=dist)['a'])
    for r in R['runs']:
        new = near.get(stem(r['name'])) or (r['sub_area'] if r['sub_area'] in AREAS else RUN_AREA.get(r['sub_area'], r['sub_area']))
        if r['sub_area'] != new:
            r.setdefault('sub_area_research', r['sub_area']); r['sub_area'] = new; n += 1
    for v in R.get('validation_runs', []):
        nn = RUN_AREA.get(v['sub_area'], v['sub_area'])
        if v['sub_area'] != nn: v.setdefault('sub_area_research', v['sub_area']); v['sub_area'] = nn
    R['builder_edits'] = [f'sub_area: area names of region.json ({n} rows; after a build: the area of the nearest lift to the run)']
    save('runs_official.json', R); return len(R['runs'])


def main():
    print('lifts', lifts()); print('transport', transport()); n, log = places(); print('places', n); [print('  ', x) for x in log]
    print('runs', runs())


if __name__ == '__main__':
    main()
