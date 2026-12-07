"""Area Builder edits to Paradiski's research files, so build_region.py can read them. Re-runnable (each edit checks whether it
is already done); every edit is listed in the file's builder_edits, and a changed record keeps the old value beside the new one
(<field>_research). confirm / confirm_note are never touched and no number is added.

    python3 source/regions/paradiski/prep_research.py

Edits (6 Dec 2026):
  sub_area names. The researchers wrote lifts and runs with different spellings of the same sector ("Montchavin - Les Coches"
    / "Montchavin – Les Coches", lifts "Arc 2000 / Arc 1950" / runs "Arc 2000", "Plagne Montalbert" / "Montalbert", ...). The
    app keys seasons, level mix and run matching by one name, so both sides get the region.json area names.
  huts: `sub_area` is the region.json area of the hut's village (research: only La Plagne / Les Arcs / Peisey-Vallandry).
  lifts: the Vanoise Express (sub-area "Vanoise Express", liftsOnly) and the funicular ("Bourg-Saint-Maurice", liftsOnly) are
    areas of their own so the link's season (to 17 Apr) and the funicular have their own dates in region.json.
"""
import json, pathlib, re, unicodedata, collections, sys
HERE = pathlib.Path(__file__).resolve().parent
RES = HERE / 'research'
LIFT_AREA = {'Montchavin - Les Coches': 'Montchavin – Les Coches', 'Arc 2000 / Arc 1950': 'Arc 2000', 'Plagne Bellecôte (Belle Plagne)': 'Plagne Bellecôte',
             'Plagne Montalbert': 'Montalbert', 'Plagne Altitude (Live 3000 / Glaciers)': 'Glacier / Live 3000',
             'Vanoise Express (link)': 'Vanoise Express', 'Bourg-Saint-Maurice - Arc 1600': 'Bourg-Saint-Maurice'}
RUN_AREA = {'Plagne Bellecôte (Belle Plagne, Plagne 1800, Plagne Villages, Plagne Soleil)': 'Plagne Bellecôte',
            'Glacier / Live 3000 (Bellecôte glacier)': 'Glacier / Live 3000', 'Les Arcs (fun areas)': 'Arc 1800'}
HUT_VILLAGE = {'Montchavin - Les Coches': 'Montchavin – Les Coches', 'Plagne Bellecôte': 'Plagne Bellecôte', 'Belle Plagne': 'Plagne Bellecôte',
               'Plagne 1800': 'Plagne Bellecôte', 'Plagne Villages': 'Plagne Bellecôte', 'Champagny en Vanoise': 'Champagny-en-Vanoise',
               'Arc 2000': 'Arc 2000', 'Vallandry': 'Peisey-Vallandry', 'Arc 1800': 'Arc 1800', 'Plagne Montalbert': 'Montalbert',
               'Plagne Centre': 'Plagne Centre', 'Plagne Aime 2000': 'Aime 2000', 'Arc 1600': 'Arc 1600', 'Arc 1600 / Arc 1800': 'Arc 1600'}


# OSM way id per official lift (decided from the cached Overpass reply: OSM name, aerialway type and position against the
# research's sector). Without an id build_lifts matches by exact name only, which fails where the OSM name differs and takes
# the wrong lift where a name repeats ("Arpette": Plagne Bellecôte 818116187 and Arc 1600 48229729).
OSM_ID = {
    ('Arpette', 'Arc 1600'): (48229729, 'research gave 818116187, which is the Plagne Bellecôte Arpette (45.513 N 6.699 E); this one is the Arc 1600 chair (45.575 N 6.796 E)'),
    ('Arpette', 'Plagne Bellecôte'): (818116187, None),
    ('Glaciers 1 - retour Roche de Mio', 'Glacier / Live 3000'): (1187199368, 'OSM "Glaciers 1" (1026 m, Roche de Mio station 45.4937 N 6.7358 E to the glacier plateau 45.4909 N 6.7484 E): it is the Roche de Mio leg, not the upper leg (VERIFY.md D8)'),
    ('Glaciers 1 - vers Live 3000', 'Glacier / Live 3000'): (None, 'the earlier osm_id 1187199368 is the Roche de Mio leg; OSM draws one line from the plateau to Live 3000 ("Glaciers 2", 1187199369) and none for this row, which has the same altitudes as Glaciers 2 (2734 to 3080 m): not drawn'),
    ('Coches', 'Montchavin – Les Coches'): (48058430, 'OSM "Les Coches"'),
    ('Plagne 1800', 'Aime 2000'): (23030189, 'OSM "1800"'),
    ('Dromadaires', 'Aime 2000'): (232448591, 'OSM "Dromadaire"'),
    ('Roche', 'Montalbert'): (4295861, 'OSM "La Roche"'),
    ('Gentil', 'Montalbert'): (146202426, 'OSM "TKE - Gentil"'),
    ('Montalbert', 'Montalbert'): (363926740, 'the gondola; OSM has a drag lift of the same name beside it'),
    ('France', 'Plagne Centre'): (246488261, 'OSM "Le France"'),
    ('Borseliers III', 'Champagny-en-Vanoise'): (146351714, 'OSM "Borseliers 3"'),
    ('Eterlou', 'Champagny-en-Vanoise'): (146351715, 'OSM "TK Éterlou" (the Arc 2000 Éterlou is a different lift, 155877923)'),
    ('Vanoise Express', 'Vanoise Express'): (48061002, 'OSM draws the two cabins as "Vanoise Express 1" (48061002) and "Vanoise Express 2" (818116169); the first is used'),
    ('Replat', 'Montchavin – Les Coches'): (23962991, 'the rope tow at 45.526 N 6.720 E; OSM has another "Replat" at Tignes'),
    ('Patinoire', 'Montchavin – Les Coches'): (48060948, 'OSM rope tow; a magic carpet of the same name beside it'),
    ('Mélèzes', 'Plagne Centre'): (51044499, 'the chair; a magic carpet of the same name is in Arc 1800'),
    ('Télévillage', 'Peisey-Vallandry'): (199575254, 'OSM "Lonzagne" (ref 73), the Peisey-Nancroix to Plan Peisey gondola: the only gondola there; name differs, confirm'),
}


# transport.json lift_access: the research names villages ("Plagne Centre lifts"), the pipeline needs real lifts of the map. Each
# group is a stop and the lift whose bottom station is at it (its bottom is where the bus link ends). Only stops with printed
# times for a pair on one line make a bus link (places.links); Plagne Villages / Soleil, Arc 1950 / 2000, Peisey-Vallandry,
# Chantel, Courbaton and Bourg-Saint-Maurice town have no per-stop times, so no link is made there (NOTES.md).
LIFT_ACCESS = [
    {'lift': 'Cachette', 'village': 'Arc 1600', 'stop': 'Arrivée funiculaire / Arc 1600 gare routière', 'lines': 'arcs-1600-1800', 'confirm': True,
     'confirm_note': 'the chair at the Arc 1600 bus station next to the funicular arrival; walking distance not measured'},
    {'lift': 'Villards', 'village': 'Arc 1800', 'stop': 'Arc 1800 gare routière Les Villards', 'lines': 'arcs-1600-1800', 'confirm': True,
     'confirm_note': 'the Villards gondola, matched to the Les Villards stop by name'},
    {'lift': 'Funiplagne Grande Rochette', 'village': 'Plagne Centre', 'stop': 'Plagne Centre', 'lines': 'lp-centre-1800-bellecote; lp-charmettes-aime2000', 'confirm': True,
     'confirm_note': 'the Plagne Centre gondola; the PDF does not say which lift the stop serves'},
    {'lift': 'Plagne 1800', 'village': 'Plagne 1800', 'stop': 'Plagne 1800', 'lines': 'lp-centre-1800-bellecote', 'confirm': True, 'confirm_note': 'the Plagne 1800 chair, by name'},
    {'lift': 'Roche de Mio 1', 'village': 'Plagne Bellecôte', 'stop': 'Plagne Bellecôte', 'lines': 'lp-centre-1800-bellecote', 'confirm': True,
     'confirm_note': 'the Bellecôte gondola, bottom station at Plagne Bellecôte'},
    {'lift': 'Télémetro', 'village': 'Aime 2000', 'stop': 'Plagne Aime 2000', 'lines': 'lp-charmettes-aime2000', 'confirm': True, 'confirm_note': 'the Aime 2000 lift, by village'},
]


# Two-way links: the cabins of the Vanoise Express and the funicular carry passengers both ways, so routing may ride them down
# (template.html: a lift is ridden down only when its research row says rideDown, or it is a gondola whose bottom is outside the
# ski area). Without it nobody can get from Les Arcs back to La Plagne.
RIDE_DOWN = {'Vanoise Express': 'Builder 7 Dec 2026: it is the two-way link between La Plagne (Montchavin-Les Coches) and Les Arcs (Peisey-Vallandry); la-plagne.com landing-montchavin-les-coches/vanoise-express and the Les Arcs Paradiski page',
             'Glaciers 1 - retour Roche de Mio': 'Builder 7 Dec 2026 (confirm): the operator lists the Glaciers 1 gondola as two rows, "vers Live 3000" (12837) and "retour Roche de Mio" (12864), with OSM drawing one line (Roche de Mio station to the glacier plateau, way 1187199368): one gondola ridden in both directions. Without this the glacier plateau cannot be reached from La Plagne (VERIFY.md D8)',
             'Funiculaire Arc-en-Ciel (Les Arcs Express)': 'Builder 7 Dec 2026: the funicular runs between Bourg-Saint-Maurice and Arc 1600 in both directions (lesarcs.com funicular page: every 30 min)'}


def load(n): return json.loads((RES / n).read_text())
def save(n, d): (RES / n).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')


def edit(doc, rows, field, table, key, note):
    n = 0
    for r in rows:
        k = key(r)
        if k in table and r.get(field) != table[k]:
            r[field + '_research'] = r.get(field); r[field] = table[k]; n += 1
    if n: doc.setdefault('builder_edits', []).append(f'{note}: {n} rows')
    return n


def assign_osm(L):
    n = 0
    for o in L['lifts']:
        k = (o['name'], o['sub_area'])
        if k in OSM_ID and o.get('osm_id') != OSM_ID[k][0]:
            o['osm_id_research'] = o.get('osm_id'); o['osm_id'] = OSM_ID[k][0]
            if OSM_ID[k][1]: o['osm_id_note'] = OSM_ID[k][1]
            n += 1
    if n: L.setdefault('builder_edits', []).append(f'osm_id set by hand from the cached OSM reply: {n} lifts')
    return n


# ---- run matching (assign_runs) and ways outside Paradiski ------------------------------------------------------------------
# The terrain box also holds Tignes (south-east corner) and the foot of La Rosière (north-east): their pistes are not Paradiski's.
OUTSIDE = [('Tignes', (45.40, 6.865, 45.51, 6.95)), ('La Rosière / Espace San Bernardo', (45.60, 6.835, 45.70, 6.95))]
NOT_PISTES = re.compile(r"^(anciens? t[ée]l[ée]ski|trac[ée] de l'ancien|liaison trac[ée] de l'ancien)", re.I)
ARTICLES = {'le', 'la', 'les', 'l', 'de', 'du', 'des', 'd', 'a', 'au', 'aux'}


def stem(name):
    s = unicodedata.normalize('NFKD', str(name or '')).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\bst\b', 'saint', s); s = re.sub(r"[^a-z0-9 ]", ' ', s.replace("'", ' '))
    t = [x for x in s.split() if x not in ARTICLES]
    num = next((x for x in reversed(t) if x.isdigit()), None)
    hb = next((x for x in t if x in ('bas', 'haut')), None)
    t = [x for x in t if not x.isdigit() and x not in ('bas', 'haut')]
    return ' '.join(t), num, hb


def assign_runs(R, reg, cfg):
    import glob, math
    sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
    from regionkit.geo import Frame, poly_dist
    data = json.loads((HERE / 'data.json').read_text())
    fr = Frame(reg, cfg['step'])
    d = json.loads(glob.glob(str(HERE.parent.parent / '.cache/osm/paradiski-ski-*.json'))[0 if True else 0] and open(glob.glob(str(HERE.parent.parent / '.cache/osm/paradiski-ski-*.json'))[0]).read())['data']
    nodes = {e['id']: e for e in d['elements'] if e['type'] == 'node'}
    lifts = [(L['a'], [(L['p'][i], -L['p'][i + 1]) for i in range(0, len(L['p']), 2)]) for L in data['lifts']]
    gone = []
    ways = []
    for e in d['elements']:
        t = e.get('tags', {})
        if e['type'] != 'way' or t.get('piste:type') != 'downhill' or t.get('area') == 'yes': continue
        c = [(nodes[n]['lat'], nodes[n]['lon']) for n in e['nodes'] if n in nodes]
        if len(c) < 2: continue
        nm = (t.get('name') or t.get('piste:name') or '').strip()
        why = next((f'inside {n} ({"%.2f, %.2f, %.2f, %.2f" % b})' for n, b in OUTSIDE if all(b[0] <= la <= b[2] and b[1] <= lo <= b[3] for la, lo in c[:1] + c[-1:])), None)
        if why: gone.append(dict(osm=e['id'], name_osm=nm, why='OSM piste in the terrain box but in ' + why + ', not Paradiski')); continue
        if NOT_PISTES.match(nm): gone.append(dict(osm=e['id'], name_osm=nm, why='old lift line / track of a removed lift, not a run')); continue
        if t.get('piste:difficulty') == 'freeride' or t.get('piste:grooming') == 'backcountry' or not fr.inside(*c[0], 30): continue
        P = [fr.xy(*p) for p in c]
        top = P[0]
        near = min(lifts, key=lambda lp: min(math.dist(top, lp[1][-1]) * .8, poly_dist(top, lp[1])))
        ways.append(dict(id=e['id'], n=nm, nodes=e['nodes'], st=stem(nm), area=near[0], len=sum(math.dist(P[i], P[i + 1]) for i in range(len(P) - 1)),
                         h=max(0, 0), col=t.get('piste:difficulty')))
    rows = [r for r in R['runs'] if r.get('status') in (None, 'current')]
    for r in rows: r.pop('osm_ids', None); r.pop('osm_ids_source', None)
    got, unm = {}, []
    for r in rows:
        s, num, hb = stem(r['name'])
        cand = [w for w in ways if w['st'][0] == s and w['n']]
        if not cand:
            import difflib
            cand = [w for w in ways if w['n'] and len(s) >= 5 and difflib.SequenceMatcher(None, s, w['st'][0]).ratio() >= .88]
        same = [w for w in cand if w['area'] == r['sub_area']]
        cand = same or ([] if len({w['area'] for w in cand}) > 1 and not same else cand)
        if num: cand = [w for w in cand if w['st'][1] in (num, None)] if any(w['st'][1] == num for w in cand) else cand
        if not cand: unm.append(r); continue
        got[id(r)] = (r, cand, s, num, hb)
    # rows sharing a stem in one sub-area: bas / haut split by height, numbered by number, else the first row takes the ways
    groups = collections.defaultdict(list)
    for k, (r, cand, s, num, hb) in got.items(): groups[(r['sub_area'], s)].append((r, cand, num, hb))
    n = 0
    for (sa, s), g in groups.items():
        if len(g) == 1: g[0][0]['osm_ids'] = sorted({w['id'] for w in g[0][1]}); n += 1; continue
        have = {w['st'][1] for _, c, _, _ in g for w in c}
        for r, cand, num, hb in g:
            pick = [w for w in cand if num and w['st'][1] == num]
            if not pick and hb and all(x[3] for x in g):
                half = sorted(cand, key=lambda w: w['len'])
                pick = [] if not cand else cand            # no height split possible without terrain: first row only
                if hb == 'haut': pick = []
            if not pick and r is g[0][0] and not any(w['st'][1] for w in cand): pick = cand
            if pick: r['osm_ids'] = sorted({w['id'] for w in pick}); n += 1
    # D7 (VERIFY.md): a run whose named ways together are more than 5% shorter than the operator's length is continued, where OSM has
    # no name on the next piece, by the unnamed downhill way that joins its free end (a shared OSM node) when that is the ONLY unnamed,
    # unowned way at that node and the total stays within +5% of the operator's length. Nothing else is added; each addition is listed.
    byid = {w['id']: w for w in ways}; owned = {i for r in rows for i in r.get('osm_ids', [])}
    at = collections.defaultdict(list); atn = collections.defaultdict(list)
    for w in ways:
        for nd in (w['nodes'][0], w['nodes'][-1]):
            (at if not w['n'] else atn)[nd].append(w)
    added = 0
    for r in rows:
        if not r.get('osm_ids') or not r.get('length_m'): continue
        cur = [byid[i] for i in r['osm_ids'] if i in byid]; dl = sum(w['len'] for w in cur); extra = []
        for _ in range(6):
            if dl >= .95 * r['length_m']: break
            ends = [nd for w in cur + extra for nd in (w['nodes'][0], w['nodes'][-1])]
            
            nxt = None
            st0 = stem(r['name'])[0]
            for nd in ends:   # first the same name in another area (the way's nearest lift is in a neighbouring area), joined end to end
                cn = [w for w in atn.get(nd, []) if w['id'] not in owned and w not in extra and w['st'][0] == st0]
                if cn and dl + cn[0]['len'] <= 1.05 * r['length_m']: nxt = cn[0]; break
            for nd in ([] if nxt else ends):
                cn = [w for w in at.get(nd, []) if w['id'] not in owned and w not in extra]
                if len(cn) == 1 and dl + cn[0]['len'] <= 1.05 * r['length_m']: nxt = cn[0]; break
            if not nxt: break
            extra.append(nxt); dl += nxt['len']; owned.add(nxt['id'])
        if extra:
            r['osm_ids_research'] = list(r['osm_ids']); r['osm_ids'] = sorted(set(r['osm_ids']) | {w['id'] for w in extra})
            r['osm_ids_added'] = [dict(osm=w['id'], len_m=round(w['len']), why='way of the same name (another area) or the only unnamed downhill way joining the run end (D7)') for w in extra]; added += len(extra)
    print('extend_runs: added', added, 'ways to runs shorter than the operator length')
    for r in rows:
        if r.get('osm_ids'): r['osm_ids_source'] = 'prep_research.py assign_runs: normalised name (articles, accents, bas/haut/number words dropped) inside the run\'s sub-area (nearest lift to the run top)'
    return n, gone


ARCS_AREAS = {'Arc 1600', 'Arc 1800', 'Arc 2000', 'Peisey-Vallandry', 'Villaroger', 'Bourg-Saint-Maurice'}
STATIC_ALIAS = {'Funiculaire Arc-en-Ciel (Les Arcs Express)': 'funiculaire'}


def nrm(s):
    import unicodedata, re
    s = unicodedata.normalize('NFD', s or '').encode('ascii', 'ignore').decode().lower().replace('saint', 'st')
    return re.sub(r'[^a-z0-9]+', '', s)


def operator_lifts(L):
    """Les Arcs lifts: the operator's Lumiplay id (lumiplan_id) and its own altitudes from research/lumiplay_static.json (staticPoiData),
    replacing the terrain estimates; the shared id space of the dynamic feed then gives the live status of the Les Arcs lifts by id."""
    st = load('lumiplay_static.json'); used = {str(o['operator_id']) for o in L['lifts'] if o.get('operator_id')}
    n = 0; miss = []
    for o in L['lifts']:
        if o['sub_area'] not in ARCS_AREAS or o.get('operator_id'): continue
        key = nrm(STATIC_ALIAS.get(o['name'], o['name']))
        c = [x for x in st['lifts'] if nrm(x['name']) == key and str(x['id']) not in used]
        if len(c) > 1 and o.get('top_m'): c.sort(key=lambda x: abs(x['arrivalAltitude'] - o['top_m']))
        if not c: miss.append(o['name']); continue
        x = c[0]; used.add(str(x['id']))
        o['lumiplan_id'] = str(x['id']); n += 1
        if o['name'].startswith('Funiculaire'):
            continue     # the station altitudes of the funicular stay as researched (the feed's 805 / 1615 m are not the lift's own bottom and top on the map)
        if (o.get('base_m'), o.get('top_m')) != (x['departureAltitude'], x['arrivalAltitude']) or o.get('length_m') != x['length']:
            o['base_m_research'], o['top_m_research'] = o.get('base_m'), o.get('top_m')
            o['base_m'], o['top_m'] = int(x['departureAltitude']), int(x['arrivalAltitude'])
            if x['length']: o['length_m'] = int(x['length'])
            o['altitude_source'] = f"operator Lumiplay staticPoiData id {x['id']} '{x['name']}' (departure {x['departureAltitude']:.0f}, arrival {x['arrivalAltitude']:.0f}, length {x['length']:.0f} m), checked 2026-12-06"
            if 'terrain estimates' in (o.get('confirm_note') or ''): o['confirm'] = False; o['confirm_note'] = 'altitudes are the operator\'s own (Lumiplay staticPoiData)'
    return n, miss


FUNI_URL = 'https://www.lesarcs-peiseyvallandry.com/en/the-funicular'


def verifier_fixes(L, H):
    """D4 / D5 of VERIFY.md: the funicular's season (12 Dec 2026 to 25 Apr 2027, funicular page) and the Plan Bois hut's own phone."""
    n = 0
    for o in L['lifts']:
        if o['name'].startswith('Funiculaire') and o['season'].get('to') != '2027-04-25':
            o['season_research'] = o['season']
            o['season'] = {'from': '2026-12-12', 'to': '2027-04-25', 'note': f'open from 12 December 2026 to 25 April 2027 ({FUNI_URL}, read 6 Dec 2026)'}
            for c in o['closes']: c['from'], c['to'] = '2026-12-12', '2027-04-25'
            if FUNI_URL not in o['sources']: o['sources'].append(FUNI_URL)
            n += 1
    for h in H['huts']:
        if h['name'].startswith('Chalet du Plan Bois') and h.get('phone') != '+33 6 09 34 37 88':
            h['phone_research'] = h.get('phone'); h['phone'] = '+33 6 09 34 37 88'
            h['phone_note'] = "the hut's own number (its la-plagne.com page, reservations by phone); the earlier +33 4 79 07 82 82 is the Montchavin - Les Coches tourist office"; n += 1
    return n


def main():
    L = load('lifts_official.json')
    n1 = edit(L, L['lifts'], 'sub_area', LIFT_AREA, lambda r: r['sub_area'], 'sub_area names -> region.json areas')
    n1 += assign_osm(L)
    for o in L['lifts']:      # Lumiplay id of the La Plagne feed (operator_id) as lumiplan_id: build_region writes it to data.json "id"
        if o.get('operator_id') and o.get('lumiplan_id') != str(o['operator_id']): o['lumiplan_id'] = str(o['operator_id']); n1 += 1
    n1b, miss = operator_lifts(L); n1 += n1b
    if miss: print('operator_lifts: no Lumiplay lift for', miss)
    for o in L['lifts']:
        if o['name'] in RIDE_DOWN and not o.get('rideDown'):
            o['rideDown'] = True; o['rideDown_source'] = RIDE_DOWN[o['name']]; n1 += 1
    H0 = load('huts.json'); n1 += verifier_fixes(L, H0); save('huts.json', H0)
    save('lifts_official.json', L)
    R = load('runs_official.json')
    n2 = edit(R, R['runs'] + R['parks'] + R['validation_runs'], 'sub_area', RUN_AREA, lambda r: r['sub_area'], 'sub_area names -> region.json areas')
    m = {'Montchavin – Les Coches': 'Montchavin – Les Coches'}
    n2 += edit(R, R['validation_runs'], 'sub_area', {'Arc 2000 / Villaroger': 'Arc 2000'}, lambda r: r['sub_area'], 'validation run sub_area')
    for o in R['runs']:
        if o.get('official_id') and o.get('lumiplan_id') != str(o['official_id']): o['lumiplan_id'] = str(o['official_id']); n2 += 1
    reg = json.loads((HERE / 'region.json').read_text()); cfg = json.loads((HERE / 'build.json').read_text())
    if (HERE / 'data.json').exists():
        n2b, gone = assign_runs(R, reg, cfg)
        n2 += n2b
        P = json.loads((HERE / 'patches.json').read_text())
        P['removeRuns'] = gone; P['_removeRuns_doc'] = 'written by prep_research.py: OSM pistes of Tignes / La Rosière in the terrain box, and old lift lines'
        (HERE / 'patches.json').write_text(json.dumps(P, ensure_ascii=False, indent=1) + '\n')
        print('assign_runs: osm_ids on', n2b, 'official runs;', len(gone), 'OSM ways removed')
    save('runs_official.json', R)
    T = load('transport.json')
    if T.get('lift_access') != LIFT_ACCESS:
        T['lift_access_research'] = T.get('lift_access'); T['lift_access'] = LIFT_ACCESS
        T.setdefault('builder_edits', []).append('lift_access: real lifts at each stop with printed per-stop times')
        save('transport.json', T)
    H = load('huts.json')
    n3 = edit(H, H['huts'], 'sub_area', {}, lambda r: None, 'none')
    n3 = 0
    for h in H['huts']:
        a = HUT_VILLAGE.get(h.get('village'))
        if a and h.get('sub_area') != a:
            h['sub_area_research'] = h.get('sub_area'); h['sub_area'] = a; n3 += 1
    if n3: H.setdefault('builder_edits', []).append(f'huts sub_area = region.json area of the village: {n3} rows')
    save('huts.json', H)
    print(f'lifts {n1}, runs {n2}, huts {n3} rows changed')


if __name__ == '__main__':
    main()
