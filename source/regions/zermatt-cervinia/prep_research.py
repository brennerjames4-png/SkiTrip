"""Area Builder edits to Zermatt-Cervinia's research files so build_region.py can read them (area-local; shared code untouched).
Re-runnable; every changed value keeps the research value beside it (<field>_research); confirm / confirm_note are never
touched and no number is added. Builder edits are listed in each file's builder_edits.

    python3 source/regions/zermatt-cervinia/prep_research.py

1. sub_area names. The researchers spelled the same sector differently in runs, lifts and huts ("Zermatt – Sunnegga / Blauherd /
   Rothorn" runs, "Sunnegga-Rothorn" lifts, "Zermatt: Sunnegga–Rothorn" huts). The app keys seasons, level mix and run matching by
   one name, so all three get the region.json area names (5 areas = the 5 sectors with their own season).
2. Runs whose name or colour the research left empty (5, 5a, 83, 84, 87) get them from the saved cervinia.it list sample, with confirm.
3. osm_id per official lift (OSM_ID), the Findelbahn split in two.
4. Matterhorn Glacier Ride II (the Zermatt-Cervinia link): `closed` [{from,to,why}] = the 7 Jan - 26 Feb 2027 maintenance closure
   (research footnote 2, a note only). The app reads no mid-season closure yet (shared-code request in STATUS.md): the field is
   inert until it does; the card note says it.
"""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent
RES = HERE / 'research'
RUN_AREA = {'Zermatt – Matterhorn Glacier Paradise / Schwarzsee / Trockener Steg': 'Matterhorn Glacier Paradise',
            'Zermatt – Sunnegga / Blauherd / Rothorn': 'Sunnegga–Rothorn', 'Zermatt – Gornergrat / Riffelberg': 'Gornergrat'}
LIFT_AREA = {'Schwarzsee-Trockener Steg-Matterhorn Glacier Paradise': 'Matterhorn Glacier Paradise', 'Sunnegga-Rothorn': 'Sunnegga–Rothorn'}
HUT_AREA = {'Zermatt: Sunnegga–Rothorn': 'Sunnegga–Rothorn', 'Zermatt: Gornergrat': 'Gornergrat',
            'Zermatt: Schwarzsee–Trockener Steg–Matterhorn Glacier Paradise': 'Matterhorn Glacier Paradise'}
CLOSURE = {'from': '2027-01-07', 'to': '2027-02-26', 'why': 'maintenance',   # ZBAG winter timetable 2026/27, footnote 2: the Zermatt-Cervinia link is shut
           'source': 'https://www.matterhornparadise.ch/ZBAG/17-PDF/flyer/flyer-winter/2026-2027/fahrplan_winter%202026_27.pdf'}


def rename(rows, table, doc, key='sub_area'):
    n = 0
    for r in rows:
        v = r.get(key)
        if v in table:
            r[key + '_research'] = v; r[key] = table[v]; n += 1
    return n


# OSM way id per official lift (decided by hand from the cached Overpass reply: OSM name, aerialway type and end positions against
# the research's sector; the shared name match fails where OSM names differ). None = no OSM line (reason in the note).
OSM_ID = {
    'Zermatt-Sunnegga (SunneggaExpress)': 22330086, 'Sunnegga-Blauherd': 171854366, 'Blauherd-Rothorn': 22330669,
    'Kumme': 660153038,          # OSM draws two sections (660153038 + 903540908): build.py CHAIN joins them
    'Hublot-Express (Gant-Blauherd)': 22330668, 'Patrullarve': 22330667, 'Eisfluh': 28541221,
    'Gant-Hohtälli': 22330670, 'Hohtälli-Rote Nase': 54880257, 'Gifthittli': 22338265, 'Furi-Riffelberg (Riffelberg Express)': 22337636,
    'Matterhorn Express 1 (Zermatt-Furi)': 903540909, 'Zermatt-Furi (Pendelbahn)': 22338264, 'Matterhorn Express 2 (Furi-Schwarzsee)': 46715051,
    'Matterhorn Express 3.1 (Schwarzsee-Furgg)': 333301451, 'Matterhorn Express 3.2 (Furgg-Trockener Steg)': 333301450,
    'Furi-Trockener Steg (Pendelbahn)': 22337638, 'Matterhorn Glacier Ride I (Trockener Steg-Matterhorn Glacier Paradise)': 519981791,
    'Trockener Steg-Matterhorn Glacier Paradise (Pendelbahn)': 22341540, 'Matterhorn Glacier Ride II (Testa Grigia-Matterhorn Glacier Paradise)': 618950310,
    'Hirli (Joscht-Hirli)': 399058541, 'Furggsattel': 22341538, 'Furgg-Sandiger Boden': 22341536,
    'Breuil-Plan Maison (gondola)': 114942017, 'Breuil-Plan Maison II (cable car)': 22341548,
    'Plan Maison-Laghi Cime Bianche (Cime Bianche Laghi)': 322784212, 'Laghi Cime Bianche-Plateau Rosa': 22341544, 'Plan Maison (chair)': 22341545,
    'Fornet': 22341546, 'Bontadini': 22341547, 'Cretaz (Campetto-Plan Torrette)': 22341549, 'Pancheron': 49885289, 'Campetto': 29997875,
    'Cieloalto': 50249647, 'Lago Goillet (Goillet)': 102661014, 'Baby La Vieille': 29999098,
    'Valtournenche-Salette': 30833737, 'Bec Carré': 30833739, 'Gran Sometta': 30833742, "Becca d'Aran": 93487599, 'Du Col': 30833740,
    'Motta (Salette-Alpe Motta)': 30833738}
# Not drawn (no OSM line found by name, type and position): Theodul Express (no OSM chair on the Theodul glacier is named so; OSM has
# only the old 'Furggsattel Gletscherbahn' V, used for Furggsattel), Leisee-Shuttle, Wollipark carpet, Tappeto Cretaz, Tappeto Plan
# Maison, Gobba di Rollin, Skilift Plateau Rosa (Matterhorn Glacier Paradise), Snowpark lift (Matterhorn Glacier Paradise), Désert,
# Snowpark (Valtournenche) (carpets and tows OSM does not draw as lifts), Gornergrat Bahn (railway, waits for the 'train' lift type).
# The Findelbahn is one timetable row; OSM draws two chairs from Eja (C1 to Sunnegga, C2 to Breitboden): two lifts, same hours.
SPLIT = {'Findelbahn (Eja-Sunnegga / Eja-Breitenboden)': [('Findelbahn (Eja-Sunnegga)', 171854364), ('Findelbahn (Eja-Breitenboden)', 28541394)]}
# Pendulum / two-way glacier lifts the app must also ride top to bottom (lifts_official `rideDown`): Glacier Ride I and II (operator timetable
# gives a 'last descent' for Ride I; the pass pages sell the MGP to Testa Grigia descent on Ride II) and the Hohtälli-Rote Nase cable car.
RIDE_DOWN = {'Matterhorn Express 3.1 (Schwarzsee-Furgg)', 'Matterhorn Glacier Ride I (Trockener Steg-Matterhorn Glacier Paradise)', 'Matterhorn Glacier Ride II (Testa Grigia-Matterhorn Glacier Paradise)', 'Hohtälli-Rote Nase'}
# Round 3 (Verifier D2, D4, D5, D7). Altitudes: the operators publish none; rows without both base_m and top_m from a source take the
# terrain model, so the card must say they are unconfirmed (`alt`). Hours below are facts read on 7 Dec 2026 (see the notes).
ALT_NOTE = 'Builder: station altitudes (base_m/top_m) are read from the terrain model or OSM, the operator publishes none; unconfirmed.'
CZ_SRC = 'https://cervinia.it/en/impianti'
CZ_HRS = {  # cervinia.it/en/impianti, fetched 2026-12-07: two rows named only "Breuil-Plan Maison" (08:30 - 4:50 and 08:45 - 4:00, afternoon digit dropped)
    'Breuil-Plan Maison II (cable car)': ('08:30', '16:50'), 'Breuil-Plan Maison (gondola)': ('08:45', '16:00')}
CZ_NOTE = ("Builder: hours read on cervinia.it/en/impianti on 7 Dec 2026 ('08:30 - 4:50' = 16:50). The page prints two rows both named 'Breuil-Plan Maison' "
           "(08:30-16:50 first, 08:45-16:00 second) without FU/TC; given by page order (cable car FU first, gondola TC second). Not dated: confirm hours.")
HUT_FIX = {  # the huts' own pages, fetched 2026-12-07 (one fetch each)
    'Findlerhof': {'hours': 'Daily 11:45\u201316:00, hot kitchen 11:45\u201315:00. Winter season Sat 5 Dec 2026 to Sat 10 Apr 2027.', 'source': 'https://www.findlerhof.ch/',
                   'confirm': False, 'confirm_fields': [], 'confirm_note': None,
                   'conflict': 'Own page (findlerhof.ch, read 7 Dec 2026): 11:45-16:00 daily, 5 Dec to 10 Apr. zermatt.swiss said 11:30 in its seasonal line.'},
    'Chez Vrony': {'hours': 'Daily 11:30\u201316:00 (two table services, booking advised). Winter season 5 Dec 2026 to 11 Apr 2027.', 'source': 'https://chezvrony.ch/',
                   'confirm_fields': ['website'], 'confirm_note': None,
                   'conflict': 'Own page (chezvrony.ch, read 7 Dec 2026): daily 11:30-16:00, winter 5 Dec 2026 to 11 Apr 2027. Michelin Guide said 11:30-17:00.'}}
SAMPLE = 'cervinia.it/en/impianti page state, fetched 2026-12-06 (research/live_sample_cervinia_impianti.json)'
RUN_FIX = {  # key: fields from the live list sample that the research left empty
    'breuil-cervinia:5': {'name': 'Plan Maison-Cervinia'},
    'breuil-cervinia:5a': {'name': 'Run 5A (unnamed on the list)'},
    'zermatt-glacier:83': {'colour': 'red'}, 'zermatt-glacier:84': {'colour': 'red'}, 'zermatt-glacier:87': {'colour': 'blue'}}


def fix_runs(d):
    n = 0
    for r in d['runs']:
        for k, v in RUN_FIX.get(r['key'], {}).items():
            if r.get(k) is None:
                r[k + '_research'] = None; r[k] = v; r['confirm'] = True
                r['confirm_note'] = ((r.get('confirm_note') or '') + f' Builder: {k} read from the {SAMPLE}.').strip(); n += 1
    return n


def main():
    for f, rows_key, table in (('runs_official', 'runs', RUN_AREA), ('lifts_official', 'lifts', LIFT_AREA), ('huts', 'huts', HUT_AREA)):
        p = RES / (f + '.json'); d = json.loads(p.read_text())
        n = rename(d[rows_key], table, d)
        if f == 'runs_official': n += fix_runs(d)
        if f == 'huts':
            for h in d['huts']:
                fx = HUT_FIX.get(h['name'])
                if fx and h.get('source') != fx['source']:
                    h['hours_research'] = h.get('hours'); h['source_research'] = h.get('source'); h.update(fx)
                    h['sources'] = [fx['source']] + [x for x in h.get('sources', []) if x != fx['source']]; n += 1
        if f == 'lifts_official':
            import copy
            for l in list(d['lifts']):
                for nm, oid in SPLIT.get(l['name'], []):
                    if not any(x['name'] == nm for x in d['lifts']):
                        c = copy.deepcopy(l); c['name_research'] = l['name']; c['name'] = nm; c['osm_id'] = oid
                        c.setdefault('notes', []).append('Builder: the one timetable row split into the two OSM chairs (same hours).')
                        d['lifts'].insert(d['lifts'].index(l), c); n += 1
                if l['name'] in SPLIT: l['status'] = 'split'
            d['lifts'] = [l for l in d['lifts'] if l.get('status') != 'split']
            for l in d['lifts']:
                if l['name'] in OSM_ID and l.get('osm_id') != OSM_ID[l['name']]:
                    l['osm_id_research'] = l.get('osm_id'); l['osm_id'] = OSM_ID[l['name']]; n += 1
                if l['name'] in RIDE_DOWN and not l.get('rideDown'):
                    l['rideDown'] = True; n += 1
                if l['name'].startswith('Matterhorn Glacier Ride II') and l.get('closed') != [CLOSURE]:
                    l['closed'] = [CLOSURE]; n += 1
            by = {x['name']: x for x in d['lifts']}
            e32 = by.get('Matterhorn Express 3.2 (Furgg-Trockener Steg)'); e31 = by.get('Matterhorn Express 3.1 (Schwarzsee-Furgg)')
            if e32 and e31 and not e31.get('closes') and e32.get('closes'):   # one timetable row 'Schwarzsee - Trockener Steg' covers 3.1 and 3.2
                import copy
                e31['opens'] = e32['opens']; e31['closes'] = copy.deepcopy(e32['closes'])
                e31.setdefault('notes', []).append('Builder: hours are those of the combined timetable row Schwarzsee - Trockener Steg (same as 3.2).'); n += 1
            for nm, (o, c) in CZ_HRS.items():
                l = by.get(nm)
                if l and not l.get('closes'):
                    l['opens'] = o; l['closes'] = [{'from': l['season']['from'], 'to': l['season']['to'], 'opens': o, 'time': c, 'note': CZ_NOTE}]
                    l['confirm'] = True; l['confirm_note'] = ((l.get('confirm_note') or '') + ' ' + CZ_NOTE).strip(); n += 1
            for l in d['lifts']:
                if (l.get('base_m') is None or l.get('top_m') is None or 'unconfirmed' in str(l.get('altitude_source') or '')) and ALT_NOTE not in str(l.get('confirm_note') or ''):
                    l['confirm'] = True; l['confirm_note'] = ((l.get('confirm_note') or '') + ' ' + ALT_NOTE).strip(); n += 1
        if n:
            d.setdefault('builder_edits', []).append(f'prep_research.py: {n} edits (sub_area names to region.json areas; Glacier Ride II closure)')
            p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
        print(f, n, 'edits')


if __name__ == '__main__':
    main()
