"""Grandvalira region.json (area-local; re-runnable). Static values come from research/area_info.json and the plan; after a build it also
snaps the weather points to drawn lift stations, sets the camera and works out each booking town's level split from data.json.

    python3 source/regions/grandvalira/mk_region.py

Area Builder, 7 Dec 2026."""
import json, math, pathlib
H = pathlib.Path(__file__).resolve().parent
OPEN, CLOSE = '2026-12-04', '2027-04-04'
SECTORS = [   # name (= research run sub_area, lift sub_area 'Encamp (Funicamp)' is normalised by prep_research.py), village, resort label, note
    ('Encamp', 'Encamp', 'Encamp', 'Funicamp sector: the funitel from Encamp (valley) up to Solanelles, with the Cortals and Solanelles lifts and runs. Opens in stages from 4 Dec (the Funicamp and the link to the rest of the area were expected from 5 Dec).'),
    ('Canillo', 'Canillo', 'Canillo', 'Canillo gondola sector.'),
    ('El Tarter', 'El Tarter', 'El Tarter', 'El Tarter gondola and chairs, Riba and Pi de Migdia.'),
    ('Soldeu', 'Soldeu', 'Soldeu', 'Soldeu gondola, Espiolets, Solana and Solanelles.'),
    ('Peretol', 'Soldeu', 'Peretol', 'Peretol (Bordes d\'Envalira): the link between Soldeu and Grau Roig; Sunset Park Peretol (snowpark) runs Tuesday to Sunday 15:00 to 21:00, weather permitting.'),
    ('Grau Roig', 'Grau Roig', 'Grau Roig', 'High sector between Soldeu and Pas de la Casa: Cubil, Les Antenes, Pic Blanc, Coma Blanca.'),
    ('Pas de la Casa', 'Pas de la Casa', 'Pas de la Casa', 'Pas de la Casa on the French border: Els Pioners gondola, Costa Rodona, Font Negre. Limited opening on 4 Dec; Tubs slope is lit at night (night pass).'),
]
reg = dict(
    slug='grandvalira', name='Grandvalira (Pas de la Casa, Grau Roig, Soldeu, El Tarter, Canillo, Encamp)', shortName='Grandvalira', resortName='Grandvalira',
    country='AD', countries=['AD'], mapVersion='grandvalira-v1', tz='Europe/Andorra', currency='EUR',
    tripPrice=dict(price=100, pm=30, perPerson=True,
                   basis='No sourced euro nightly price for 2026/27 was found (research/area_info.json: only undated Booking.com snapshots in USD). This is the app default (100 EUR a night each, plus or minus 30), not a measured price. Owner question Q5.',
                   sources=[], checked='2026-12-07', confirm=True),
    origin=dict(lat=42.553, lon=1.66), bbox=dict(s=42.50, w=1.54, n=42.60, e=1.78), hBase=1000, difficulty='ad',
    season=dict(start=OPEN, end=CLOSE),
    areas=[dict(name=n, label=n + ' sector', town=t, dbName=n, open=OPEN, close=CLOSE, notes=note) for n, t, _, note in SECTORS],
    subAreas=[dict(name=n, area=n, town=t, resort=r) for n, t, r, _ in SECTORS],
    showUnconfirmed=True, hidden=True,
    headline='Pas de la Casa · Grau Roig · Soldeu · El Tarter · Canillo · Encamp', headlineShort='Grandvalira',
    placesText='Grandvalira, Andorra: Encamp (Funicamp), Canillo, El Tarter, Soldeu, Peretol, Grau Roig and Pas de la Casa, the largest ski area in the Pyrenees (about 215 km of pistes on the operator\'s count)',
    liftOpenDefault='09:00',
    gmSuffix='Andorra',
    camera=dict(tx=0, tz=0, r=19000, rPhone=30000, th=-0.45, ph=0.92),
    skirt=dict(base=2000, amp=700, bumps=[]),
    defaults={'walkRun': 'Riba I', 'from': 'Soldeu', 'to': 'Llac de Cubil'},
    seasonNote=('Season 4 Dec 2026 to 4 Apr 2027 (operator; weather and snow can change the closing date). The area opens in stages: on 4 Dec only part of Pas de la Casa ran, '
                'the Funicamp and the link to Encamp were expected from 5 Dec, Soldeu and El Tarter began with their beginner areas. Lifts are shown with the operator\'s one area-wide window, '
                'slopes 09:00 to 17:00; Grandvalira publishes no hours for single lifts (gondola, Funicamp last rides are unpublished: ask the resort). '
                'No live lift or slope status is shown: the operator\'s legal note does not allow reuse of its open-slopes page. There is no avalanche bulletin, so SkiTrip shows no off-piste information here.'),
    dataNotes=('Lifts and runs are OpenStreetMap geometry. Run names and colours follow the operator\'s open-slopes list (142 runs: 23 green, 53 blue, 46 red, 20 black; no run numbers); '
               'the operator publishes no run lengths, so lengths, drops and altitudes are measured on the map (about) and carry that mark. Lift names and types follow the same list; '
               'lengths and seats are from skiresort.com and altitudes of five lifts from remontees-mecaniques.net, other lift altitudes from the terrain model at the OpenStreetMap stations. '
               'Terrain is the Copernicus GLO-30 elevation model (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); '
               'it is a 30 m surface model, so run gradients are approximate. The Andorran government\'s 5 m terrain model is not used (no licence published). '
               'Forest data: © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium, CC BY 4.0. Map data © OpenStreetMap contributors (ODbL). '
               'Buses are the national lines L2, L3 and L4 (Govern d\'Andorra) and the Grandvalira free ski bus, which runs only when ski connections are closed; the national timetable gives no per-stop times.'),
)
weather_src = 'research/area_info.json (village point, not a lift station)'
# weather points: (name, role, research lat, lon, ele, snap (lift name, type letter, end))
WP = [('Encamp (Funicamp base)', 'valley', 42.53611, 1.58278, 1238, ('Funicamp 1', 'g', 'b')),
      ('Canillo (gondola base)', 'valley', 42.565914, 1.601354, 1526, ('Canillo', 'g', 'b')),
      ('El Tarter (gondola base)', 'mid', 42.583, 1.65, 1766, ('Tarter TC10', 'g', 'b')),
      ('Soldeu (gondola base)', 'mid', 42.576571, 1.668275, 1710, ('Soldeu gondola', 'g', 'b')),
      ('Peretol (Bordes chair base)', 'mid', 42.560236, 1.682608, None, ('Bordes', 's', 'b')),
      ('Grau Roig (Cubil chair base)', 'mid', 42.532427, 1.700215, 2120, ('Cubil', 'c', 'b')),
      ('Pas de la Casa (Els Pioners base)', 'mid', 42.541256, 1.73358, 2080, ('Els Pioners', 'g', 'b')),
      ('Pic Blanc (top)', 'top', None, None, 2639, ('Pic Blanc', 'c', 't')),
      ('Llac del Cubil (chair top)', 'top', None, None, 2465, ('Llac del Cubil TSF4', 'c', 't')),
      ('Costa Rodona (chair top)', 'top', None, None, None, ('Costa Rodona', 'c', 't'))]
HOW = ('Share of named run length on the map (data.json), as the trip finder works it out (trip.js tripMix); K = black, G = green (beginner scheme), O = snowparks and ski paths. '
       'Lengths are measured on the map (about): the operator publishes only the count by colour (23 green, 53 blue, 46 red, 20 black runs).')
T = [('pas-de-la-casa', 'Pas de la Casa', ['Pas de la Casa', 'Grau Roig'], 'Pas de la Casa',
      'Pas de la Casa is the high border town (about 2,100 m) at the French end of Grandvalira: ski-in ski-out hotels, duty-free shops and the area\'s liveliest nightlife, and often the cheapest slope-side base. The Els Pioners gondola and the Costa Rodona and Font Negre chairs start in the town, and the Grau Roig sector is next door.',
      [('Pas de la Casa', 'Pas de la Casa, Andorra', 'Pas-de-la-Casa--Andorra')]),
     ('soldeu', 'Soldeu', ['Soldeu', 'El Tarter', 'Peretol'], 'Soldeu',
      'Soldeu is the main British-market village of Grandvalira, with the Soldeu gondola from the village and most of the area\'s bars and restaurants. It shares the central Soldeu and El Tarter slopes, with runs from green to black, and the Peretol link leads east towards Grau Roig.',
      [('Soldeu', 'Soldeu, Andorra', 'Soldeu--Andorra')]),
     ('el-tarter', 'El Tarter', ['El Tarter', 'Soldeu', 'Canillo'], 'El Tarter',
      'El Tarter is a village at the foot of its own slopes between Canillo and Soldeu, with a gondola from the car park. It is quieter than Soldeu and shares its lifts and runs, with Canillo to the west.',
      [('El Tarter', 'El Tarter, Andorra', 'El-Tarter--Andorra')]),
     ('canillo', 'Canillo', ['Canillo', 'El Tarter', 'Encamp'], 'Canillo',
      'Canillo is the quiet parish capital with its own gondola up to the Soldeu and El Tarter area, and a link on towards the Encamp (Funicamp) sector.',
      [('Canillo', 'Canillo, Andorra', 'Canillo--Andorra')]),
     ('encamp', 'Encamp', ['Encamp', 'Canillo', 'Soldeu'], 'Encamp',
      'Encamp is a valley town (about 1,240 m) near Andorra la Vella, and the cheapest of the main bases. The Funicamp funitel carries you from the town up to Solanelles and the Cortals slopes in about 25 minutes, with links on to Canillo and Soldeu.',
      [('Encamp', 'Encamp, Andorra', 'Encamp--Andorra')]),
     ('grau-roig', 'Grau Roig', ['Grau Roig', 'Pas de la Casa', 'Peretol'], 'Grau Roig',
      'Grau Roig is the high ski-in hub on the road to Pas de la Casa, with very few beds. It sits at the middle of the eastern half of the area, with the Cubil and Pic Blanc lifts and the Peretol link back towards Soldeu.',
      [('Grau Roig', 'Grau Roig, Andorra', 'Grau-Roig--Andorra')])]

D = None
if (H / 'data.json').exists():
    D = json.load(open(H / 'data.json'))
    O = reg['origin']; KX = 111320 * math.cos(O['lat'] * math.pi / 180); KY = 111190
    ll = lambda x, z: (round(O['lat'] - z / KY, 5), round(O['lon'] + x / KX, 5))
    def snap(n, t, end):
        c = [l for l in D['lifts'] if l['n'] == n and l['t'] == t]
        if not c: return None
        l = c[0]; p = l['p']; i = 0 if end == 'b' else len(p) - 2
        return ll(p[i], p[i + 1]), (l['zb'] if end == 'b' else l['zt'])
    pts = []
    for nm, role, la, lo, ele, sn in WP:
        s = snap(*sn)
        if s: (la, lo), ele = s; src = f'drawn lift station: {sn[0]} ({"bottom" if sn[2] == "b" else "top"}), OpenStreetMap geometry; altitude from the lift table, else the terrain model'
        else: src = weather_src if la else 'no coordinates in research; the lift is not drawn'
        pts.append(dict(name=nm, role=role, lat=la, lon=lo, elev=ele, confirm=True, source=src))
    reg['weather'] = dict(lat=pts[3]['lat'], lon=pts[3]['lon'], elev=pts[3]['elev'], name=pts[3]['name'], model='best_match', confirm=True, points=pts)
    xs = [l['p'][i] for l in D['lifts'] for i in range(0, len(l['p']), 2)]; zs = [l['p'][i] for l in D['lifts'] for i in range(1, len(l['p']), 2)]
    reg['camera'] = dict(tx=round((min(xs) + max(xs)) / 2), tz=round((min(zs) + max(zs)) / 2), r=19000, rPhone=30000, th=-0.45, ph=0.92)
    def mix(areas):
        m = dict(G=0, B=0, R=0, K=0, U=0, O=0)
        for r in D['runs']:
            if r.get('n') and r['a'] in areas: m[r['k'] if r['k'] in m else 'O'] += r['L']
        t = sum(m.values()) or 1
        return {**{k: round(m[k] / t * 100) for k in 'GBRKO'}, 'km': round(t / 1000, 1), 'lifts': sum(1 for l in D['lifts'] if l['a'] in areas)}
    reg['bookingTowns'] = [dict(key=k, title=t, subAreas=sa, mapTown=mt, levels=dict(mix(sa), how=HOW), desc=d, stays=[dict(name=n, booking=b, airbnb=a) for n, b, a in stays]) for k, t, sa, mt, d, stays in T]
else:
    reg['weather'] = dict(lat=42.576571, lon=1.668275, elev=1710, name='Soldeu', model='best_match', confirm=True, points=[
        dict(name=nm, role=role, lat=la or 42.55, lon=lo or 1.66, elev=ele, confirm=True, source=weather_src) for nm, role, la, lo, ele, _ in WP])
    reg['bookingTowns'] = [dict(key=k, title=t, subAreas=sa, mapTown=mt, levels=dict(G=0, B=0, R=0, K=0, U=0, O=0, km=0, lifts=0, how=HOW), desc=d,
                                stays=[dict(name=n, booking=b, airbnb=a) for n, b, a in stays]) for k, t, sa, mt, d, stays in T]
json.dump(reg, open(H / 'region.json', 'w'), ensure_ascii=False, indent=1); (H / 'region.json').open('a').write('\n')
print('region.json written', 'with data.json' if D else '(pre-build)')
for b in reg['bookingTowns']: print(b['key'], b['levels'])
