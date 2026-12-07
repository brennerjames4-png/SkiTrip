"""Area Builder: the parts of region.json that come from the built map (re-runnable after every build).

    python3 source/regions/alpe-dhuez/mk_region.py

1. weather.points / weather: the research gave commune points (Wikipedia) for most places; each is snapped to the nearest drawn lift station
   named below (a real place on the map, with the lift's official altitude), as the five-more-areas builders did. `confirm` stays true.
2. bookingTowns: level split from data.json as the trip finder works it out (trip.js tripMix: share of named run length per colour), lift
   counts, plain descriptions (facts from research/area_info.json), Booking.com and Airbnb queries (research/area_info.json towns, plus the
   Huez and Les Bergers quarters of the main resort).
3. tripPrice: no sourced nightly figure (owner question Q5): the app's default (100 +- 30 EUR) written out with confirm true.
4. dataNotes: sources and attributions (OSM/ODbL, IGN RGE ALTI line from TERRAIN.md, Copernicus GLO-30, WorldCover, Météo-France).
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
W = [("Vaujany (Vaujany-Alpette base)", "valley, Vaujany (north, lowest village base)", "Vaujany-Alpette", 'bottom'),
     ("Oz-en-Oisans (Eau d'Olle Express top)", "valley, Oz (north-west)", "Eau d'Olle Express", 'top'),
     ("Huez (Huez Express base)", "valley, Huez village (south-west, lowest resort point)", "Huez Express", 'bottom'),
     ("Villard-Reculas (Le Villarais base)", "mid, Villard-Reculas (west)", "Le Villarais", 'bottom'),
     ("Auris-en-Oisans (Auris Express base)", "mid, Auris (south)", "Auris Express", 'bottom'),
     ("Alpe d'Huez (Alpe Express base)", "village, Alpe d'Huez resort centre", "Alpe Express", 'bottom'),
     ("Chalvet Express (top)", "mid-high, Sarenne side (south-east)", "Chalvet Express", 'top'),
     ("Pic Blanc (cable car top)", "top, Pic Blanc, highest lift", "Pic Blanc", 'top'),
     ("Pic Blanc 2 (top station)", "mid-high, Pic Blanc 2 top", "Pic Blanc 2", 'top'),
     ("Poutran 2 (top)", "high, Poutran / Oz 3300 side", "Poutran 2", 'top')]
pts = []
for n, role, lift, end in W:
    la, lo, el = st(lift, end); pts.append(dict(name=n, role=role, lat=la, lon=lo, elev=int(el), confirm=True))
reg['weather'].update(lat=pts[5]['lat'], lon=pts[5]['lon'], elev=pts[5]['elev'], name=pts[5]['name'], points=pts)
reg['origin'] = O


def mix(areas):
    m = dict(G=0, B=0, R=0, K=0, U=0, O=0)
    for r in D['runs']:
        if r.get('n') and r['a'] in areas: m[r['k'] if r['k'] in m else 'O'] += r['L']
    t = sum(m.values()) or 1
    return {**{k: round(m[k] / t * 100) for k in 'GBRKO'}, 'km': round(t / 1000, 1), 'lifts': sum(1 for l in D['lifts'] if l['a'] in areas)}


HOW = ("Share of named run length on the map (data.json), as the trip finder works it out (trip.js tripMix); O = snowparks and ski paths. "
       "The operator publishes 34 green, 31 blue, 30 red and 16 black runs for the whole domain but no per-village table, so there is no official table to compare.")
T = [("alpe-dhuez", "Alpe d'Huez", ["Alpe d'Huez", "Pic Blanc"], "Alpe d'Huez",
      "Alpe d'Huez is the hub of the domain: a big, sunny, purpose-built resort at about 1,860 m with the Pic Blanc (3,330 m) lifts, the long Sarenne black run and a fast gondola up from Huez village. Most of the après and shops are here, and Auris, Oz, Vaujany and Villard-Reculas are all reached from it by lift and run.",
      [("Alpe d'Huez", "Alpe d'Huez, France", "L-Alpe-d-Huez--France"), ("Huez", "Huez, France", "Huez--France"), ("Les Bergers (Alpe d'Huez)", "Les Bergers, Alpe d'Huez, France", "Les-Bergers--Alpe-d-Huez--France")]),
     ("auris", "Auris-en-Oisans", ["Auris-en-Oisans"], "Auris-en-Oisans",
      "Auris is a quiet village at about 1,600 m on the south side of the domain, linked to Alpe d'Huez by the Alpauris chair. Few places to eat and drink, so it suits families who mostly ski. Its lifts close a week early, on 18 April 2027.",
      [("Auris-en-Oisans", "Auris-en-Oisans, France", "Auris--France")]),
     ("oz", "Oz-en-Oisans", ["Oz-en-Oisans"], "Oz-en-Oisans",
      "Oz is a small resort at about 1,350 m, sold by the operator as Oz 3300. The Eau d'Olle Express gondola brings you up from the valley, and the Poutran and Alpette lifts lead on to the rest of the domain.",
      [("Oz-en-Oisans", "Oz-en-Oisans, France", "Oz-en-Oisans--France")]),
     ("vaujany", "Vaujany", ["Vaujany"], "Vaujany",
      "Vaujany is the lowest village of the domain, at about 1,250 m: an old village with a lively centre and a cable car straight up to the Alpette. The Montfrais side has its own gentle slopes.",
      [("Vaujany", "Vaujany, France", "Vaujany--France")]),
     ("villard-reculas", "Villard-Reculas", ["Villard-Reculas"], "Villard-Reculas",
      "Villard-Reculas is a small sunny village at about 1,500 m, linked to Alpe d'Huez by the Le Villarais chair. Very quiet, with one bar; its lifts close on 18 April 2027.",
      [("Villard-Reculas", "Villard-Reculas, France", "Villard-Reculas--France")])]
reg['bookingTowns'] = [dict(key=k, title=t, subAreas=sa, mapTown=mt, levels=dict(mix(sa), how=HOW), desc=d, stays=[dict(name=n, booking=b, airbnb=a) for n, b, a in stays]) for k, t, sa, mt, d, stays in T]
reg['tripPrice'] = dict(price=100, pm=30, perPerson=True, basis='No sourced nightly price for Alpe d\'Huez (owner question Q5). The app default, 100 EUR each a night give or take 30, is written out here so the card marks it unconfirmed. Booking.com city pages gave GBP figures only (2-star about GBP 116 a night for two, 3-star averages GBP 252 per aggregator), not converted.',
                       source='research/area_info.json towns[].tripPrice (checked 7 Dec 2026)', checked='2026-12-07', confirm=True)
reg['dataNotes'] = ("Lifts and runs are OpenStreetMap geometry. Run names follow the official piste map (labels, 2026/27); colours are OSM's piste:difficulty (the operator's per-run list is not published as text). "
                    "Run lengths and drops are measured from OpenStreetMap lines, so some are shorter than the operator's figures (for example Sarenne about 8.4 km measured against 16 km officially, La Fare 2.7 against 4.7 km); the operator publishes no run-length list we can read. "
                    "Lift altitudes and lengths come from the operator's pages, skiresort.com and OSM; lift hours exist for only 18 lifts (first week, provisional) and the map marks the rest unconfirmed. "
                    "Buses are the free Résalp shuttles (Autocars Résalp open data via data.gouv.fr, ODbL). There is no live lift status for this area. "
                    "Terrain: Altitudes: IGN - RGE ALTI (Géoplateforme), Licence Ouverte 2.0, for run gradients; the map surface is Copernicus GLO-30 (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved). "
                    "Forest data: © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium. Map data © OpenStreetMap contributors, ODbL. Avalanche bulletins: Météo-France, Licence Ouverte 2.0. Many huts open with the lifts, so call ahead.")
(HERE / 'region.json').write_text(json.dumps(reg, ensure_ascii=False, indent=1) + '\n')
for b in reg['bookingTowns']: print(b['key'], b['levels'])
print([(p['name'], p['lat'], p['lon'], p['elev']) for p in pts])
