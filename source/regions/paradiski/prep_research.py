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
import json, pathlib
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
    ('Glaciers 1 - vers Live 3000', 'Glacier / Live 3000'): (1187199368, 'OSM "Glaciers 1"'),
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


def main():
    L = load('lifts_official.json')
    n1 = edit(L, L['lifts'], 'sub_area', LIFT_AREA, lambda r: r['sub_area'], 'sub_area names -> region.json areas')
    n1 += assign_osm(L)
    save('lifts_official.json', L)
    R = load('runs_official.json')
    n2 = edit(R, R['runs'] + R['parks'] + R['validation_runs'], 'sub_area', RUN_AREA, lambda r: r['sub_area'], 'sub_area names -> region.json areas')
    m = {'Montchavin – Les Coches': 'Montchavin – Les Coches'}
    n2 += edit(R, R['validation_runs'], 'sub_area', {'Arc 2000 / Villaroger': 'Arc 2000'}, lambda r: r['sub_area'], 'validation run sub_area')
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
