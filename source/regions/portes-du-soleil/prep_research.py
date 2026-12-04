"""Area Builder edits to Les Portes du Soleil's research files, so build_region.py can read them. Re-runnable (each edit
checks whether it is already done); every edit is listed in the file's builder_edits, and changed records keep the old
value beside the new one (<field>_research). confirm / confirm_note are never touched, and no number is added.

    python3 source/regions/portes-du-soleil/prep_research.py

Edits (3 Dec 2026):
  lifts_official.json
    osm_id on every lift with an OSM aerialway line, decided by hand from the build's cached Overpass reply (OSM name,
      type and position against the research's resort, sector and type; table OSM_ID below). Without it the pipeline
      matches by exact name only: the research writes "De Nyon", "Les Troncs", "Du Pleney", "Super", "Mont-Chéry gondola"
      where OSM has "Nyon", "Troncs Express", "Pléney", "Super-Morzine", "Mont Chéry", and several names occur in more
      than one place (OSM "Têtes" in Morzine and at Roc d'Enfer, "Lac" in Châtel, Abondance and Roc d'Enfer, "Stade" in
      Avoriaz, Les Gets and Châtel). Lifts left without one are not in OSM (or only as a magic carpet, which the map
      never draws): listed in NOTES.md.
    The two "Cubore" chairs (Ts3 Cubore Montriond, Ts3 Cubore Morzine) are two OSM chairs that meet at the Cubore top: the
      one from the north (Lindarets / Mossettes side, Montriond commune) is given to Cubore Montriond, the one from the
      south (Chavanette side) to Cubore Morzine. Marked "direction / assignment to check on the official map" in NOTES.
    name: five rows share a name with another row, and the app keys a lift's season and hours by its name, so the second
      lift would take the first one's dates. The three carpets get their feed names (Tapis de Nabor, Tapis Super-Châtel,
      Tapis de Pré la Joux); Champéry's 15 Mossettes and 11 Chapelle, whose bottom stations are in Les Crosets (OSM),
      become "Mossettes (Les Crosets)" and "Chapelle (Les Crosets)" (Avoriaz has a Mossettes chair and a Chapelle drag).
    type_letter of 18 Baby Planachaux: the research type is "gondola / cable car (unconfirmed)"; OSM way 49449610 is a
      rope tow named Babylift Planachaux. Drawn as a drag lift (s).
    sub_area of the Swiss lifts: the feed's page headings "Remontees Champery" / "Remontees Morgins" become the resort
      names "Champéry / Les Crosets" / "Morgins / Champoussin", the same as their runs (next file), so a lift and the runs
      under it share one sub-area (seasons, run numbers).
  runs_official.json
    sub_area of the Swiss runs: "Pistes Champery" / "Pistes Morgins" -> "Champéry / Les Crosets" / "Morgins / Champoussin".
    osm_ids (+ osm_ids_source) on official rows (assign_runs). The research names runs as the resort's live page does, OSM
      names them its own way: with or without the article ("Les Barmettes" / "Barmettes"), with the Swiss run number first
      ("15 Grand Conche"), "Piste A/Abeille" for Abeille, one way "Pré-la-Joux" where the list has Pré la Joux Supérieure,
      Intermédiaire and Inférieure, "Grand Conche" in three colours. build_region.py matches exact names only, so here each
      named OSM downhill way (scope.py's removals left out) goes to one official row, of a resort with a drawn lift within
      1.5 km of the way's top, by
        1. the Swiss run number at the start of the OSM name or in its ref (Champéry / Les Crosets numbers its runs), else
        2. the same name once accents, articles (le, la, les, l', de, du, des, d', aux), "piste", "variante" and "jonction",
           hyphens and spaces are ignored, else
        3. the same name without the part words (supérieure, intermédiaire, inférieure, partie haute / basse, haut, bas) and
           colour words (bleue, rouge, noire, verte, black), among rows of the OSM way's colour when there are several, else
        4. a near name (difflib ratio >= 0.8 on the names of step 3, at least 0.05 ahead of the next row, same colour).
      In steps 2 and 3 a row named "A - B" also answers to "A" (Tovassière - Morgins); where the rows found differ in colour,
      the ones of the OSM way's colour win (OSM "Crosets" in red goes to Les Crosets Rouge, not Les Crosets). Text in quotes
      in an OSM name is ignored.
      Several rows of the same name in one resort: the rows of the sector of the nearest lift. A name shared by a
      Supérieure / Intermédiaire / Inférieure (or Haut / Bas) set: the OSM ways of that name are split top-down by the
      height of their top station (highest to Supérieure); with fewer ways than rows, the upper rows get them and the rest
      stay unmatched. Sets told apart only by a number or letter (Huski 1 / 2, Corbeau A / B) can't be split this way: their
      ways keep the OSM name. Every decision is in checks/run_assign.txt. Heights: the build's hm.txt (run build.py once
      first; assign_runs is skipped without it).
"""
import json, pathlib, re, sys, math, base64, difflib, unicodedata, collections
HERE = pathlib.Path(__file__).resolve().parent
RS = HERE / 'research'
DATE = '3 Dec 2026'

SWISS = {'Remontees Champery': 'Champéry / Les Crosets', 'Pistes Champery': 'Champéry / Les Crosets',
         'Remontees Morgins': 'Morgins / Champoussin', 'Pistes Morgins': 'Morgins / Champoussin'}

# (resort, research name) -> OSM way id
OSM_ID = {
    # Avoriaz / Montriond
    ('Avoriaz / Montriond', 'Choucas'): 24916409, ('Avoriaz / Montriond', 'Fornet'): 24916410,
    ('Avoriaz / Montriond', 'Cubore Montriond'): 29285756, ('Avoriaz / Montriond', 'Cubore Morzine'): 29285752,
    ('Avoriaz / Montriond', 'Chavanette 1'): 30482077, ('Avoriaz / Montriond', 'Chavanette 2'): 24916408,
    ('Avoriaz / Montriond', 'Ardent'): 446569623, ('Avoriaz / Montriond', 'Lindarets'): 24916417,
    ('Avoriaz / Montriond', 'Mossettes'): 8216510, ('Avoriaz / Montriond', 'Brochaux'): 30170411,
    ('Avoriaz / Montriond', 'Cases'): 750062609, ('Avoriaz / Montriond', 'Chaux Fleurie'): 24916433,
    ('Avoriaz / Montriond', 'Lechere'): 29287970, ('Avoriaz / Montriond', 'Prolays'): 8215733,
    ('Avoriaz / Montriond', 'Barmettes'): 317027261, ('Avoriaz / Montriond', 'Super'): 53165460,
    ('Avoriaz / Montriond', 'Zore'): 30352096, ('Avoriaz / Montriond', 'Proclou'): 24916421,
    ('Avoriaz / Montriond', 'Seraussaix'): 24916420, ('Avoriaz / Montriond', 'Baron'): 30351719,
    ('Avoriaz / Montriond', 'Plateau'): 30610172, ('Avoriaz / Montriond', 'Tour'): 29287623,
    ('Avoriaz / Montriond', 'Chapelle'): 30353221, ('Avoriaz / Montriond', 'Des Trashers'): 30353553,
    ('Avoriaz / Montriond', 'Dromonts 1'): 317027129, ('Avoriaz / Montriond', 'Dromonts 2'): 30685905,
    ('Avoriaz / Montriond', 'Ecoles 1'): 30353157, ('Avoriaz / Montriond', 'Ecoles 2'): 317027023,
    ('Avoriaz / Montriond', 'Prodains'): 362159135, ('Avoriaz / Montriond', 'Prodains 3S'): 225288644,
    ('Avoriaz / Montriond', 'Lac-Intrets'): 1183443459, ('Avoriaz / Montriond', 'Grandes Combes'): 24916425,
    ('Avoriaz / Montriond', 'Stade'): 24916412, ('Avoriaz / Montriond', 'Arare 2'): 750062606,
    ('Avoriaz / Montriond', 'Arare1'): 317027562,
    # Morzine
    ('Morzine', 'De Nyon'): 32425248, ('Morzine', 'Les Troncs'): 771016803, ('Morzine', 'Des Raverettes'): 32312982,
    ('Morzine', 'Du Pré Favre'): 32425250, ('Morzine', 'Pointe de Nyon'): 96366493, ('Morzine', 'Du Poireau 1'): 280176511,
    ('Morzine', 'Du Poireau 2'): 280176510, ('Morzine', 'Du Pleney'): 30752181, ('Morzine', 'De Nabor'): 286275367,
    ('Morzine', 'Des Fys'): 32310365, ('Morzine', 'Des Mouilles'): 30751809, ('Morzine', 'Belvédère'): 30626081,
    ('Morzine', 'De la Crusaz'): 30627383, ('Morzine', 'Bouchet'): 295651443, ('Morzine', 'Mas Verjus'): 295651444,
    ('Morzine', 'Chamossière'): 32344730, ('Morzine', 'Les Têtes'): 32310310,
    # Les Gets (Grains d'Or Express: no OSM line of that name)
    ('Les Gets', 'Chavannes'): 49511429, ('Les Gets', 'Chavannes Express'): 49511430, ('Les Gets', 'Nauchets Express'): 32344719,
    ('Les Gets', 'Ranfoilly Express'): 30960128, ('Les Gets', 'La Croix'): 49532861, ('Les Gets', 'Perrières Express'): 53183221,
    ('Les Gets', 'Rosta'): 30749534, ('Les Gets', 'Mont-Chéry gondola'): 49511436,
    # Châtel (De Covagnys: not in OSM; OSM "Petit Covagny" is an Abondance drag)
    ('Châtel', 'Super-Châtel'): 24898714, ('Châtel', 'Morclan'): 24898711, ('Châtel', 'Portes du Soleil'): 325533218,
    ('Châtel', 'Conche'): 1075520907, ('Châtel', 'Chalet Neuf 1'): 24899026, ('Châtel', 'Chalet Neuf 2'): 332980818,
    ('Châtel', 'Chermeu'): 24898738, ('Châtel', 'Des Bossons'): 24898717, ('Châtel', 'Des Coqs 1'): 24898715,
    ('Châtel', 'Des Coqs 2'): 149425684, ('Châtel', 'Des Coquelets'): 317029559, ('Châtel', 'Des Debutants'): 317029539,
    ('Châtel', 'Des Poussinets'): 317029538, ('Châtel', 'Des Poussins'): 317029540, ('Châtel', 'Du Lac'): 1019585580,
    ('Châtel', 'Pre de la Vieille'): 317312454, ('Châtel', 'Du Linga'): 1010800534, ('Châtel', "De l'Echo Alpin"): 30749922,
    ('Châtel', 'Gabelou'): 325533365, ('Châtel', 'Les Combes'): 24916937, ('Châtel', 'Du Stade'): 1553224788,
    ('Châtel', 'De Barbossine'): 24898730, ('Châtel', 'Petit-Châtel'): 29289470, ('Châtel', 'Des Contrebandiers'): 31770801,
    ('Châtel', 'Du Douanier'): 800472190, ('Châtel', 'Tour de Don'): 24898731, ('Châtel', 'De Chaux Longe'): 31770800,
    ('Châtel', 'Onnaz'): 31770799, ('Châtel', 'Chaux des Rosées'): 8215798, ('Châtel', 'De Cornebois'): 30627272,
    ('Châtel', 'De Pré la Joux'): 29288817, ('Châtel', 'Des Rochassons'): 8215843, ('Châtel', 'De Pierre Longue'): 1009693206,
    ('Châtel', 'Du Queyset'): 30720552, ('Châtel', 'Du Rubis'): 29288813,
    # La Chapelle-d'Abondance
    ("La Chapelle-d'Abondance", 'La Panthiaz'): 31770794, ("La Chapelle-d'Abondance", 'De Braitaz'): 35881681,
    ("La Chapelle-d'Abondance", 'Cret-Beni'): 31349026, ("La Chapelle-d'Abondance", 'Les Fontaines'): 31738076,
    ("La Chapelle-d'Abondance", 'La Combe'): 31738075, ("La Chapelle-d'Abondance", 'Le Bambi'): 31349047,
    ("La Chapelle-d'Abondance", 'Le Dahu'): 317444742, ("La Chapelle-d'Abondance", 'Les Pres 1'): 31349049,
    ("La Chapelle-d'Abondance", 'Les Pres 2'): 31349048,
    # Champéry / Les Crosets (3 Lechereuse and Kids Club: not in OSM)
    ('Champéry / Les Crosets', 'Champery-Croix de Culet'): 8216335, ('Champéry / Les Crosets', 'Baby Planachaux'): 49449610,
    ('Champéry / Les Crosets', 'Crosets'): 8215532, ('Champéry / Les Crosets', 'Pauvre Conche'): 8215584,
    ('Champéry / Les Crosets', 'Grand Conche'): 8216408, ('Champéry / Les Crosets', 'Mossettes (Les Crosets)'): 8215671,
    ('Champéry / Les Crosets', 'Chavanette'): 24916407, ('Champéry / Les Crosets', 'Grand Paradis'): 24900087,
    ('Champéry / Les Crosets', 'Planachaux'): 8216398, ('Champéry / Les Crosets', 'Ripaille 1'): 8215630,
    ('Champéry / Les Crosets', 'Ripaille 2'): 8216568, ('Champéry / Les Crosets', 'Chapelle (Les Crosets)'): 333170100,
    ('Champéry / Les Crosets', 'Cubore'): 29283989, ('Champéry / Les Crosets', 'Marcheuson'): 8216350,
    ('Champéry / Les Crosets', 'Hameau'): 29283986,
    # Morgins / Champoussin (52 Fil Neige and 64 Mini-Gourtet: not in OSM)
    ('Morgins / Champoussin', 'Morgins'): 8215989, ('Morgins / Champoussin', "Pointe de l'au"): 327582927,
    ('Morgins / Champoussin', 'Aiguille des Champeys'): 8216151, ('Morgins / Champoussin', 'Chaux'): 8216054,
    ('Morgins / Champoussin', 'Bochasses'): 198298433, ('Morgins / Champoussin', 'Corbeau'): 24898742,
    ('Morgins / Champoussin', 'Gueilly'): 49397555, ('Morgins / Champoussin', 'Champey'): 8216644,
    ('Morgins / Champoussin', 'Derriere-Pertuis'): 24899599, ('Morgins / Champoussin', 'Sepaya I'): 24899602,
    ('Morgins / Champoussin', 'Sepaya Ii'): 197938604, ('Morgins / Champoussin', 'Gourtet'): 327585052,
    ('Morgins / Champoussin', 'La Truche'): 327582926, ('Morgins / Champoussin', 'Ecottis'): 24898743,
    ('Morgins / Champoussin', 'Geant'): 151647586, ('Morgins / Champoussin', 'Culet'): 332976755,
    ('Morgins / Champoussin', 'Snowly I'): 332978785,
}
# (resort, research name, research type letter) -> new name
RENAME = {('Morzine', 'De Nabor', 's'): 'Tapis de Nabor', ('Châtel', 'Super-Châtel', 's'): 'Tapis Super-Châtel',
          ('Châtel', 'De Pré la Joux', 's'): 'Tapis de Pré la Joux',
          ('Champéry / Les Crosets', 'Mossettes', 'c'): 'Mossettes (Les Crosets)',
          ('Champéry / Les Crosets', 'Chapelle', 's'): 'Chapelle (Les Crosets)'}


def load(f): return json.loads((RS / f).read_text())


def save(f, d): (RS / f).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')


def note(d, text):
    be = d.setdefault('builder_edits', [])
    if text not in be: be.append(text)


def keep_old(o, k, v):
    """set o[k] = v, keeping the research value once as <k>_research"""
    if o.get(k) == v: return False
    o.setdefault(f'{k}_research', o.get(k)); o[k] = v; return True


ART = {'le', 'la', 'les', 'l', 'de', 'du', 'des', 'd', 'aux', 'au', 'piste', 'variante', 'jonction'}
PART = {'superieure': 0, 'superieur': 0, 'haut': 0, 'haute': 0, 'intermediaire': 1, 'inferieure': 2, 'inferieur': 2, 'bas': 2, 'basse': 2}
COLW = {'bleue': 'blue', 'bleu': 'blue', 'rouge': 'red', 'noire': 'black', 'noir': 'black', 'black': 'black', 'verte': 'green', 'vert': 'green'}
DIFF = {'novice': 'green', 'easy': 'blue', 'intermediate': 'red', 'advanced': 'black', 'expert': 'black', 'extreme': 'black'}


def toks(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return [t for t in re.split(r"[^a-z0-9]+", s) if t and t not in ART]


def parse(name):
    """-> (full key, base key without part / colour words, part rank or None, colour word or None)"""
    t = toks(name); full = ''.join(t)
    part = None
    if t and t[-1] in PART: part = PART[t[-1]]; t = t[:-1]
    if t and t[-1] == 'partie': t = t[:-1]
    col = next((COLW[x] for x in t if x in COLW), None)
    base = ''.join(x for x in t if x not in COLW)
    return full, base, part, col


def assign_runs(R, L, log):
    sys.path.insert(0, str(HERE.parent.parent / 'pipeline')); sys.path.insert(0, str(HERE))
    import build as W
    W.setup()
    from regionkit.fetch import overpass, OSM
    from regionkit.geo import Frame, Terrain, poly_dist
    import numpy as np
    reg = json.loads((HERE / 'region.json').read_text()); cfg = json.loads((HERE / 'build.json').read_text())
    if not (HERE / 'hm.txt').exists() or not (HERE / 'data.json').exists():
        print('assign_runs: no hm.txt / data.json yet: run build.py first'); return 0
    data = json.loads((HERE / 'data.json').read_text()); g = data['grid']
    fr = Frame(reg, cfg['step'])
    assert (fr.nx, fr.ny) == (g['nx'], g['ny']), 'grid changed since the last build: run build.py first'
    H = np.frombuffer(base64.b64decode((HERE / 'hm.txt').read_text()), '<u2').reshape(fr.ny, fr.nx) / 10 + reg['hBase']
    ter = Terrain(fr, H)
    bb = reg['bbox']
    q = (f'[out:json][timeout:240][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];'
         '(way["piste:type"];relation["piste:type"];way["aerialway"];node["natural"="peak"]["name"];'
         f'way["highway"~"^({"|".join(cfg.get("roadClasses", ["trunk", "primary", "secondary", "tertiary"]))})$"];);(._;>;);out body qt;')
    osm = OSM(overpass(q, 'portes-du-soleil-ski')[0])
    gone = {r['osm'] for r in json.loads((HERE / 'patches.json').read_text()).get('removeRuns', []) if 'osm' in r}
    area_of = {s['name']: s['area'] for s in reg['subAreas']}
    lifts = [(o['resort'], o['sub_area'], [fr.xy(*c) for c in osm.coords(osm.ways[o['osm_id']])]) for o in L['lifts'] if o.get('osm_id') in osm.ways]
    rows = [r for r in R['runs'] if r.get('status') == 'current']
    for r in rows:
        r.pop('osm_ids', None); r.pop('osm_ids_source', None)
        r['_k'] = parse(r['name']); r['_alt'] = parse(r['name'].split(' - ')[0])[1] if ' - ' in r['name'] else None
    ways = []
    for w in osm.ways.values():
        t = w['tags']
        if t.get('piste:type') != 'downhill' or w['id'] in gone or t.get('area') == 'yes': continue
        if t.get('piste:difficulty') == 'freeride' or t.get('piste:grooming') == 'backcountry': continue
        nm = (t.get('name') or t.get('piste:name') or '').strip()
        c = [fr.xy(*p) for p in osm.coords(w) if fr.inside(*p, 30)]
        if len(c) < 2: continue
        h0, h1 = ter.at_xy(*c[0]), ter.at_xy(*c[-1])
        top = c[0] if h0 >= h1 else c[-1]
        m = re.match(r'^\s*(\d{1,2})\b\s*(.*)$', nm)
        num = m.group(1) if m else (str(t.get('piste:ref') or t.get('ref') or '').strip() or None)
        if m: nm = m.group(2)
        if '/' in nm: nm = nm.split('/', 1)[1]          # "Piste A/Abeille"
        nm = re.sub(r'"[^"]*"', '', nm).strip()          # 'Ombriuex "le lard"'
        if not nm and not num: continue
        near = sorted((min(poly_dist(top, P), math.dist(top, P[-1])), res, sec) for res, sec, P in lifts)
        ress = {res for d, res, sec in near if d <= 1500}
        ways.append(dict(id=w['id'], n=nm, osm_n=t.get('name'), num=num, col=DIFF.get(t.get('piste:difficulty')), top=max(h0, h1),
                         res=ress, sec=near[0][2] if near else None, k=parse(nm) if nm else None))
    pick = {}                                       # way id -> (row, how)
    groups = collections.defaultdict(list)          # tuple(row ids) -> [way]
    unmatched = []
    for w in sorted(ways, key=lambda w: w['id']):
        cand = [r for r in rows if r['resort'] in w['res']]
        if w['num'] and 'Champéry / Les Crosets' in w['res']:
            hit = [r for r in cand if r['resort'] == 'Champéry / Les Crosets' and str(r.get('no') or '') == w['num']]
            if len(hit) == 1: pick[w['id']] = (hit[0], 'number'); continue
        if not w['k']: unmatched.append((w, 'number only, no row')); continue
        full, base, part, col = w['k']
        A = [r for r in cand if r['_k'][0] == full]
        B = [r for r in cand if r not in A and (r['_k'][1] == base or r['_alt'] == base) and (col is None or r['_k'][3] in (None, col))]
        hit, how = A + B, ('name' if A else 'name without part / colour words')
        oc = w['col']                                # the OSM way's colour (col is a colour word in its name)
        if oc and len({r['colour'] for r in hit}) > 1 and any(r['colour'] == oc for r in hit):
            hit = [r for r in hit if r['colour'] == oc]; how = ('name' if hit[0] in A else 'name without part / colour words') + ', OSM colour'
        if not hit and len(base) >= 4:
            sc = sorted(((difflib.SequenceMatcher(None, base, r['_k'][1]).ratio(), i) for i, r in enumerate(cand)), reverse=True)
            if sc and sc[0][0] >= .8:
                b0 = cand[sc[0][1]]
                best = [cand[i] for s_, i in sc if s_ >= sc[0][0] - .05]
                if all(b['_k'][1] == b0['_k'][1] for b in best) and oc and any(b['colour'] == oc for b in best):
                    hit = [b for b in best if b['colour'] == oc]; how = f'near name ({sc[0][0]:.2f}), same colour'
        if not hit: unmatched.append((w, 'no row of that name')); continue
        if len(hit) > 1 and w['col']:
            same = [r for r in hit if r['colour'] == w['col']]
            hit = same or hit
        if len(hit) > 1:
            fulls = {r['_k'][0] for r in hit}
            if len(fulls) < len(hit):               # the same name in two sectors: the nearest lift's sector
                same = [r for r in hit if r['sub_area'] == w['sec']]
                hit = same or hit
        if len(hit) == 1: pick[w['id']] = (hit[0], how); continue
        if all(r['_k'][2] is not None for r in hit) and len({r['_k'][2] for r in hit}) == len(hit):
            groups[tuple(id(r) for r in hit)].append((w, hit, how)); continue
        unmatched.append((w, 'rows not told apart: ' + ' / '.join(r['name'] for r in hit)))
    for key, items in groups.items():
        hit = sorted(items[0][1], key=lambda r: r['_k'][2])
        ws = sorted(items, key=lambda x: -x[0]['top'])
        n, k = len(ws), len(hit)
        for i, (w, _, how) in enumerate(ws):
            j = min(k - 1, i * k // n) if n >= k else i
            pick[w['id']] = (hit[j], how + f'; set of {k} split by height ({n} ways)')
    for wid, (r, how) in pick.items(): r.setdefault('osm_ids', []).append(wid)
    for r in rows:
        r.pop('_k'); r.pop('_alt')
        if r.get('osm_ids'):
            r['osm_ids'].sort(); r['osm_ids_source'] = f'Area Builder {DATE}, assign_runs in prep_research.py (checks/run_assign.txt)'
    byid = {w['id']: w for w in ways}
    out = [f'assign_runs, {DATE}: {len(ways)} named OSM downhill ways (after scope.py); {len(pick)} given to an official row, '
           f'{len(unmatched)} keep their OSM name. {sum(1 for r in rows if r.get("osm_ids"))} of {len(rows)} official rows have OSM ways.', '']
    for wid, (r, how) in sorted(pick.items(), key=lambda x: (x[1][0]['resort'], x[1][0]['name'], x[0])):
        w = byid[wid]
        out.append(f"{r['resort']} | {r['name']} ({r['colour']}) <- OSM {wid} '{w['osm_n']}' ({w['col']}, top {w['top']:.0f} m): {how}")
    out += ['', 'Kept with their OSM name:']
    for w, why in sorted(unmatched, key=lambda x: (sorted(x[0]['res']), x[0]['osm_n'] or '')):
        out.append(f"OSM {w['id']} '{w['osm_n']}' ({w['col']}; near {', '.join(sorted(w['res'])) or 'no drawn lift'}): {why}")
    out += ['', 'Official rows with no OSM way:'] + [f"{r['resort']} | {r['sub_area']} | {r['name']} ({r['colour']})" for r in rows if not r.get('osm_ids')]
    (HERE / 'checks/run_assign.txt').write_text('\n'.join(out) + '\n')
    log.append(out[0])
    return len(pick)


def ride_down(L):
    """rideDown on lifts whose OSM way says oneway=no (ridden both ways: the valley gondolas, the Chavanette chair, the Châtel
    village chairs). The app then routes them top -> bottom too, as Livigno's Carosello 3000. Re-runnable: earlier
    builder-set flags are cleared first; a researcher's own rideDown is left alone."""
    sys.path.insert(0, str(HERE.parent.parent / 'pipeline')); sys.path.insert(0, str(HERE))
    import build as W
    W.setup()
    from regionkit.fetch import overpass, OSM
    reg = json.loads((HERE / 'region.json').read_text()); cfg = json.loads((HERE / 'build.json').read_text()); bb = reg['bbox']
    q = (f'[out:json][timeout:240][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];'
         '(way["piste:type"];relation["piste:type"];way["aerialway"];node["natural"="peak"]["name"];'
         f'way["highway"~"^({"|".join(cfg.get("roadClasses", ["trunk", "primary", "secondary", "tertiary"]))})$"];);(._;>;);out body qt;')
    osm = OSM(overpass(q, 'portes-du-soleil-ski')[0])
    n = []
    for o in L['lifts']:
        if str(o.get('rideDown_source', '')).startswith('OpenStreetMap'):
            for k in ('rideDown', 'rideDown_source', 'rideDown_note'): o.pop(k, None)
        w = osm.ways.get(o.get('osm_id'))
        if w and w['tags'].get('oneway') == 'no' and 'rideDown' not in o:
            o['rideDown'] = True
            o['rideDown_source'] = f"OpenStreetMap way {w['id']}: oneway=no (ridden both ways)"
            o['rideDown_note'] = f'Area Builder {DATE} (prep_research.py ride_down): routing may ride it down; not on the official list, confirm on the lift company page.'
            n.append(o['name'])
    return n


def main():
    L = load('lifts_official.json'); n = dict(rename=0, osm=0, sub=0, type=0)
    for o in L['lifts']:
        new = RENAME.get((o['resort'], o.get('name_research', o['name']), o['type_letter_research'] if 'type_letter_research' in o else o['type_letter']))
        if new and keep_old(o, 'name', new): n['rename'] += 1
        if o['sub_area'] in SWISS and keep_old(o, 'sub_area', SWISS[o['sub_area']]): n['sub'] += 1
        if o['resort'] == 'Champéry / Les Crosets' and o['name'] == 'Baby Planachaux' and keep_old(o, 'type_letter', 's'):
            o['type_letter_note'] = 'OSM way 49449610 is a rope tow named Babylift Planachaux; the research type was marked unconfirmed'; n['type'] += 1
        i = OSM_ID.get((o['resort'], o['name']))
        if i and o.get('osm_id') != i:
            o['osm_id'] = i; o['osm_id_source'] = f'Area Builder {DATE}, by hand from OSM name, type and position (prep_research.py)'; n['osm'] += 1
    used = [(o['resort'], o['name']) for o in L['lifts'] if o.get('osm_id')]
    assert len(used) == len(OSM_ID), sorted(set(OSM_ID) - set(used))
    assert len({o['osm_id'] for o in L['lifts'] if o.get('osm_id')}) == len(used), 'an OSM way given to two lifts'
    rd = ride_down(L)
    names = [o['name'] for o in L['lifts']]
    assert len(names) == len(set(names)), [x for x in names if names.count(x) > 1]
    note(L, f'{DATE}, Area Builder (prep_research.py): osm_id (+ osm_id_source) on {len(OSM_ID)} lifts; names of five rows that '
            'shared a name made unique (name_research keeps the old one); 18 Baby Planachaux type_letter g -> s from OSM '
            '(type_letter_research); Swiss sub_area "Remontees Champery" / "Remontees Morgins" -> the resort names (sub_area_research).')
    if rd: note(L, f'{DATE}, Area Builder (prep_research.py ride_down): rideDown (+ rideDown_source, rideDown_note) on {len(rd)} lifts whose OSM way is oneway=no: {", ".join(rd)}.')
    save('lifts_official.json', L)
    R = load('runs_official.json'); nr = 0
    for o in R['runs']:
        if o['sub_area'] in SWISS and keep_old(o, 'sub_area', SWISS[o['sub_area']]): nr += 1
    log = []
    na = assign_runs(R, L, log)
    if na: note(R, f'{DATE}, Area Builder (prep_research.py): osm_ids (+ osm_ids_source) on official rows from the OSM names (assign_runs; checks/run_assign.txt).')
    note(R, f'{DATE}, Area Builder (prep_research.py): Swiss sub_area "Pistes Champery" / "Pistes Morgins" -> the resort names '
            '"Champéry / Les Crosets" / "Morgins / Champoussin" (sub_area_research keeps the feed heading).')
    save('runs_official.json', R)
    print('lifts', n, 'of', len(L['lifts']), '| runs sub_area changed', nr, '|', *log)


main()
