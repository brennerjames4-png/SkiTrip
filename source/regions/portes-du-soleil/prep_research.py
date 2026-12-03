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
"""
import json, pathlib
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
    names = [o['name'] for o in L['lifts']]
    assert len(names) == len(set(names)), [x for x in names if names.count(x) > 1]
    note(L, f'{DATE}, Area Builder (prep_research.py): osm_id (+ osm_id_source) on {len(OSM_ID)} lifts; names of five rows that '
            'shared a name made unique (name_research keeps the old one); 18 Baby Planachaux type_letter g -> s from OSM '
            '(type_letter_research); Swiss sub_area "Remontees Champery" / "Remontees Morgins" -> the resort names (sub_area_research).')
    save('lifts_official.json', L)
    R = load('runs_official.json'); nr = 0
    for o in R['runs']:
        if o['sub_area'] in SWISS and keep_old(o, 'sub_area', SWISS[o['sub_area']]): nr += 1
    note(R, f'{DATE}, Area Builder (prep_research.py): Swiss sub_area "Pistes Champery" / "Pistes Morgins" -> the resort names '
            '"Champéry / Les Crosets" / "Morgins / Champoussin" (sub_area_research keeps the feed heading).')
    save('runs_official.json', R)
    print('lifts', n, 'of', len(L['lifts']), '| runs sub_area changed', nr)


main()
