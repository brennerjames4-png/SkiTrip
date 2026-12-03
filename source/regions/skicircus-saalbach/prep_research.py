"""Area Builder edits to the Skicircus research files, so build_region.py can read them. Re-runnable (each edit checks whether
it is already done); every edit is listed in the file's builder_edits, and changed records keep the old value beside the new.
The confirm / confirm_note fields are never touched, and no number is changed.

    python3 source/regions/skicircus-saalbach/prep_research.py

Edits (3 Dec 2026):
  lifts_official.json  osm_id for four lifts the pipeline cannot match by code or name (OSM has no ref on them and another
                       name):
                         A7 Oberschwarzachlifte      = OSM 93220496 'Oberschwarzachlift I' (the two parallel tows; OSM draws
                                                       them as two ways, I and II; the pipeline draws one line per lift, so I)
                         D1b Reiterkogel II          = OSM 1514822049 'Reiterkogelbahn II' (continues D1's top station)
                         I5 Übungslift Vorderglemm   = OSM 440930214 'Babylift Vorderglemm'
                         I6 Übungslift Viehhofen     = OSM 440930069 'Babylift Viehhofen'
                       rideDown on E1 Reckmoos Nord I: the official Tyrol Circuit (research/pack/research/day_planner.json, from the
                       saalbach.com ski-circuits page) goes F1, F2, run 110, then 'E1+E2 Reckmoos Nord I+II', E3. Run 110 ends at
                       E1's top station (1424 m) and E2 starts at E1's bottom station (1371 m), so on that circuit E1 is ridden down
                       and E2 up. Without it the map has no way from the Fieberbrunn side (F lifts) to Reckmoos and Saalbach.
  runs_official.json   Zone A (Schattberg, runs 1-15): sub_area from the map, not from an official source. The pack leaves
                       these 21 runs as 'Zone A' because no allowed source says which side they belong to. Each run gets
                       the side its OSM line ends on: the village it runs down to, or the side of the lift it ends at
                       (ZONE_A below; the measurements are in checks/zone_a.txt, made by checks/zone_a.py). The pack's
                       value stays in sub_area_research, the basis in sub_area_basis.
                       Ski routes: the pack's ski routes (research/pack/research/runs_official.json ski_routes, which
                       pack2app.py does not convert) are added to 'runs' with colour "ski route", status current and the
                       pack's own source, checked date, confirm and confirm_note. sub_area from the pack's code blocks (the
                       same rule the pack uses for runs: 30-87 Hinterglemm, 101-125 Fieberbrunn, 145-169 Saalbach, 200-222
                       Leogang); the zone-A routes 4a and 9 by the map, as above. 18 of the 19 are added: 40a is on the live
                       list twice, as a black run and as a ski route; the pack's runs keep it as the black run (OSM: '40a
                       Zwölferkogel - Nordabfahrt', advanced), so the route row is not added a second time (NOTES, Decisions).
  huts.json            lat/lon from OSM for six of the eight huts the pack has no coordinates for, each an unambiguous OSM
                       match by name inside the map box, near the lift or run the pack names (position_source on each):
                       Limbergalm, Thurneralm, Hochwartalm, Hecherhütte, Hochhörndler Hütte, Forsthofalm (Leogang). Hütten-Gaudi
                       and Schanteihütte are not in OSM by name and stay off the map.
                       Two huts moved from the pack's point to OSM (old point kept in lat_research / lon_research): Ellmaualm
                       and Wieseralm. The pack's points are in Hinterglemm village (by the Ellmauhof and Wiesergut hotels), 450 m
                       below the heights the pack's own notes give (1,506 m; about 1,500 m). OSM's only restaurant of each name is
                       at that height by the lift the pack names (Ellmaualm 60 m from the B5 Zehner 6er bottom station, terrain
                       1506 m; Wieseralm 81 m from the D1b Reiterkogel II bottom station, terrain 1491 m).
"""
import json, pathlib, re
HERE = pathlib.Path(__file__).resolve().parent
RS = HERE / 'research'
DATE = '3 Dec 2026'


def load(f): return json.loads((RS / f).read_text())


def save(f, d): (RS / f).write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')


def note(d, text):
    """one builder_edits line per file from this script (a re-run replaces it)"""
    me = f'{DATE}, Area Builder (prep_research.py)'
    d['builder_edits'] = [x for x in d.get('builder_edits', []) if not x.startswith(me)] + [text]


LIFT_OSM = {
    'A7': (93220496, "OSM way 93220496 'Oberschwarzachlift I': one of the two parallel Oberschwarzach tows (OSM 642161979 is II); the pipeline draws one line per official lift"),
    'D1b': (1514822049, "OSM way 1514822049 'Reiterkogelbahn II' (no ref), starting at the top station of D1 'Reiterkogelbahn I'"),
    'I5': (440930214, "OSM way 440930214 'Babylift Vorderglemm' (no ref), at the Schönleitenbahn valley station in Vorderglemm"),
    'I6': (440930069, "OSM way 440930069 'Babylift Viehhofen' (no ref), the only drag lift in Viehhofen"),
}

# Zone A: side from the map (checks/zone_a.txt). code -> (sub_area, basis)
S_, H_ = 'Saalbach', 'Hinterglemm'
ZONE_A = {
    '1': (S_, 'ends at the A2 Schattberg X-press II bottom station (Saalbach side; A1/A2 are Saalbach lifts)'),
    '1a': (S_, 'ends at the A1 Schattberg X-press I valley station in Saalbach'),
    '1b': (S_, 'ends on the Schattberg north face at 1584 m, 550 m from the A2 bottom station (Saalbach side)'),
    '1c': (S_, 'ends at the A1 Schattberg X-press I valley station in Saalbach'),
    '2': (S_, 'ends at the A5 Limberg 8er bottom station (Saalbach side)'),
    '2a': (S_, 'ends at the I1 Schönleitenbahn valley station in Vorderglemm (Saalbach)'),
    '3': (S_, 'ends at 1737 m on the Limberg side, 600 m above the A5 Limberg 8er bottom station (Saalbach side)'),
    '3a': (S_, 'ends at 1878 m on the Limberg side of the Schattberg (Saalbach side)'),
    '4': (S_, 'ends at 1735 m on the Limberg side, 600 m above the A5 Limberg 8er bottom station (Saalbach side)'),
    '4a': (S_, 'ski route; ends at 1780 m on the Limberg side of the Schattberg (Saalbach side)'),
    '9': (H_, 'ski route; ends 120 m from the A4 Westgipfelbahn II bottom station (Hinterglemm side)'),
    '5': (S_, 'ends at the A6 Schattberg Sprinter bottom station (A6 is a Saalbach lift in the pack)'),
    '7': (S_, 'ends at the A6 Schattberg Sprinter bottom station (A6 is a Saalbach lift in the pack)'),
    '7a': (S_, 'ends at the A6 Schattberg Sprinter bottom station (A6 is a Saalbach lift in the pack)'),
    '8': (H_, 'ends at the A4 Westgipfelbahn II bottom station (Hinterglemm side; A3/A4 are Hinterglemm lifts)'),
    '8a': (H_, 'ends at the A3 Westgipfelbahn I valley station in Hinterglemm'),
    '10': (H_, 'ends at the A9 Unterschwarzachbahn valley station in Hinterglemm'),
    '11': (H_, 'ends at the A12 Mitteregglift bottom station in Hinterglemm'),
    '12': (H_, 'ends at the A10 Bergfriedlift bottom station in Hinterglemm'),
    '13': (H_, 'ends at the A12 Mitteregglift bottom station in Hinterglemm'),
    '14': (H_, 'ends in Hinterglemm, 360 m from the A12 Mitteregglift bottom station'),
    '15': (H_, 'ends at the A3 Westgipfelbahn I valley station in Hinterglemm'),
}

RIDE_DOWN = {
    'E1': "the official Tyrol Circuit (saalbach.com ski-circuits page, in research/pack/research/day_planner.json) goes F2 Streuböden II, "
          "run 110, then 'E1+E2 Reckmoos Nord I+II': run 110 ends at E1's top station (1424 m) and E2 starts at E1's bottom station "
          "(1371 m), so E1 is ridden down from the Lärchfilzkogel side to the shared station and E2 up to Reckmoos",
}

ROUTE_BLOCKS = [(30, 87, 'Hinterglemm'), (101, 125, 'Fieberbrunn'), (145, 169, 'Saalbach'), (200, 222, 'Leogang')]

HUT_OSM = {
    'Limbergalm': (47.3639311, 12.6477903, 'OSM node 330860655 (amenity=restaurant, name Limbergalm), about 450 m from the A5 Limberg 8er bottom station the pack names'),
    'Thurneralm': (47.4028414, 12.6638498, 'OSM way 179476465 (amenity=restaurant, name Thurneralm), centre of the building, on the Kohlmais side the pack names'),
    'Hochwartalm': (47.3911592, 12.6837077, 'OSM node 291188570 (amenity=restaurant, name Hochwartalm), 70 m from the I1/I2 Schönleitenbahn middle station the pack names'),
    'Hecherhütte': (47.3750579, 12.7245793, 'OSM node 1561422013 (amenity=restaurant, name Hecherhütte, ele 1250), beside run 168 to Viehhofen as the pack says'),
    'Hochhörndler Hütte': (47.4267997, 12.5526079, 'OSM way 142782875 (amenity=restaurant, name Hochhörndler Hütte, ele 1800), centre of the building, by the E3 Hochhörndl 4er the pack names'),
    'Forsthofalm (Leogang)': (47.4362057, 12.7086923, "OSM way 219655004 (tourism=hotel, name 'Holzhotel Forsthofalm'), centre of the building: the pack describes a wooden-style hotel at Hütten 37 on the slopes; the only Forsthofalm in Leogang (OSM's other Forsthofalm, node 552386995, is a hut at the head of the Glemmtal)"),
}

HUT_MOVE = {
    'Ellmaualm': (47.3488233, 12.5789707, "OSM node 544213696 (amenity=restaurant, name Ellmaualm), 60 m from the B5 Zehner 6er bottom station the pack names, terrain 1506 m as the pack's note says; the pack's point (Hinterglemm village, by the Ellmauhof hotel, terrain 1047 m) kept in lat_research / lon_research"),
    'Wieseralm': (47.3882047, 12.5882171, "OSM way 129229821 (amenity=restaurant, name Wieseralm), centre of the building, 81 m from the D1b Reiterkogel II bottom station the pack names, terrain 1491 m ('about 1,500 m' in the pack's note); the pack's point (Hinterglemm village, by the Wiesergut hotel, terrain 1060 m) kept in lat_research / lon_research"),
}


def lifts():
    d = load('lifts_official.json')
    for L in d['lifts']:
        e = LIFT_OSM.get(L.get('num'))
        if e and L.get('osm_id') != e[0]:
            L['osm_id'] = e[0]; L['osm_id_source'] = f'Area Builder {DATE}: ' + e[1]
        why = RIDE_DOWN.get(L.get('num'))
        if why and not L.get('rideDown'):
            L['rideDown'] = True; L['rideDown_basis'] = f'Area Builder {DATE}, derived (not stated as such): ' + why
    note(d, f"{DATE}, Area Builder (prep_research.py): osm_id + osm_id_source added to A7, D1b, I5, I6 (OSM ways without the official code "
            "or name); rideDown + rideDown_basis on E1 Reckmoos Nord I (ridden down on the official Tyrol Circuit). No other field changed.")
    save('lifts_official.json', d)


def block_area(no):
    n = int(re.match(r'\d+', str(no)).group())
    return next((a for lo, hi, a in ROUTE_BLOCKS if lo <= n <= hi), None)


def runs():
    d = load('runs_official.json')
    for r in d['runs']:
        z = ZONE_A.get(str(r.get('no')))
        if z and r.get('sub_area') != z[0]:
            r.setdefault('sub_area_research', r.get('sub_area'))
            r['sub_area'] = z[0]; r['sub_area_basis'] = f'Area Builder {DATE}, map-derived (not official): ' + z[1]
    have = {str(r.get('no')) for r in d['runs']}
    pack = json.loads((RS / 'pack/research/runs_official.json').read_text())
    for o in pack['ski_routes']:
        if str(o['no']) in have: continue
        z = ZONE_A.get(str(o['no']))
        a = z[0] if z else block_area(o['no'])
        basis = (f'Area Builder {DATE}, map-derived (not official): ' + z[1]) if z else \
                f"Area Builder {DATE}: the pack's code blocks (30-87 Hinterglemm, 101-125 Fieberbrunn, 145-169 Saalbach, 200-222 Leogang), as the pack assigns runs"
        d['runs'].append({'name': None, 'sub_area': a, 'colour': 'ski route', 'kind': None, 'length_m': None, 'drop_m': None,
                          'top_m': None, 'bottom_m': None, 'status': 'current', 'no': o['no'], 'live_id_pack': o.get('id'),
                          'confirm': o.get('confirm'), 'confirm_note': o.get('confirm_note'), 'sources': o.get('sources'),
                          'checked': o.get('checked'), 'sub_area_basis': basis,
                          'added_by': f'Area Builder {DATE} from research/pack/research/runs_official.json ski_routes'})
    note(d, f"{DATE}, Area Builder (prep_research.py): zone-A runs (sub_area 'Zone A') get the side their OSM line ends on, map-derived "
            "(sub_area_research keeps 'Zone A'; checks/zone_a.txt); the pack's ski routes added to runs (18; 40a stays the black run) (colour 'ski route', "
            "added_by). No name, number, colour, length, drop, confirm or confirm_note changed.")
    save('runs_official.json', d)


def huts():
    d = load('huts.json')
    for h in d['huts']:
        e = HUT_OSM.get(h['name'])
        if e and (h.get('lat') is None or h.get('position_source')):
            h['lat'], h['lon'] = e[0], e[1]; h['position_source'] = f'Area Builder {DATE}: ' + e[2]
        m = HUT_MOVE.get(h['name'])
        if m and 'lat_research' not in h:
            h['lat_research'], h['lon_research'] = h['lat'], h['lon']
            h['lat'], h['lon'] = m[0], m[1]; h['position_source'] = f'Area Builder {DATE}: ' + m[2]
    note(d, f"{DATE}, Area Builder (prep_research.py): lat/lon + position_source from OSM for Limbergalm, Thurneralm, Hochwartalm, "
            "Hecherhütte, Hochhörndler Hütte and Forsthofalm (Leogang); Hütten-Gaudi and Schanteihütte have no OSM match and stay "
            "without coordinates. Ellmaualm and Wieseralm moved from the pack's village points to OSM at the height the pack's notes give "
            "(old point in lat_research / lon_research, basis in position_source).")
    save('huts.json', d)


if __name__ == '__main__':
    lifts(); runs(); huts()
    print('research edits done')
