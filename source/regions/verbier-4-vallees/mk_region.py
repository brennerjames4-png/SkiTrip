"""Area Builder: the parts of region.json that come from the built map (re-runnable after every build).

    python3 source/regions/verbier-4-vallees/mk_region.py

1. weather.points / weather: ten points snapped to drawn lift stations (a real place on the map, with the lift's official altitude, else the terrain's);
   the research gave rounded estimates only ("snap to the OSM station node in the build"). `confirm` stays true. model meteoswiss_icon_ch1 (a
   key of wxpoint.js CHAIN, falls back to best_match; Campiglio uses it too): 1 km MeteoSwiss ICON-CH1 covers the whole area.
2. bookingTowns: level split from data.json as the trip finder works it out (trip.js tripMix: share of named run length per colour), lift counts, plain
   descriptions (research/area_info.json), Booking.com and Airbnb queries (research/area_info.json towns).
3. tripPrice: CHF, a sourced range per person with confirm true (see basis).
4. dataNotes: sources and attributions (OSM/ODbL, swissALTI3D line from TERRAIN.md, Copernicus GLO-30, WorldCover, SLF, Téléverbier, opentransportdata.swiss).
"""
import json, pathlib, math
HERE = pathlib.Path(__file__).resolve().parent
reg = json.loads((HERE / 'region.json').read_text()); D = json.loads((HERE / 'data.json').read_text())
O = reg['origin']; KX = 111320 * math.cos(math.radians(O['lat'])); KY = 111190
ll = lambda x, z: (O['lat'] - z / KY, O['lon'] + x / KX)
L = {l['n']: l for l in D['lifts']}


def st(name, end):
    l = L[name]; p = l['p']; x, z = (p[0], p[1]) if end == 'bottom' else (p[-2], p[-1])
    la, lo = ll(x, z); return round(la, 5), round(lo, 5), l['zb'] if end == 'bottom' else l['zt']


# (point name, role, lift, end)
W = [("Le Châble (Châble-Verbier gondola base)", "valley, Le Châble (train station, lowest point)", "Le Châble–Verbier", 'bottom'),
     ("Verbier (Médran 4 base)", "village, Verbier centre", "Médran 4", 'bottom'),
     ("Les Ruinettes (Médran 4 top)", "mid, Les Ruinettes (south-east of Verbier)", "Médran 4", 'top'),
     ("Mont-Fort (cable car top)", "top, Mont-Fort, highest lift", "Mont-Fort", 'top'),
     ("Savoleyres (gondola top)", "mid-high, Savoleyres (north of Verbier)", "Esserts–Planards–Savoleyres", 'top'),
     ("La Tzoumaz (Savoleyres gondola base)", "village, La Tzoumaz (north, in the Rhône valley side)", "La Tzoumaz–Savoleyres (La Tzoumaz)", 'bottom'),
     ("Mayens de Bruson (Châble-Bruson gondola top)", "mid, Bruson side (south-west)", "Châble–Bruson", 'top'),
     ("Haute-Nendaz (Tracouet gondola base)", "village, Haute-Nendaz (north-east)", "Tracouet", 'bottom'),
     ("Siviez (Siviez-Plan du Fou gondola base)", "mid, Siviez and Tortin (centre, link to Verbier)", "Siviez–Plan du Fou", 'bottom'),
     ("Thyon 2000 (Veysonnaz gondola top)", "mid-high, Thyon 2000 (east, link to Veysonnaz)", "Veysonnaz", 'top')]
pts = []
for n, role, lift, end in W:
    la, lo, el = st(lift, end); pts.append(dict(name=n, role=role, lat=la, lon=lo, elev=int(el), confirm=True))
reg['weather'].update(lat=pts[1]['lat'], lon=pts[1]['lon'], elev=pts[1]['elev'], name=pts[1]['name'], model='meteoswiss_icon_ch1', points=pts)


def mix(areas):
    m = dict(G=0, B=0, R=0, K=0, U=0, O=0)
    for r in D['runs']:
        if r.get('n') and r['a'] in areas: m[r['k'] if r['k'] in m else 'O'] += r['L']
    t = sum(m.values()) or 1
    return {**{k: round(m[k] / t * 100) for k in 'BRKO'}, 'km': round(t / 1000, 1), 'lifts': sum(1 for l in D['lifts'] if l['a'] in areas)}


HOW = ("Share of named run length on the map (data.json), as the trip finder works it out (trip.js tripMix); O = snowparks and ski paths. Swiss areas have no green runs. "
       "The operator publishes no blue/red/black run count for the whole area (410 km of runs and freeride routes), so there is no official table to compare.")
T = [("verbier", "Verbier", ["Verbier", "Mont-Fort"], "Verbier",
      "Verbier is the big, lively resort of the area, at about 1,500 m, with the steepest skiing, the Mont-Fort glacier lifts to 3,330 m and most of the bars and après. Médran and the Le Châble gondola are in the village, and free shuttle buses link the lift stations.",
      [("Verbier", "Verbier, Valais, Switzerland", "Verbier--Switzerland")]),
     ("le-chable", "Le Châble", ["Verbier", "Bruson"], "Le Châble",
      "Le Châble is the valley town (about 800 m) with the train station: the Le Châble gondola to Verbier leaves next to it and so does the Bruson gondola. Quiet and cheaper, with the gondola running from 05:10 to 23:55.",
      [("Le Châble", "Le Chable, Valais, Switzerland", "Le-Chable--Switzerland")]),
     ("la-tzoumaz", "La Tzoumaz", ["La Tzoumaz"], "La Tzoumaz",
      "La Tzoumaz is a small, quiet village on the Savoleyres side, linked to Verbier by the Savoleyres lifts and runs. Good for families and smaller budgets, with a few bars.",
      [("La Tzoumaz", "La Tzoumaz, Valais, Switzerland", "La-Tzoumaz--Switzerland")]),
     ("nendaz", "Nendaz", ["Nendaz"], "Haute-Nendaz",
      "Haute-Nendaz is a large, family-friendly resort at about 1,365 m with the Tracouet gondola to the ski area. Siviez and the Tortin chair link it to Verbier and Mont-Fort.",
      [("Nendaz", "Haute-Nendaz, Valais, Switzerland", "Nendaz--Switzerland")]),
     ("veysonnaz", "Veysonnaz", ["Veysonnaz"], "Veysonnaz",
      "Veysonnaz is a small village at about 1,233 m with two gondolas, the Mayens de l'Ours and Veysonnaz lifts, and the Piste de l'Ours down to the village. It links over Thyon 2000 to Siviez and Nendaz.",
      [("Veysonnaz", "Veysonnaz, Valais, Switzerland", "Veysonnaz--Switzerland")]),
     ("thyon", "Thyon 2000 / Les Collons", ["Thyon"], "Thyon 2000",
      "Thyon 2000 (about 2,100 m, ski in and out) and Les Collons (about 1,800 m) are the eastern end of the area, a gentler, family-oriented side with the Matze and Trabanta lifts.",
      [("Thyon 2000", "Thyon 2000, Valais, Switzerland", "Thyon--Switzerland"), ("Les Collons", "Les Collons, Valais, Switzerland", "Les-Collons--Switzerland")])]
reg['bookingTowns'] = [dict(key=k, title=t, subAreas=sa, mapTown=mt, levels=dict(mix(sa), how=HOW), desc=d, stays=[dict(name=n, booking=b, airbnb=a) for n, b, a in stays]) for k, t, sa, mt, d, stays in T]
reg['tripPrice'] = dict(price=125, pm=25, perPerson=True, currency='CHF',
                        basis='No market-average nightly price was found. Range per person: a 4-star Nendaz hotel lists double rooms at CHF 104 to 150 per person a night with breakfast and spa (single hotel, undated); a Verbier property manager quotes studios at CHF 150 to 300 a night for the flat (about 75 to 150 each for two). 125 CHF each give or take 25 covers both. Booking.com weekend averages were in USD and mixed with 4-5 star pages, so not used.',
                        source='https://static.mycity.travel/manage/uploads/9/66/392143/4/liste-des-prix-b2b.pdf and https://sejours-alpin.ch/en/destinations/verbier/ (research/area_info.json tripPrice, checked 7 Dec 2026)', checked='2026-12-07', confirm=True)
reg['dataNotes'] = ("Lifts and runs are OpenStreetMap geometry. Run names and colours follow the operator's live slope list (Téléverbier SA, 7 Dec 2026), which has no run numbers; the pieces are matched to OpenStreetMap by name and colour. "
                    "Run lengths and drops are measured from OpenStreetMap lines, because the operator publishes no run-length list we can read (two Nendaz and Veysonnaz runs have tourist-office figures). "
                    "Lift hours come from the operator's 2026/27 opening-hours PDF (Verbier, La Tzoumaz, Bruson, Mont-Fort) and Nendaz's own timetable (Nendaz, Siviez, Veysonnaz); Thyon has only a general 08:30-16:30. Dates are provisional and depend on snow. "
                    "Passes: the Verbier-La Tzoumaz pass, the 4 Vallées pass and Bruson's own pass are noted on each lift card; routing ignores them. "
                    "Buses: Verbier free shuttle lines 1-7 and the regional lines, Le Châble train and the PostBus and local lines, timetables from the Swiss open timetable data (opentransportdata.swiss, GTFS 2027, feed 20261205); a typical Tuesday, free or paid as the research states. "
                    "Live status: Téléverbier SA (verbier4vallees.ch) for Verbier, La Tzoumaz, Bruson and the 4 Vallées slopes; the Nendaz, Veysonnaz and Thyon lifts have no live status. "
                    "Terrain: Altitudes: Federal Office of Topography swisstopo, swissALTI3D (©swisstopo), for run gradients; the map surface is Copernicus GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved). "
                    "Forest data: © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. Map data © OpenStreetMap contributors, ODbL. "
                    "Avalanche bulletins: WSL Institute for Snow and Avalanche Research SLF (www.slf.ch), CC BY 4.0. Many huts open with the lifts, so call ahead.")
(HERE / 'region.json').write_text(json.dumps(reg, ensure_ascii=False, indent=1) + '\n')
for b in reg['bookingTowns']: print(b['key'], b['levels'])
print([(p['name'], p['lat'], p['lon'], p['elev']) for p in pts])
