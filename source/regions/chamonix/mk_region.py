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
     "Rack railway from Chamonix to the Mer de Glace at Montenvers: no pistes. The train runs from 5 Dec; the Mer de Glace gondola and ice cave from 19 Dec."),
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


if __name__ == '__main__':
    {'base': base}[sys.argv[1]]() if sys.argv[1] == 'base' else None
