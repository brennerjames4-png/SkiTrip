"""Round 2: weather points snapped to drawn lift stations, camera, bookingTowns (level split from data.json) and gpsExclude into region.json.
Re-runnable after a build:  python3 source/regions/paradiski/mk_region_r2.py"""
import json, math, pathlib
H = pathlib.Path(__file__).resolve().parent
D = json.load(open(H / 'data.json')); reg = json.load(open(H / 'region.json'))
O = reg['origin']; KX = 111320 * math.cos(O['lat'] * math.pi / 180); KY = 111190
ll = lambda x, z: (round(O['lat'] - z / KY, 5), round(O['lon'] + x / KX, 5))
L = {l['n']: l for l in D['lifts']}
def st(n, end):
    l = L[n]; p = l['p']; i = 0 if end == 'b' else len(p) - 2
    return ll(p[i], p[i + 1]), l['zb'] if end == 'b' else l['zt']
pts = [("Villaroger (Villaroger gondola base)", "valley, Villaroger (east, lowest Les Arcs point)", 'Villaroger', 'b'),
       ("Champagny-en-Vanoise (Champagny gondola base)", "valley, Champagny (south)", 'Champagny', 'b'),
       ("Montchavin (Montchavin chair base)", "valley, Montchavin-Les Coches (west)", 'Montchavin', 'b'),
       ("Peisey (Peisey chair base)", "valley, Peisey-Nancroix (Les Arcs)", 'Peisey', 'b'),
       ("Arc 1800 (Villards gondola base)", "village, Arc 1800 (Les Arcs, mid)", 'Villards', 'b'),
       ("Arc 2000 (Varet gondola base)", "village, Arc 2000 (Les Arcs, high)", 'Varet', 'b'),
       ("Aiguille Rouge (cable car top)", "top, highest Les Arcs lift", 'Aiguille Rouge', 't'),
       ("Plagne Centre (Funiplagne base)", "village, Plagne Centre (La Plagne)", 'Funiplagne Grande Rochette', 'b'),
       ("Belle Plagne (Col de Forcle base)", "village, Belle Plagne area (La Plagne, east): nearest drawn lift station to the village", 'Col de Forcle', 'b'),
       ("Roche de Mio (Roche de Mio 2 top)", "top, La Plagne", 'Roche de Mio 2', 't')]
wp = []
for nm, role, l, e in pts:
    (la, lo), z = st(l, e); wp.append(dict(name=nm, role=role, lat=la, lon=lo, elev=z, confirm=True))
reg['weather'] = dict(lat=wp[5]['lat'], lon=wp[5]['lon'], elev=wp[5]['elev'], name="Arc 2000 (Varet gondola base)", model="best_match", confirm=True, points=wp)
xs = [l['p'][i] for l in D['lifts'] for i in range(0, len(l['p']), 2)]; zs = [l['p'][i] for l in D['lifts'] for i in range(1, len(l['p']), 2)]
reg['camera'] = dict(tx=round((min(xs) + max(xs)) / 2), tz=round((min(zs) + max(zs)) / 2), r=30000, rPhone=40000, th=-0.5, ph=0.92)
def mix(areas):
    m = dict(G=0, B=0, R=0, K=0, U=0, O=0)
    for r in D['runs']:
        if r.get('n') and r['a'] in areas: m[r['k'] if r['k'] in m else 'O'] += r['L']
    t = sum(m.values()) or 1
    return {**{k: round(m[k] / t * 100) for k in 'GBRKO'}, 'km': round(t / 1000, 1), 'lifts': sum(1 for l in D['lifts'] if l['a'] in areas)}
HOW = "Share of named run length on the map (data.json), as the trip finder works it out (trip.js tripMix); O = snowparks and ski paths. The operators publish no per-colour length table for the whole of Paradiski, so there is no official table to compare."
T = [("la-plagne", "La Plagne", ["Plagne Centre", "Aime 2000", "Plagne Bellecôte", "Glacier / Live 3000"], "Plagne Centre",
      "La Plagne is one half of Paradiski: purpose-built high villages at about 1,800 to 2,100 m (Plagne Centre, Aime 2000, Plagne 1800, Plagne Villages and Soleil, Plagne Bellecôte and Belle Plagne) that link by lifts and a free shuttle. The Bellecôte glacier above them goes up to 3,250 m, and the Vanoise Express leads across to Les Arcs.",
      [("Plagne Centre", "Plagne Centre, La Plagne, France", "Plagne-Centre--La-Plagne--France"), ("Aime 2000", "Aime 2000, La Plagne, France", "Aime-2000--La-Plagne--France"), ("Belle Plagne", "Belle Plagne, La Plagne, France", "Belle-Plagne--La-Plagne--France"), ("Plagne Bellecôte", "Plagne Bellecôte, La Plagne, France", "Plagne-Bellecote--La-Plagne--France"), ("Plagne Soleil", "Plagne Soleil, La Plagne, France", "Plagne-Soleil--La-Plagne--France"), ("Plagne 1800", "Plagne 1800, La Plagne, France", "Plagne-1800--La-Plagne--France")]),
     ("montchavin", "Montchavin–Les Coches", ["Montchavin – Les Coches"], "Montchavin",
      "Montchavin and Les Coches are the old-village end of La Plagne, at about 1,250 to 1,450 m. Gondolas and chairs climb to the La Plagne pistes, and the Vanoise Express leaves from here for Les Arcs. The season here is listed to 17 April.",
      [("Montchavin", "Montchavin, La Plagne, France", "Montchavin--La-Plagne--France"), ("Les Coches", "Les Coches, La Plagne, France", "Les-Coches--La-Plagne--France")]),
     ("champagny-montalbert", "Champagny–Montalbert", ["Champagny-en-Vanoise", "Montalbert"], "Montalbert",
      "Champagny-en-Vanoise and Montalbert are the quiet low villages of La Plagne, each with its own gondola into the area. Both are listed to 17 April.",
      [("Champagny-en-Vanoise", "Champagny-en-Vanoise, France", "Champagny-en-Vanoise--France"), ("Montalbert", "Montalbert, La Plagne, France", "Plagne-Montalbert--France")]),
     ("les-arcs", "Les Arcs", ["Arc 1600", "Arc 1800", "Arc 2000", "Bourg-Saint-Maurice"], "Arc 1800",
      "Les Arcs is the other half of Paradiski: four purpose-built villages at Arc 1600, 1800, 1950 and 2000 on the slopes above Bourg-Saint-Maurice, with the Aiguille Rouge cable car to 3,226 m. The Arc-en-Ciel funicular lifts you from Bourg-Saint-Maurice to Arc 1600 in about 7 minutes.",
      [("Arc 1600", "Arc 1600, Les Arcs, France", "Arc-1600--Les-Arcs--France"), ("Arc 1800", "Arc 1800, Les Arcs, France", "Arc-1800--Les-Arcs--France"), ("Arc 1950", "Arc 1950, Les Arcs, France", "Arc-1950--Les-Arcs--France"), ("Arc 2000", "Arc 2000, Les Arcs, France", "Arc-2000--Les-Arcs--France"), ("Bourg-Saint-Maurice", "Bourg-Saint-Maurice, France", "Bourg-Saint-Maurice--France")]),
     ("peisey-villaroger", "Peisey-Vallandry and Villaroger", ["Peisey-Vallandry", "Villaroger"], "Peisey-Vallandry",
      "Peisey-Vallandry is the traditional Savoyard end of Les Arcs, with the villages of Peisey-Nancroix, Plan Peisey and Vallandry on the Vanoise Express side. Villaroger, the lowest point of the Les Arcs lift area (about 1,200 m), is reached by a new 10-seat gondola.",
      [("Peisey-Vallandry", "Peisey-Vallandry, France", "Peisey-Vallandry--France"), ("Villaroger", "Villaroger, France", "Villaroger--France")])]
reg['bookingTowns'] = [dict(key=k, title=t, subAreas=sa, mapTown=mt, levels=dict(mix(sa), how=HOW), desc=d, stays=[dict(name=n, booking=b, airbnb=a) for n, b, a in stays]) for k, t, sa, mt, d, stays in T]
reg['gpsExclude'] = [[45.40, 6.865, 45.51, 6.95], [45.60, 6.835, 45.70, 6.95]]
reg['gpsExcludeNote'] = "Tignes (south-east corner) and the foot of La Rosière (north-east) lie inside the terrain box; their pistes are not drawn and GPS there does not count as inside Paradiski."
reg['avalancheNote'] = "FR-06 Haute-Tarentaise (Peisey-Vallandry, Les Arcs, Villaroger) and FR-10 Vanoise (La Plagne, Montalbert, Montchavin - Les Coches, Champagny; Meteo-France BRA). Placed by point-in-polygon on the EAWS FR micro-regions (verifier, 6 Dec 2026)."
for a in reg['areas']:
    if a['name'] == 'Bourg-Saint-Maurice':
        a['close'] = '2027-04-25'; a['notes'] = "No pistes: the Arc-en-Ciel funicular takes you up to Arc 1600 (7 min). Open 12 Dec 2026 to 25 Apr 2027 (funicular page); hours 07:30 to 21:00, departures every 30 min (lesarcs.com)."
reg['live'] = {"adapter": "paradiski", "source": "https://public.lumiplay.link/interactive-map/v1/map/e6302a83-ce5b-4717-bab8-4f282b1083d7/dynamicPoiData (La Plagne) and https://www.lesarcs.com/en/practical-guide-les-arcs/ski-resorts-and-ski-lifts (Les Arcs, Peisey-Vallandry, Villaroger)",
  "credit": "La Plagne (Lumiplan / Lumiplay map feed) and Les Arcs (lesarcs.com)", "every": "daily", "after": "09:45", "minItems": 400,
  "valleys": {"ARC 1600": ["Arc 1600", "Bourg-Saint-Maurice"], "ARC 1800": ["Arc 1800"], "ARC 2000": ["Arc 2000"], "PEISEY-VALLANDRY": ["Peisey-Vallandry"], "VILLAROGER": ["Villaroger"]},
  "alias": {"Funiculaire Arc-en-Ciel (Les Arcs Express)": "Funiculaire", "Saint-Jacques": "St Jacques", "Pr\u00e9-Saint-Esprit": "Pre St Esprit"},
  "note": "La Plagne lifts and runs are matched by the Lumiplay id (data.json id); the Les Arcs page has no ids, so its items are matched by sector and name. The Vanoise Express has no live source and keeps its season calendar."}
json.dump(reg, open(H / 'region.json', 'w'), ensure_ascii=False, indent=1)
for b in reg['bookingTowns']: print(b['key'], b['levels'])
print(reg['camera'])
