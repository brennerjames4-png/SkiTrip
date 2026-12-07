"""Write region.json for Zermatt-Cervinia (Area Builder). Re-runnable: reads data.json (when built) for the booking towns' level
split, and weather_snap.json (when present) for the weather points snapped to OSM lift stations.

    python3 source/regions/zermatt-cervinia/mk_region.py
"""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent
PDF = 'https://www.matterhornparadise.ch/ZBAG/17-PDF/flyer/flyer-winter/2026-2027/fahrplan_winter%202026_27.pdf'
areas = [
    dict(name='Matterhorn Glacier Paradise', label='Matterhorn Glacier Paradise (Zermatt, Switzerland)', town='Zermatt', open='2026-11-01', close='2027-05-02',
         notes='Winter timetable 1 Nov 2026 to 2 May 2027 (Zermatt, Furi, Schwarzsee, Trockener Steg, Glacier Paradise). Hirli and Theodul Express open 19 Dec. The Glacier Ride II link to Cervinia is closed 7 Jan to 26 Feb 2027 for maintenance; the last ascent from Zermatt for Cervinia is 14:50 (to 29 Jan) and 15:20 (from 30 Jan).'),
    dict(name='Sunnegga–Rothorn', label='Sunnegga–Rothorn (Zermatt, Switzerland)', town='Zermatt', open='2026-11-28', close='2027-04-11',
         notes='28 Nov 2026 to 11 Apr 2027, snow permitting; Kumme, Eisfluh and Patrullarve from 12 Dec. Closed from 12 Apr for works on the Sunnegga funicular.'),
    dict(name='Gornergrat', label='Gornergrat (Zermatt, Switzerland)', town='Zermatt', open='2026-11-28', close='2027-04-18',
         notes='Skiing 28 Nov 2026 to 18 Apr 2027; the Gornergrat railway counts as a ski lift only while the slopes are open. Hohtälli–Rote Nase runs depending on snow.'),
    dict(name='Breuil-Cervinia', label='Breuil-Cervinia (Italy)', town='Breuil-Cervinia', open='2026-10-24', close='2027-05-02',
         notes='Cervinia gives one winter window, 24 Oct 2026 to 2 May 2027; early on only part of the lifts run (glacier side first). Which lifts open on 24 Oct is not published.', confirm=True),
    dict(name='Valtournenche', label='Valtournenche (Italy)', town='Valtournenche', open='2026-11-28', close='2027-04-25',
         notes='28 Nov 2026 to 25 Apr 2027 (Zermatt timetable footnote; the Cervinia site agrees).'),
]
def sub(name, area, town, resort, it=False, only=False, note=None):
    d = dict(name=name, area=area, town=town, resort=resort)
    if it: d['difficulty'] = 'it'
    if only: d['liftsOnly'] = True
    if note: d['note'] = note
    return d
GP, SR, GG, BC, VT = (a['name'] for a in areas)
subAreas = [sub(GP, GP, 'Zermatt', 'Zermatt'), sub(SR, SR, 'Zermatt', 'Zermatt'), sub(GG, GG, 'Zermatt', 'Zermatt'),
            sub(BC, BC, 'Breuil-Cervinia', 'Cervinia', it=True), sub(VT, VT, 'Valtournenche', 'Valtournenche', it=True),
            sub('Zermatt', GP, 'Zermatt', 'Zermatt', only=True, note='hut and town-spot spelling')]
T = [('zermatt', 'Zermatt', [GP, SR, GG, 'Zermatt'], 'Zermatt',
      'Zermatt is the car-free Swiss village under the Matterhorn, with three separate ski sectors straight from the village: the Sunnegga funicular up to Rothorn, the Gornergrat rack railway, and the Matterhorn Express gondolas to Furi, Schwarzsee and the glacier at Trockener Steg and Klein Matterhorn. Long red runs, a lot of altitude (to 3,883 m) and the link over the glacier to Cervinia in Italy. The Zermatt pass stays on the Swiss side; the International pass adds Italy.',
      [('Zermatt', 'Zermatt, Valais, Switzerland', 'Zermatt--Switzerland')]),
     ('breuil-cervinia', 'Breuil-Cervinia', [BC, 'Breuil-Cervinia'], 'Breuil-Cervinia',
      'Breuil-Cervinia is the high Italian village (2,050 m) at the foot of the Matterhorn: mostly wide blue and red runs from Plan Maison and Cime Bianche up to Plateau Rosa, and the lifts across the glacier to Zermatt. You need the International pass (or the Italian pass) on this side; prices on the Italian-only passes are in euros.',
      [('Breuil-Cervinia', 'Breuil-Cervinia, Aosta Valley, Italy', 'Breuil-Cervinia--Italy')]),
     ('valtournenche', 'Valtournenche', [VT, 'Valtournenche'], 'Valtournenche',
      'Valtournenche is the old village lower down the valley (1,524 m), with a gondola to Salette and the Cielo Alto and Gran Sometta lifts up to Cervinia, so you can ski across to Breuil and on to Zermatt. Quieter and cheaper than Cervinia; it opens a few weeks later (28 Nov).',
      [('Valtournenche', 'Valtournenche, Aosta Valley, Italy', 'Valtournenche--Italy')])]
HOW = 'Share of named run length on the map (data.json), as the trip finder works it out (trip.js tripMix); U = ski routes (marked, not groomed); P = snowparks. The Zermatt-side official list has only 25 runs: most Zermatt runs are named from OpenStreetMap.'
def mix(subs, D):
    m = {}; km = 0
    for r in D['runs']:
        if not r.get('n') or r['a'] not in subs: continue
        m[r['k']] = m.get(r['k'], 0) + r['L']
    tot = sum(m.values()) or 1
    out = {k: round(v / tot * 100) for k, v in m.items() if round(v / tot * 100) > 0}
    out['km'] = round(tot / 1000, 1); out['lifts'] = sum(1 for l in D['lifts'] if l['a'] in subs)
    return out
D = json.loads((HERE / 'data.json').read_text()) if (HERE / 'data.json').exists() else None
bt = []
for k, title, subs, mt, desc, stays in T:
    lv = dict(mix(subs, D), how=HOW) if D else dict(how=HOW)
    bt.append(dict(key=k, title=title, subAreas=subs, mapTown=mt, levels=lv, desc=desc, stays=[dict(name=n, booking=b, airbnb=a) for n, b, a in stays]))
RW = json.loads((HERE / 'research/area_info.json').read_text())['weather_points']
snap = json.loads((HERE / 'weather_snap.json').read_text()) if (HERE / 'weather_snap.json').exists() else None
pts = snap or [dict(name=w['name'], role=w['role'], lat=w['lat'], lon=w['lon'], elev=w['ele_m'], confirm=True, source=PDF) for w in RW]
main_pt = next((p for p in pts if p['name'].startswith('Trockener Steg')), pts[0])
LIVE = {
 'adapter': 'zermattCervinia', 'minItems': 40,
 'source': 'https://www.cervinia.it/en/impianti (Cervinia and Valtournenche, every 10 minutes) and https://www.matterhornparadise.ch/en/information/lifts-and-pistes (Zermatt lifts, once a day by the trip API)',
 'credit': 'Cervino S.p.A. (cervinia.it) for Cervinia and Valtournenche, Zermatt Bergbahnen AG (matterhornparadise.ch) for the Zermatt lifts, checked once a day',
 'zermattEvery': 'daily', 'zermattAfter': '09:45',
 'runSectors': {'Breuil-Cervinia': 'CERVINIA PISTE', 'Valtournenche': 'VALTOURNENCHE'},
 'liftAlias': {'FU Breuil-Plan Maison': 'Breuil-Plan Maison II (cable car)', 'TC Breuil-Plan Maison': 'Breuil-Plan Maison (gondola)',
   'Cime Bianche Laghi': 'Plan Maison-Laghi Cime Bianche (Cime Bianche Laghi)', 'Plateau Rosa': 'Laghi Cime Bianche-Plateau Rosa', 'Plan Maison': 'Plan Maison (chair)',
   'Fornet': 'Fornet', 'Bontadini': 'Bontadini', 'Cretaz': 'Cretaz (Campetto-Plan Torrette)', 'Pancheron': 'Pancheron', 'Campetto': 'Campetto', 'Cielo Alto': 'Cieloalto',
   'Goillet': 'Lago Goillet (Goillet)', 'Baby La Vieille': 'Baby La Vieille', 'Salette': 'Valtournenche-Salette', 'Bec Carre': 'Bec Carré', 'Gran Sometta': 'Gran Sometta',
   'Becca d Aran': "Becca d'Aran", 'Du Col': 'Du Col', 'Motta': 'Motta (Salette-Alpe Motta)'},
 'zermattAlias': {'Zermatt - Sunnegga': 'Zermatt-Sunnegga (SunneggaExpress)', 'Sunnegga - Blauherd': 'Sunnegga-Blauherd', 'Blauherd - Rothorn': 'Blauherd-Rothorn',
   'Hublot-Express: Gant - Blauherd': 'Hublot-Express (Gant-Blauherd)', 'Eja - Sunnegga': 'Findelbahn (Eja-Sunnegga)', 'Eja - Breitenboden': 'Findelbahn (Eja-Breitenboden)',
   'Gifthittli': 'Gifthittli', 'Gant - Hohtälli': 'Gant-Hohtälli', 'Furi - Riffelberg': 'Furi-Riffelberg (Riffelberg Express)',
   'Zermatt - Furi (Matterhorn-Express)': 'Matterhorn Express 1 (Zermatt-Furi)', 'Furi - Schwarzsee': 'Matterhorn Express 2 (Furi-Schwarzsee)',
   'Schwarzsee - Furgg': 'Matterhorn Express 3.1 (Schwarzsee-Furgg)', 'Furgg - Trockener Steg': 'Matterhorn Express 3.2 (Furgg-Trockener Steg)',
   'Matterhorn Glacier Ride I': 'Matterhorn Glacier Ride I (Trockener Steg-Matterhorn Glacier Paradise)',
   'Matterhorn Glacier Ride II': 'Matterhorn Glacier Ride II (Testa Grigia-Matterhorn Glacier Paradise)', 'Furggsattel': 'Furggsattel'},
 'rail': [{'lift': 'Gornergrat Bahn (rack railway Zermatt-Gornergrat)', 'legs': ['Zermatt - Riffelalp', 'Riffelalp - Riffelberg', 'Riffelberg - Rotenboden', 'Rotenboden - Gornergrat']}],
 'note': 'Cervinia and Valtournenche lifts and runs come from cervinia.it every 10 minutes (runs by sector and official number). The Zermatt lifts come from the matterhornparadise.ch tabs, read once a day after 09:45 by the trip API only (its terms restrict reuse); a Zermatt lift read as closed stays closed for the day. The cervinia.it copy of the Zermatt lifts is not used. Open codes were not seen before the season: an unknown state is no information, never open. Zermatt slopes are not matched (none listed before they open).'}
reg = {
 'slug': 'zermatt-cervinia', 'name': 'Matterhorn Ski Paradise (Zermatt–Cervinia)', 'shortName': 'Zermatt', 'resortName': 'Matterhorn Ski Paradise',
 'headline': 'Zermatt · Breuil-Cervinia · Valtournenche', 'headlineShort': 'Zermatt–Cervinia',
 'placesText': 'Matterhorn Ski Paradise: Zermatt in Switzerland, and Breuil-Cervinia and Valtournenche in Italy (over the glacier by the Matterhorn Glacier Ride and Plateau Rosa)',
 'country': 'CH', 'countries': ['CH', 'IT'], 'mapVersion': 'zermatt-cervinia-v1', 'tz': 'Europe/Zurich', 'currency': 'CHF',
 'origin': {'lat': 45.955, 'lon': 7.705}, 'bbox': {'s': 45.85, 'w': 7.59, 'n': 46.04, 'e': 7.82}, 'hBase': 1100,
 'difficulty': 'ch', 'liftOpenDefault': '08:30', 'season': {'start': '2026-10-24', 'end': '2027-05-02'},
 'avalanche': {'source': ['slf', 'aineva'], 'regionIds': ['CH-4222', 'CH-4224', 'IT-23-AO-20', 'IT-23-AO-24']},
 'weather': dict({k: main_pt[k] for k in ('lat', 'lon', 'elev', 'name')}, model='best_match', confirm=True, points=pts),
 'gmSuffix': 'Zermatt, Switzerland', 'camera': {'tx': 1500, 'tz': 800, 'r': 27000, 'rPhone': 45000, 'th': -0.45, 'ph': 0.92},
 'skirt': {'base': 2300, 'amp': 900, 'bumps': []}, 'defaults': {'walkRun': 'Theodulgletscher', 'from': 'Zermatt', 'to': 'Breuil-Cervinia'},
 'areas': [dict(a, dbName=a['name']) for a in areas], 'subAreas': subAreas, 'live': LIVE, 'showUnconfirmed': True, 'hidden': True, 'bookingTowns': bt,
 'seasonNote': 'Staged by sector: Breuil-Cervinia from 24 Oct 2026, Matterhorn Glacier Paradise from 1 Nov, Sunnegga–Rothorn, Gornergrat and Valtournenche from 28 Nov; closing 11 Apr (Sunnegga–Rothorn), 18 Apr (Gornergrat), 25 Apr (Valtournenche) and 2 May 2027 (glacier and Cervinia). The glacier link to Cervinia (Matterhorn Glacier Ride II) is closed 7 Jan to 26 Feb 2027, and the last ascent from Zermatt for Cervinia is 14:50 (to 29 Jan) or 15:20. Which Italian lifts open on 24 Oct was not published.',
 'dataNotes': 'Lifts and runs are OpenStreetMap geometry; run numbers and colours follow the operators\' lists (matterhornparadise.ch for Zermatt, cervinia.it for Cervinia and Valtournenche; the Zermatt list is short, so many Zermatt runs are named from OpenStreetMap), lift data and hours the operators\' tables (Zermatt Bergbahnen AG winter timetable 2026/27; Cervino S.p.A. list). Run lengths are measured on the map (≈): neither operator publishes them. Terrain: Swiss side Federal Office of Topography swisstopo, swissALTI3D (©swisstopo); Italian side and runs that cross the border the Copernicus GLO-30 elevation model (approximate; produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved). Forest data: © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. Bus data: Swiss open timetable data (opentransportdata.swiss). Many huts open with the lifts, so call ahead.',
}
(HERE / 'region.json').write_text(json.dumps(reg, ensure_ascii=False, indent=1) + '\n')
print('region.json written;', 'levels from data.json' if D else 'no data.json yet', ';', 'weather snapped' if snap else 'weather research positions')
