"""Area Builder: region.json for Chamonix. Re-runnable.

    python3 source/regions/chamonix/mk_region.py base     # before the first build: names, bbox, areas, subAreas, keys
    python3 source/regions/chamonix/mk_region.py final    # after a build: weather points, bookingTowns, tripPrice, dataNotes (needs data.json)
"""
import json, pathlib, math, sys
HERE = pathlib.Path(__file__).resolve().parent
RF = HERE / 'region.json'
AREAS = [  # name, label, town, open, close, notes
    ("Brévent", "Brévent", "Chamonix", "2026-12-12", "2027-04-18",
     "Planpraz gondola, Brévent cable car and Funi 2000 from Chamonix. Normal hours to 11 Apr, then 12-18 Apr limited to the Planpraz gondola, Parsa chair, TK 2000, Funi 2000 and the Brévent cable car, snow permitting."),
    ("Flégère", "Flégère", "Les Praz", "2026-11-28", "2027-04-11",
     "Flégère gondola from Les Praz and the Index chair. Opens first (28 Nov or 5 Dec depending on snow; partial until 11 Dec). Linked to Brévent by the Liaison cable car, which runs only when both sides are open."),
    ("Grands Montets", "Grands Montets", "Argentière", "2026-12-05", "2027-05-02",
     "Argentière side. The summit cable cars are closed all of 2026/27; Bochard (2,765 m) is the top. The new Argentière-Lognan gondola is scheduled for 19 Dec."),
    ("Balme", "Balme · Le Tour · Vallorcine", "Le Tour", "2026-12-12", "2027-04-11",
     "Charamillon gondola from Le Tour and the Vallorcine gondola, meeting at the Col de Balme side."),
    ("Les Houches", "Les Houches", "Les Houches", "2026-12-12", "2027-04-11",
     "Prarion gondola and Bellevue cable car from Les Houches, with the Col de Voza runs. Limited opening 12-18 Dec, then full to 4 Apr; 5-11 Apr only the Prarion gondola, Ecole chair and carpet. The Saint-Gervais side is not part of this map."),
    ("Aiguille du Midi", "Aiguille du Midi", "Chamonix", "2026-12-19", "2027-05-30",
     "Sightseeing cable cars from Chamonix to 3,842 m: no pistes. The Vallée Blanche is off-piste and not drawn."),
    ("Montenvers", "Montenvers", "Chamonix", "2026-12-05", "2027-04-30",
     "Rack railway from Chamonix to the Mer de Glace at Montenvers: no pistes above Montenvers; beginner lifts and runs at Planards and Grépon in the valley. The train runs from 5 Dec; the Mer de Glace gondola and ice cave from 19 Dec."),
]
TOWN_OF = {"Brévent": "Chamonix", "Flégère": "Les Praz", "Grands Montets": "Argentière", "Balme": "Le Tour", "Les Houches": "Les Houches",
           "Aiguille du Midi": "Chamonix", "Montenvers": "Chamonix"}


def base():
    reg = json.loads(RF.read_text()) if RF.exists() else {}
    reg.update({
        "slug": "chamonix", "name": "Chamonix Mont-Blanc", "shortName": "Chamonix", "resortName": "Chamonix Mont-Blanc",
        "headline": "Chamonix · Les Praz · Argentière · Le Tour · Vallorcine · Les Houches", "headlineShort": "Chamonix",
        "placesText": "Chamonix Mont-Blanc: the four valley ski areas (Brévent-Flégère, Grands Montets, Balme-Le Tour-Vallorcine and Les Houches) joined by bus and the Mont-Blanc Express train, with the Aiguille du Midi and Montenvers sightseeing lifts",
        "country": "FR", "countries": ["FR"], "mapVersion": "chamonix-v1", "tz": "Europe/Paris",
        "origin": {"lat": 45.96, "lon": 6.865}, "bbox": {"s": 45.865, "w": 6.74, "n": 46.06, "e": 6.99}, "hBase": 500,
        "difficulty": "fr", "currency": "EUR", "liftOpenDefault": "08:50",
        "season": {"start": "2026-11-28", "end": "2027-05-30"},
        "avalanche": {"source": "meteofrance", "regionIds": ["FR-03"]},
        "avalancheNote": "FR-03 Mont-Blanc (Meteo-France BRA). Lift stations, run ends, huts and towns of all four areas placed by point-in-polygon on the EAWS FR micro-regions (checks/avalanche_polygon.py).",
        "hidden": True, "showUnconfirmed": True, "gmSuffix": "Haute-Savoie, France",
        "camera": {"tx": 0, "tz": 0, "r": 30000, "rPhone": 44000, "th": -0.5, "ph": 0.92},
        "skirt": {"base": 2200, "amp": 800, "bumps": []},
        "areas": [dict(name=n, label=l, town=t, dbName=n, open=o, close=c, notes=nt) for n, l, t, o, c, nt in AREAS],
        "subAreas": [dict(name=n, area=n, town=TOWN_OF[n], resort="Chamonix Mont-Blanc") for n, *_ in AREAS],
        "seasonNote": "Four separate ski areas with their own dates: Flégère 28 Nov, Grands Montets 5 Dec, Brévent, Balme and Les Houches 12 Dec (Les Houches limited until 18 Dec); Aiguille du Midi 19 Dec to 30 May. Closing: Flégère, Balme and Les Houches 11 Apr, Brévent 18 Apr, Grands Montets 2 May. The Grands Montets summit cable cars stay closed this winter. All dates are the operator's, partial and snow-dependent. There is no live lift status for this area yet.",
    })
    reg.setdefault("weather", {"model": "best_match"})
    reg["weather"]["model"] = "best_match"
    RF.write_text(json.dumps(reg, ensure_ascii=False, indent=1) + '\n'); print('base written')


def final():
    reg = json.loads(RF.read_text()); D = json.loads((HERE / 'data.json').read_text()); A = json.loads((HERE / 'research' / 'area_info.json').read_text())
    O = reg['origin']; KX = 111320 * math.cos(math.radians(O['lat'])); KY = 111190
    ll = lambda x, z: (O['lat'] - z / KY, O['lon'] + x / KX)
    L = {l['n']: l for l in D['lifts']}

    def st(name, end):
        l = L[name]; p = l['p']; x, z = (p[0], p[1]) if end == 'bottom' else (p[-2], p[-1])
        la, lo = ll(x, z); return round(la, 5), round(lo, 5), l['zb'] if end == 'bottom' else l['zt']
    W = [("Chamonix (Planpraz gondola base)", "valley, Chamonix town centre", "TC Chamonix-Plan Praz", 'bottom'),
         ("Les Houches (Prarion gondola base)", "valley, Les Houches (west end)", "TC Les Houches-Prarion", 'bottom'),
         ("Argentière (Plan Joran gondola base)", "valley, Argentière", "Plan Joran", 'bottom'),
         ("Le Tour (Charamillon gondola base)", "valley, Le Tour (Balme side, north end)", "Balme–Charamillon gondola (Le Tour)", 'bottom'),
         ("Brévent (cable car top)", "top, Le Brévent", "TPH Plan Praz-Brévent", 'top'),
         ("Flégère (gondola top)", "mid, La Flégère", "Flégère", 'top'),
         ("Lognan (Bochard gondola base)", "mid, Grands Montets, Lognan plateau", "Bochard", 'bottom'),
         ("Balme (Tête de Balme chair top)", "top, Balme / Col de Balme side", "Tête de Balme", 'top'),
         ("Aiguille du Midi (top station)", "top, Aiguille du Midi, highest lift", "Aiguille du Midi cable car, section 2 (Plan de l'Aiguille–Aiguille du Midi)", 'top'),
         ("Prarion (gondola top)", "mid, Les Houches, Prarion", "TC Les Houches-Prarion", 'top')]
    pts = []
    for n, role, lift, end in W:
        la, lo, el = st(lift, end); pts.append(dict(name=n, role=role, lat=la, lon=lo, elev=int(el), confirm=True))
    reg['weather'].update(lat=pts[0]['lat'], lon=pts[0]['lon'], elev=pts[0]['elev'], name=pts[0]['name'], points=pts, model='best_match')

    def mix(areas):
        m = dict(G=0, B=0, R=0, K=0, U=0, O=0)
        for r in D['runs']:
            if r.get('n') and r['a'] in areas: m[r['k'] if r['k'] in m else 'O'] += r['L']
        t = sum(m.values()) or 1
        return {**{k: round(m[k] / t * 100) for k in 'GBRKO'}, 'km': round(t / 1000, 1), 'lifts': sum(1 for l in D['lifts'] if l['a'] in areas)}
    HOW = ("Share of named run length on the map (data.json), as the trip finder works it out (trip.js tripMix); O = snowparks and ski paths. "
           "The press kit gives 13% beginner, 36% intermediate, 37% advanced and 14% expert for the whole valley (91 runs) but no per-village table, so there is no official table to compare.")
    Q = {t['name']: t for t in A['towns']}
    q = lambda n: (Q[n]['booking_query'], Q[n]['airbnb_query'])
    T = [("chamonix", "Chamonix", ["Brévent", "Flégère"], "Chamonix",
          "Chamonix is the valley's town and hub, at 1,035 m: the Brévent lifts start here, the Aiguille du Midi (3,842 m) and the Montenvers train leave from town, and La Flégère is a short bus ride away at Les Praz. Most of the après, shops and nightlife are here, and buses and the Mont-Blanc Express train link the other villages. The four ski areas are not connected by lift.",
          [("Chamonix", *q("Chamonix")), ("Les Praz", *q("Les Praz"))]),
         ("les-houches", "Les Houches", ["Les Houches"], "Les Houches",
          "Les Houches is a family village at the valley mouth, 796 m (the ski area starts at 1,000 m), with the Prarion gondola and Bellevue cable car on its doorstep and the Col de Voza runs above. It has its own lift pass area and is about 20 minutes from Chamonix by train or the SKI1 bus.",
          [("Les Houches", *q("Les Houches"))]),
         ("argentiere", "Argentière", ["Grands Montets"], "Argentière",
          "Argentière is a quieter village at 1,252 m, next to Les Grands Montets, the valley's steepest and highest skiing. This winter the summit cable cars are closed, so the top is Bochard at 2,765 m; the new Argentière-Lognan gondola is scheduled for 19 December. Train and bus run to Chamonix.",
          [("Argentière", *q("Argentière"))]),
         ("le-tour-vallorcine", "Le Tour · Vallorcine", ["Balme"], "Le Tour",
          "Le Tour (1,453 m) and Vallorcine are the quiet end of the valley, with the gentler Balme area up to the Col de Balme (2,270 m), a beginner area at La Vormaine and a gondola from each village. The Mont-Blanc Express stops at Vallorcine; a ski bus serves Le Tour.",
          [("Le Tour", *q("Le Tour")), ("Vallorcine", *q("Vallorcine"))])]
    reg['bookingTowns'] = [dict(key=k, title=t, subAreas=sa, mapTown=mt, levels=dict(mix(sa), how=HOW), desc=d, stays=[dict(name=n, booking=b, airbnb=a) for n, b, a in stays]) for k, t, sa, mt, d, stays in T]
    reg['tripPrice'] = dict(price=110, pm=45, perPerson=True, basis="One travel blog's three hotels for a March weekend (published 19 Nov 2026), per person = half the double-room price: Chamonix about 165 EUR, Les Praz 105, Argentière 101, Les Houches 78 (no price found for Le Tour or Vallorcine). The valley mean of the four, 112, is rounded to 110 with a wide margin. February and holidays cost more per the same source; aggregator pages gave wildly different figures.",
                           source="https://destinationwellknown.com/where-to-stay-chamonix/ (via research/area_info.json towns[].tripPrice, checked 7 Dec 2026)", checked='2026-12-07', confirm=True)
    reg['dataNotes'] = ("Lifts and runs are OpenStreetMap geometry. Run names follow the labels of the official piste maps (2026/27); colours are OSM's piste:difficulty (the operator publishes no per-run list before opening). "
                        "Run lengths and drops are measured from OpenStreetMap lines, so some differ from the operator's figures. The press kit counts 82 lifts, 91 runs and 169 km for the valley including the Saint-Gervais side of the Les Houches area; this map shows the Les Houches lifts and runs only, "
                        "and leaves out Saint-Gervais' own lifts, Megève, the Vallée Blanche and Point de Vue (off-piste and ski-touring routes, no runs drawn) and the Panoramic Mont-Blanc gondola. Lift names, lengths and build years come from skiresort.com and the operator's pages; lift hours are per ski area (the operator prints one timetable per area), not per lift. "
                        "The Grands Montets summit cable cars stay closed in 2026/27. The Aiguille du Midi cable cars and the Montenvers train are sightseeing lifts with no pistes. "
                        "Buses: Chamonix Mobilité ski buses, times from the 2025/26 printed guide (the 2026/27 guide is not out); trains: Mont-Blanc Express, SNCF open timetable data (ODbL, credit SNCF). There is no live lift status for this area. "
                        "Terrain: Altitudes: IGN - RGE ALTI (Géoplateforme), Licence Ouverte 2.0, and Federal Office of Topography swisstopo, swissALTI3D (©swisstopo), for run gradients; the map surface is Copernicus GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved). "
                        "Forest data: © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. Map data © OpenStreetMap contributors, ODbL. Avalanche bulletins: Météo-France, Licence Ouverte 2.0. Many huts open with the lifts, so call ahead.")
    reg['defaults'] = {'walkRun': 'Charlanon', 'from': 'Chamonix', 'to': 'Brévent'}   # Walk starts on a long Brévent-side run in a run that exists in data.json
    RF.write_text(json.dumps(reg, ensure_ascii=False, indent=1) + '\n')
    for b in reg['bookingTowns']: print(b['key'], b['levels'])
    print([(p['name'], p['lat'], p['lon'], p['elev']) for p in pts])


if __name__ == '__main__':
    {'base': base, 'final': final}[sys.argv[1]]()
