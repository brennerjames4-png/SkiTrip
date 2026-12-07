"""Fill research gaps for Gudauri from OpenStreetMap (area-local; shared code untouched).

    <python with rasterio> source/regions/gudauri/prep_research.py [--apply]

Idempotent. Steps (round 1, 7 Dec 2026):
1. research/lifts_official.json: type_letter 'd' (drag) -> 's' (the pipeline's surface-lift letter, as Mayrhofen); sub-area "Kobi (Kazbegi side)" -> "Kobi";
   osm_id for the three Kobi-chain gondolas whose OSM way carries another name than the operator list (Firni (Kobi Pass) = OSM "Firni",
   Kobi = OSM "Kobi 2", Truso = OSM "Kobi 1": OSM numbers the chain from the Kazbegi valley end, the operator from the Gudauri end).
2. research/spots.json and research/huts.json: coordinates from OSM (named bars, restaurants, cafes inside the bbox, matched by name), see fill_places().
"""
import sys, json, pathlib
HERE = pathlib.Path(__file__).resolve().parent
CHECKED = '2026-12-07'
LIFT_IDS = {   # official name -> (OSM way, note)
    'Firni (Kobi Pass)': (663643826, 'OSM way "Firni" (gondola, Gudauri side to Kobi Pass)'),
    'Kobi': (665084640, 'OSM way "Kobi 2": the middle piece of the chain (Kobi Pass to the middle station); the operator calls it Kobi (Kobi-Gudauri 2)'),
    'Truso': (665084641, 'OSM way "Kobi 1": the Kazbegi valley piece (valley station to the middle station); the operator calls it Truso (Kobi-Gudauri 3)'),
}


def lifts(apply):
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text()); n = 0
    for o in lo['lifts']:
        if o.get('type_letter') == 'd': o['type_letter'] = 's'; n += 1
        if o.get('sub_area') == 'Kobi (Kazbegi side)': o['sub_area'] = 'Kobi'; n += 1
        if o['name'] in LIFT_IDS and not o.get('osm_id'):
            i, note = LIFT_IDS[o['name']]; o['osm_id'] = i; n += 1
            o['osm_id_source'] = f'OpenStreetMap way/{i}, paired by the builder {CHECKED}: {note}'
    print(f'lifts: {n} changes')
    if apply and n: f.write_text(json.dumps(lo, ensure_ascii=False, indent=2) + '\n')


ALT_CONFLICT = {   # lift -> (end nulled, operator figure, why): the operator altitude is >100 m from the OSM station on the terrain, and the OSM line length agrees with the operator length
    'Kikilo': ('base_m', 2500, 'OSM line 1294 m (operator 1400 m); terrain at the OSM bottom station 2342 m, 158 m below the operator base 2500 m, and the Kikilo 1/2 piste ends meet that station at 2341-2448 m'),
    'New Goodaura': ('top_m', 2560, 'OSM line 1234 m (operator 1300 m); terrain at the OSM top station 2383 m, 177 m below the operator top 2560 m, and three OSM pistes start at that station (2383 m)'),
}


def altitudes(apply):
    """Kikilo base and New Goodaura top: the operator figure is not used (it would draw a 10 degree lift from a station that is not where OSM and the
    terrain put it); the terrain height at the OSM end is used instead (the pipeline's `no official altitude` path), the operator figure kept in the row and on the card"""
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text()); n = 0
    for o in lo['lifts']:
        if o['name'] in ALT_CONFLICT and o.get(ALT_CONFLICT[o['name']][0]) is not None:
            k, v, why = ALT_CONFLICT[o['name']]
            o[k + '_operator'] = o[k]; o[k] = None; n += 1
            o['confirm'] = True
            o['note'] = f'Altitude conflict: the operator list gives {v} m for the {"bottom" if k == "base_m" else "top"} station; OpenStreetMap and the terrain model put it lower ({why}). The map and card use the terrain height of the OSM station (about, +-15 m).'
            o['confirm_note'] = ((o.get('confirm_note') or '') + ' Operator altitude not used, see note.').strip()
        if o['name'] == 'Snow Park' and 'drawn line' not in (o.get('note') or ''):
            o['note'] = 'Drawn line 839 m (OpenStreetMap chairlift way "Snow Park", the old chair); the operator list says the chair was replaced by a drag lift of 620 m: the line may differ from the drag.'; n += 1
            o['confirm'] = True; o['confirm_note'] = ((o.get('confirm_note') or '') + ' OSM still draws the old chair line.').strip()
    print(f'altitudes: {n} changes')
    if apply and n: f.write_text(json.dumps(lo, ensure_ascii=False, indent=2) + '\n')


# research name -> (OSM element, note, new fields); matched by hand on the 7 Dec 2026 Overpass answer (names in Georgian script are translations: marked confirm)
SPOT_OSM = {
    'Spice Garden': ('node/12370404054', None), 'Friends': ('node/13382152683', None), 'Haveli Restaurant': ('node/13382159816', 'OSM name "Haveli"'),
    'Drunk Cherry': ('node/13097397713', 'OSM name is the Georgian "მთვრალი ალუბალი", which translates as Drunk Cherry: the match is the builder\'s reading, not stated by any source'),
    'Cafe Gondola': ('node/12520879906', 'OSM "Gondola" (restaurant, 09:00-00:00) by the gondola base; the blog\'s Cafe Gondola is taken to be this place: not confirmed'),
}
# OSM-only places added (nothing in the research): name, ascii, village, kind, OSM element, note
SPOT_ADD = [
    ('Powder Bar', 'Powder Bar', 'New Gudauri', 'après', 'node/5280161028', 'Bar; OSM hours Mo-Su 15:00-02:00 (not confirmed for 2026/27).'),
    ('ესკიმოსი', 'Eskimosi', 'Gudauri', 'après', 'node/7085540886', 'Bar; OSM hours Mo-Su 18:00-03:00. Name romanised by the builder (OSM gives Georgian only).'),
    ('ყინულის ბარი', 'Ice Bar', 'Gudauri', 'après', 'node/13941722196', 'Cafe-bar (OSM amenity=cafe); Georgian name means Ice Bar. Romanised by the builder.'),
    ('Hee Haw Gastro-bar Gudauri', 'Hee Haw Gastro-bar Gudauri', 'Gudauri', 'après', 'node/13097397531', 'Bar in the gondola base area.'),
    ('Habibi', 'Habibi', 'Gudauri', 'restaurant', 'node/11500232351', 'Restaurant in Gudauri village (OSM only).'),
    ('Ati Ambavi restaurant Gudauri', 'Ati Ambavi restaurant Gudauri', 'Gudauri', 'restaurant', 'node/11438570100', 'Restaurant in Gudauri village; OSM hours Mo-Su 17:00-23:00.'),
    ('Gudauri Hills', 'Gudauri Hills', 'New Gudauri', 'restaurant', 'node/13936633747', 'Restaurant (OSM only).'),
]
# on-mountain places from OSM: (name, ascii, OSM element, near, apres, note)
HUT_ADD = [
    ('Vitamin Cafe', 'Vitamin Cafe', 'node/4685037390', 'mid-mountain, between the Soliko top and Kudebi bottom', False, 'Mountain cafe by the Kudebi lift area (OSM amenity=cafe).'),
    ('Kudebi top cafe (Vitamin)', 'Kudebi top cafe (Vitamin)', 'node/11184488656', 'Kudebi top station', False, 'Cafe at the Kudebi top (OSM name "ვიტამინი", Georgian for Vitamin; a second cafe node "Kudebi - 2" stands beside it).'),
    ('2300', '2300', 'node/13938566461', 'above New Goodaura top', False, 'Mountain cafe named 2300 (OSM amenity=cafe).'),
]


def places(apply):
    sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
    from regionkit import fetch
    from regionkit.fetch import overpass
    fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
    q = ('[out:json][timeout:120];(nwr["name"]["amenity"~"^(bar|pub|restaurant|cafe|nightclub|fast_food|biergarten)$"](42.44,44.43,42.585,44.565);'
         'nwr["name"]["tourism"~"^(alpine_hut|wilderness_hut|chalet)$"](42.44,44.43,42.585,44.565);nwr["name"]["shop"="ski"](42.44,44.43,42.585,44.565);'
         'nwr["name"]["amenity"="ski_rental"](42.44,44.43,42.585,44.565););out center tags;')
    data, meta = overpass(q, 'gudauri-venues')
    by = {f"{e['type']}/{e['id']}": e for e in data['elements']}
    def pos(k):
        e = by[k]; c = e if e['type'] == 'node' else e['center']; return round(c['lat'], 6), round(c['lon'], 6), e['tags']
    src = lambda k: f'https://www.openstreetmap.org/{k}'
    stamp = f"OpenStreetMap {{k}} (Overpass, data as of {meta['osm_base'][:10]}, read {CHECKED})"
    f = HERE / 'research/spots.json'; sp = json.loads(f.read_text()); n = 0
    for s in sp['spots']:
        if s['name'] in SPOT_OSM and s.get('lat') is None:
            k, note = SPOT_OSM[s['name']]; la, lo, t = pos(k); s['lat'], s['lon'] = la, lo; n += 1
            s['coord_source'] = stamp.format(k=k); s['sources'] = s['sources'] + [src(k)]
            if t.get('opening_hours') and not s.get('hours'): s['hours'] = t['opening_hours'] + ' (OpenStreetMap, not confirmed)'
            s['confirm_note'] = ((s.get('confirm_note') or '').replace('No coordinates found (OSM unreachable, see gaps). ', '') + ' Position from OpenStreetMap' + (f': {note}.' if note else '.')).strip()
    have = {s['name'] for s in sp['spots']}
    for nm, asc, v, kind, k, note in SPOT_ADD:
        if nm in have: continue
        la, lo, t = pos(k); n += 1
        sp['spots'].append(dict(name=nm, name_ascii=asc, village=v, part='', lat=la, lon=lo, kind=kind, hours=(t.get('opening_hours') + ' (OpenStreetMap)') if t.get('opening_hours') else None,
                                phone=None, note=note, source=src(k), sources=[src(k)], coord_source=stamp.format(k=k), confirm=True,
                                confirm_note='Only OpenStreetMap: name, kind and position are not confirmed by an operator or tourist-office page; no 2026/27 hours.'))
    print(f'spots: {n} changes, {sum(1 for s in sp["spots"] if s.get("lat") is not None)} of {len(sp["spots"])} placed')
    if apply and n: f.write_text(json.dumps(sp, ensure_ascii=False, indent=2) + '\n')
    f = HERE / 'research/huts.json'; hu = json.loads(f.read_text()); m = 0
    for h in hu['huts']:
        if h['name'].startswith('Khada Hut') and 'OpenStreetMap' not in (h.get('coord_source') or ''):
            k = 'way/170364891'; la, lo, t = pos(k)
            h['aggregator_lat'], h['aggregator_lon'] = h['lat'], h['lon']; h['lat'], h['lon'] = la, lo; m += 1
            h['coord_source'] = stamp.format(k=k) + f'; the aggregator map link gave {h["aggregator_lat"]}, {h["aggregator_lon"]} (about 300 m away)'
            h['sources'] = [h['source'], src(k)]
        if h['name'] == 'Cafe Gondola' and h.get('map') is not False: h['map'] = False; h['note'] += ' (listed as a village spot instead)'; m += 1
    have = {h['name'] for h in hu['huts']}
    for nm, asc, k, near, ap, note in HUT_ADD:
        if nm in have: continue
        la, lo, t = pos(k); m += 1
        hu['huts'].append(dict(name=nm, sub_area='Gudauri', lat=la, lon=lo, ele_m=None, hours=t.get('opening_hours'), phone=None, website=None, apres=ap, note=note, near=near,
                               on_official_map=None, source=src(k), sources=[src(k)], coord_source=stamp.format(k=k), confirm=True,
                               confirm_note='Only OpenStreetMap: name, kind and position are not confirmed by an operator page; no hours published; may not be open every day.'))
    print(f'huts: {m} changes')
    if apply and m: f.write_text(json.dumps(hu, ensure_ascii=False, indent=2) + '\n')


IDLE = 'Sadzele (idle)'


def sadzele(apply):
    """Round 2 (Verifier D1): the three Sadzele runs hang from a chairlift that has not run for several seasons, so no working lift reaches them. They move to the
    sub-area 'Sadzele (idle)' (region.json subAreas, not in any bookingTowns list): the map still draws them, the run cards say "Sadzele (idle)", and the trip
    finder's level split and km (trip.js tripMix works by sub-area) no longer count them."""
    f = HERE / 'research/runs_official.json'; ro = json.loads(f.read_text()); n = 0
    for o in ro['runs']:
        if o['key'].startswith('gudauri:sadzele') and o['sub_area'] != IDLE:
            o['sub_area'] = IDLE; o['confirm'] = True; n += 1
            o['confirm_note'] = ((o.get('confirm_note') or '') + ' The Sadzele chairlift has not run for several seasons (operator lift page): no lift reaches this run; it is shown as "Sadzele (idle)" and left out of the trip finder cards.').strip()
    print(f'sadzele: {n} changes')
    if apply and n: f.write_text(json.dumps(ro, ensure_ascii=False, indent=1) + '\n')


def runs(apply):
    """validation_runs need an official drop (the build report compares model length AND drop within 5%); the operator publishes lengths only, so the four rows move to
    `validation_runs_lengths_only` and checks/run_lengths.py compares lengths against the map instead"""
    f = HERE / 'research/runs_official.json'; ro = json.loads(f.read_text()); n = 0
    if ro.get('validation_runs'):
        ro['validation_runs_lengths_only'] = ro.pop('validation_runs'); ro['validation_runs'] = []; n += 1
    print(f'runs: {n} changes')
    if apply and n: f.write_text(json.dumps(ro, ensure_ascii=False, indent=1) + '\n')


def main():
    apply = '--apply' in sys.argv
    lifts(apply)
    altitudes(apply)
    runs(apply)
    sadzele(apply)
    places(apply)


if __name__ == '__main__':
    main()
