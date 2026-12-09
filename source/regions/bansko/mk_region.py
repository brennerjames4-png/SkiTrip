"""Area Builder: region.json for Bansko. Re-runnable.

    python3 source/regions/bansko/mk_region.py base     # before the first build: names, bbox, area, subArea, keys
    python3 source/regions/bansko/mk_region.py final    # after a build: weather points, bookingTowns, tripPrice, dataNotes (needs data.json)
"""
import json, pathlib, math, sys
HERE = pathlib.Path(__file__).resolve().parent
RF = HERE / 'region.json'
OPEN, CLOSE = '2026-12-01', '2027-04-11'
AREA_NOTE = ("One operator (Yulen AD, banskoski.com): the town gondola (6.2 km, 601 m vertical) from Bansko up to Banderishka Poliana, the chairlifts on to Shiligarnika, "
             "Plato and Todorka, and two ski roads back to town. Season dates are the operator's price page (1 Dec to 11 Apr); the official launch is 19 Dec 2026 and lifts open in stages "
             "(5 of 14 ran on 7 Dec).")


def base():
    reg = json.loads(RF.read_text()) if RF.exists() else {}
    reg.update({
        "slug": "bansko", "name": "Bansko", "shortName": "Bansko", "resortName": "Bansko",
        "headline": "Bansko · Chalin Valog · Banderishka Poliana · Shiligarnika · Todorka", "headlineShort": "Bansko",
        "placesText": "Bansko, Bulgaria: the Pirin mountains' biggest ski area, one gondola from the old town up to Banderishka Poliana, chairlifts on to Shiligarnika, Plato and Todorka, and a ski road back to town",
        "country": "BG", "countries": ["BG"], "mapVersion": "bansko-v1", "tz": "Europe/Sofia",
        "origin": {"lat": 41.795, "lon": 23.45}, "bbox": {"s": 41.735, "w": 23.375, "n": 41.855, "e": 23.52}, "hBase": 500,
        "difficulty": "bg", "currency": "EUR", "liftOpenDefault": "08:45",
        "season": {"start": OPEN, "end": CLOSE},
        "hidden": True, "showUnconfirmed": True, "gmSuffix": "Bulgaria",
        "camera": {"tx": 0, "tz": 0, "r": 10000, "rPhone": 16000, "th": -0.5, "ph": 0.92},
        "skirt": {"base": 1800, "amp": 600, "bumps": []},
        "areas": [dict(name="Bansko", label="Bansko", town="Bansko", dbName="Bansko", open=OPEN, close=CLOSE, notes=AREA_NOTE)],
        "subAreas": [dict(name="Bansko", area="Bansko", town="Bansko", resort="Bansko")],
        "seasonNote": ("Season 1 Dec 2026 to 11 Apr 2027 (operator price page; weather and snow can change the dates). The operator's official launch is 19 Dec 2026 and the lifts open in stages: "
                       "on 7 Dec only the gondola and four other lifts ran. Hours: gondola 08:30 to 17:00; Banderitsa 2 from 09:00 (last ride up 16:15); Plato from 09:00 (last ride up 16:00); all other lifts 08:45 to 16:15. "
                       "No live lift or slope status is shown: the operator's site has no data feed and its terms do not allow reuse. There is no rated avalanche bulletin for Bulgaria, so SkiTrip shows no off-piste information here."),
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
    W = [("Bansko (gondola base)", "valley, Bansko town, the gondola station", "Gondola Bansko - Chalin Valog", 'bottom'),
         ("Chalin Valog (gondola mid-station)", "mid, Chalin Valog, 1,467 m", "Gondola Bansko - Chalin Valog", 'top'),
         ("Banderishka Poliana (gondola top)", "mid, Banderishka Poliana, the hub of the ski area", "Gondola Chalin Valog - Banderishka Poliana", 'top'),
         ("Shiligarnika (chair bottom)", "mid, Shiligarnika, junction of several runs", "Shiligarnika", 'bottom'),
         ("Kolarski (chair top)", "mid, Kolarski", "Kolarski", 'top'),
         ("Plato (chair top)", "top, Plato plateau", "Plato", 'top'),
         ("Mosta (chair top)", "top, east side, Mosta", "Mosta", 'top'),
         ("Banderitsa 1 (chair top)", "top, Banderitsa", "Banderitsa 1", 'top'),
         ("Banderitsa 2 (chair top)", "top, highest chair in the area", "Banderitsa 2", 'top'),
         ("Todorka (chair top)", "top, Todorka", "Todorka", 'top')]
    src = 'drawn lift station, OpenStreetMap geometry (read 8 Dec 2026); altitude from the lift table (remontees-mecaniques.net via the operator list), else the terrain model'
    pts = []
    for n, role, lift, end in W:
        la, lo, el = st(lift, end); pts.append(dict(name=n, role=role, lat=la, lon=lo, elev=int(el), confirm=True, source=src))
    reg['weather'].update(lat=pts[0]['lat'], lon=pts[0]['lon'], elev=pts[0]['elev'], name=pts[0]['name'], points=pts, model='best_match')
    reg['weather']['modelNote'] = 'best_match resolves to the ICON-EU model for Bulgaria (hourly temperature identical to icon_seamless and icon_eu in a test request of 8 Dec 2026; ECMWF, GFS and Meteo-France differ).'

    m = dict(G=0, B=0, R=0, K=0, U=0, O=0)
    for r in D['runs']:
        if r.get('n'): m[r['k'] if r['k'] in m else 'O'] += r['L']
    t = sum(m.values()) or 1
    mix = {**{k: round(m[k] / t * 100) for k in 'GBRKO'}, 'km': round(t / 1000, 1), 'lifts': len(D['lifts'])}
    HOW = ("Share of named run length on the map (data.json), as the trip finder works it out (trip.js tripMix); O = snowparks and ski paths. Bansko has no green runs: the blue runs are the beginner runs. "
           "The operator publishes no per-run lengths and no total (older sources say 75 km including the ski roads and 35% beginner, 40% intermediate, 25% advanced), so there is no current official table to compare.")
    Q = {x['name']: x for x in A['towns']}['Bansko']
    desc = ("Bansko is an old mountain town at about 936 m in the Pirin mountains, and the only base for this ski area: the gondola station is at the edge of town, so most hotels are a short walk or hotel shuttle away. "
            "The 6 km gondola climbs through Chalin Valog to Banderishka Poliana, from where chairlifts serve the runs and a ski road leads back to town. Runs are mostly easy and intermediate, with two black runs and no green ones. "
            "The old town has many mehanas (Bulgarian taverns), bars and clubs; there is no public bus to the lifts that we could find. Razlog, about 9 km north, has no lift access.")
    reg['bookingTowns'] = [dict(key='bansko', title='Bansko', subAreas=['Bansko'], mapTown='Bansko', levels=dict(mix, how=HOW), desc=desc,
                                stays=[dict(name='Bansko', booking=Q['booking_query'], airbnb=Q['airbnb_query'])])]
    reg['tripPrice'] = dict(price=45, pm=20, perPerson=True,
                            basis=("No dated 2026/27 nightly price was found. Booking.com's Bansko city page gives all-year GBP averages per night (3-star about 57, 4-star about 97, 5-star about 148, not season-specific). "
                                   "Half a double room at 3 to 4 stars, converted at roughly 1.15 EUR per GBP (the builder's approximation, no rate was sourced), is about 33 to 56 EUR a head; 45 EUR with a wide margin is shown. "
                                   "Peak-season and holiday weeks cost more. Owner question Q5."),
                            source="https://www.booking.com/city/bg/bansko.en-gb.html (via research/area_info.json towns[].tripPrice_note, checked 7 Dec 2026)", checked='2026-12-07', confirm=True)
    reg['dataNotes'] = ("Lifts and runs are OpenStreetMap geometry. Run names, numbers and colours follow the operator's run list (17 numbered runs and four connectors; blue, red and black, no green); "
                        "the operator publishes no run lengths, drops or altitudes, so lengths and drops are measured on the map (about) and carry that mark. The two ski roads (Ski road No. 1 and No. 2) are orange on the official map "
                        "and are drawn blue here: they are the groomed way home to town. Lift names, lengths and types follow the operator's lift table; altitudes and ride times are from remontees-mecaniques.net, a third-party database "
                        "(the operator gives only the rise). The gondola is drawn as two sections joined at the Chalin Valog mid-station. Ski road No. 1 is drawn from the bottom of Shiligarnika to the gondola base (about 7.9 km); the operator's old catalogue gives 16 km for the whole way from Todorka peak to town, which on this map is the runs from the top (such as Todorka, Kolarski and Stara pista) joined to the ski road. The base altitudes of Kolarski (1,598 m) and Mosta (1,626 m) are worked out from the top altitude and the operator's rise, because the third-party database figures contradicted the operator. Tsarna Mogila is closed (operator list, 7 Dec 2026; the 2016 catalogue also counts it closed) and shown closed all season. "
                        "Lifts open in stages from 1 Dec (the operator's price page; the official launch is 19 Dec). Lift hours are the operator's, one set for all lifts apart from the gondola, Banderitsa 2 and Plato. "
                        "There is no live lift status (the operator's site has no feed and its terms do not allow reuse), no avalanche bulletin (none is published as data for Bulgaria) and no public bus to the gondola. "
                        "Terrain is the Copernicus GLO-30 elevation model (produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved); "
                        "it is a 30 m surface model, so run gradients are approximate. Forest data: © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium, CC BY 4.0. "
                        "Map data © OpenStreetMap contributors (ODbL). Many huts open with the lifts, so call ahead.")
    reg['defaults'] = {'walkRun': 'Shiligarnik 2', 'from': 'Bansko', 'to': 'Bla-Bla Restaurant'}
    RF.write_text(json.dumps(reg, ensure_ascii=False, indent=1) + '\n')
    print(mix); print([(p['name'], p['lat'], p['lon'], p['elev']) for p in pts])


if __name__ == '__main__':
    {'base': base, 'final': final}[sys.argv[1]]()
