"""Fill research gaps for Mayrhofen from OpenStreetMap (area-local; shared code untouched).

    <python with rasterio> source/regions/mayrhofen/prep_research.py [--apply]

1. research/lifts_official.json: `osm_id` on the lifts whose OSM way carries another name than the operator's list
   ("6er Gerent" = Gerent, "8er Horbergjoch" = Horbergjoch ...; the OSM names are seat count + name). Matched by name by the builder
   (2 Dec 2026 OSM, checked on the map: the built report compares both station heights with the official altitudes) and fixed here
   so a rebuild does not depend on spelling. Judgement matches are marked confirm.
2. research/transport.json: lift_access rows with no stop (Moeslbahn, Eggalmbahn) are moved to `lift_access_unpublished` (the shared
   link builder needs a stop name); the Penkenbahn stop gets the spelling with ss and the Hotel Strass stop.
3. research/spots.json: town spots at the Tux-side lift bases (Vorderlanersbach = Rastkogelbahn, Lanersbach = Eggalmbahn): named OSM
   bars, pubs, night clubs and restaurants within 350 m of the valley station (one cached Overpass query). Owner question Q5: every
   such spot carries q5 true so the Lead can remove them.
4. research/lifts_official.json: the 53 lifts with only the "general rule" 08:00-16:00 get the operator's two periods (area_info.json
   lifts_default, mayrhofen.at "Lift opening hours, Mayrhofen ski area": 4-24 Dec 08:30-16:00, from 25 Dec 08:00-16:00); the
   Ahorn lifts start their first period on 12 Dec (Ahornbahn season). Still marked confirm (per-lift hours are not published).
   "Minilift/Zubringer 150er" is NOT paired: the OSM rope tow at the 150er Tux top is at 2383 m, the list says 1950-1966 m.
5. Round 2 (verifier defects, 7 Dec 2026), `round2()`:
   D1 Knorren 33: the two official rows numbered 33 take their own OSM ways through `osm_ids` (red 97609421 + 97609436 + 1135459798, black 29191124 by
   OSM piste:difficulty); D2 Albert's Penken Tour takes all five ref-25 ways; Harakiri length marked confirm (operator page says 2 km, list 1200 m);
   D3 Eggalm, Rastkogelbahn and both Finkenberger Almbahnen: hours confirm + card note "hours not published"; D4 Kombibahn: the 16:30 last ascent is
   the operator's SUMMER line (15 May-10 Oct 2027), removed from winter; D6 Kinderland Horberg: drawn 162 m vs 107 / 85 m noted on the card.
Idempotent."""
import sys, json, math, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch
from regionkit.fetch import overpass
fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
                     'https://overpass.private.coffee/api/interpreter']
CHECKED = '2026-12-07'
# (official name, sub_area, type_letter) -> (OSM way, note or None for a name match)
LIFT_IDS = {
    ('150er Tux/Pendelbahn Wanglspitz', 'Penken', 'g'): (26158267, None), ('Finkenberger Almbahn 1', 'Finkenberg', 'g'): (29160845, None),
    ('Finkenberger Almbahn 2', 'Finkenberg', 'g'): (51781539, None), ('Möslbahn', 'Penken', 'g'): (1547790150, 'OSM draws it in two sections (Möslbahn I 1547790150 + II 655440326); build.py CHAIN joins them'),
    ('Eggalm', 'Eggalm', 'g'): (47511946, None), ('Horbergjoch', 'Rastkogel', 'c'): (25842594, None), ('Ahorn', 'Ahorn', 'c'): (31892240, None),
    ('Tappenalm', 'Penken', 'c'): (26158261, None), ('Ebenwald', 'Ahorn', 'c'): (51781543, None), ('Lämmerbichl', 'Rastkogel', 'c'): (25842760, None),
    ('Katzenmoosbahn', 'Finkenberg', 'c'): (29160846, None), ('Gerent', 'Penken', 'c'): (29160842, None), ('Knorren', 'Penken', 'c'): (26158183, None),
    ('Wanglspitz', 'Rastkogel', 'c'): (25842657, None), ('Schneekarbahn', 'Penken', 'c'): (29160840, None),
    ('Unterbergalmbahn', 'Penken', 'c'): (29160841, None), ('Nordhang', 'Penken', 'c'): (26158182, None), ('Sun-Jet', 'Penken', 'c'): (29160837, None),
    ('Lärchwald', 'Penken', 'c'): (29160843, None), ('Mittertrett', 'Penken', 's'): (29160839, None), ('Beilspitz', 'Eggalm', 's'): (51110759, None),
    ('Filzenalm', 'Ahorn', 's'): (31892241, None), ('Hinteranger', 'Eggalm', 's'): (93738823, None),
    ('Übungsland Penken 1', 'Penken', 's'): (1040656054, 'two practice drags side by side in OSM (rope tow 1040656054, platter 1040656056), both "Übungsland Penken": which is 1 and which 2 is not published'),
    ('Übungsland Penken 2', 'Penken', 's'): (1040656056, 'see Übungsland Penken 1: the pairing of the two drags is arbitrary'),
    ('Kinderland Horberg', 'Horberg', 's'): (1057114985, 'OSM rope tow "Übungsland Horberg" 162 m at the Horbergbahn valley station: taken for the Kinderland Horberg drag (the only drag the list has at Horberg)'),
    ('Übungsland Lämmerbichl', 'Rastkogel', 's'): (1257898107, 'unnamed OSM rope tow 88 m beside the Lämmerbichl drag top (47.182 11.748), official altitude 2095-2115 m fits'),
}
TUX = {'Vorderlanersbach': ('Rastkogelbahn', 47.1637, 11.7431), 'Lanersbach': ('Eggalmbahn', 47.1571, 11.7285)}


ROUND2_RUNS = {   # research key -> (osm_ids, extra confirm text or None)
    'penken-horberg:25': ([390227680, 390227681, 390227682, 1134931279, 1134931280], None),
    'penken-horberg:33': ([97609421, 97609436, 1135459798], 'Length: the OSM ways with ref 33 add up to about 2.3 km (red about 1.7 km + black 0.6 km) against 700 m + 700 m official: the official lengths are not used for this row.'),
    'penken-horberg:33b': ([29191124], None),
}
HRS_NOT_PUBLISHED = ('Hours not published for this lift: the ski area publishes one general rule only; the times shown are the Hintertux operator group page for '
                     'Tux-Finkenberg (08:30-16:30) and are not confirmed for this lift.')


def round2(apply):
    n = 0
    f = HERE / 'research/runs_official.json'; ro = json.loads(f.read_text())
    for o in ro['runs']:
        if o['key'] in ROUND2_RUNS and not o.get('osm_ids'):
            o['osm_ids'], extra = ROUND2_RUNS[o['key']]; n += 1
            if extra: o['confirm'] = True; o['confirm_note'] = ((o.get('confirm_note') or '') + ' ' + extra).strip()
        if o['key'] == 'penken-horberg:34' and 'operator page' not in (o.get('confirm_note') or ''):
            o['confirm'] = True; n += 1
            o['confirm_note'] = ('Length not settled: mayrhofen.at lifts list 1200 m; the operator Harakiri page (mayrhofen.at/en/mountopolis/winter/harakiri, read 2026-12-07) '
                                 'says "a 2 km run with a 400 m steep section"; the drawn run measures about 1.1 km. The card shows the measured length.')
    if apply and n: f.write_text(json.dumps(ro, ensure_ascii=False, indent=1) + '\n')
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text()); m = 0
    for o in lo['lifts']:
        if o['name'] in ('Eggalm', 'Rastkogelbahn', 'Finkenberger Almbahn 1', 'Finkenberger Almbahn 2') and o.get('note') != HRS_NOT_PUBLISHED:
            o['confirm'] = True; o['note'] = HRS_NOT_PUBLISHED; m += 1
            o['confirm_note'] = ((o.get('confirm_note') or '') + ' Hours not published for this lift (no per-lift page).').strip()
        if o['name'] == 'Kombibahn Penken' and o.get('last_ascent'):
            o['last_ascent'] = None; m += 1
            o['notes'] = ['combined installation: 10-seat gondola and 8-seat chair on one rope; the operator line "Kombibahn Penken: 4.30 p.m." (last ascent) belongs to the SUMMER timetable '
                          '(15 May to 10 Oct 2027, mayrhofen.at ski-pass-prices-opening-hours, read 2026-12-07): no winter figure, so the winter closing is the general 16:00 rule']
            o['note'] = 'Winter closing 16:00 is the ski area general rule; the 16:30 last ascent on the operator page is the summer timetable.'
        if o['name'] == 'Kinderland Horberg' and o.get('variant') == 'rope tow' and not o.get('note'):
            o['note'] = 'Drawn line 162 m (OpenStreetMap); the operator list gives 107 m for the rope tow and 85 m for the moving carpet: which line is which is not published.'; m += 1
    if apply and m: f.write_text(json.dumps(lo, ensure_ascii=False, indent=2) + '\n')
    print(f'round2: {n} run rows, {m} lift rows changed')


def main():
    apply = '--apply' in sys.argv
    round2(apply)
    f = HERE / 'research/lifts_official.json'; lo = json.loads(f.read_text()); n = 0
    for o in lo['lifts']:
        k = (o['name'], o['sub_area'], o['type_letter'])
        if k in LIFT_IDS and not o.get('osm_id'):
            i, note = LIFT_IDS[k]; o['osm_id'] = i; n += 1
            o['osm_id_source'] = f'OpenStreetMap way/{i}, paired by the builder {CHECKED}' + (f': {note}' if note else ' (name with seat count, same lift)')
            if note and 'confirm' not in note.lower():
                o['confirm'] = True; o['confirm_note'] = ((o.get('confirm_note') or '') + ' OSM pairing is a builder judgement: ' + note).strip()
    for o in lo['lifts']:
        if o['name'] == 'Minilift/Zubringer 150er' and o.get('osm_id'):
            for k in ('osm_id', 'osm_id_source'): o.pop(k, None)
            o['confirm_note'] = (o.get('confirm_note') or '').split(' OSM pairing is a builder judgement')[0] or None; n += 1
        c = o.get('closes') or []
        if len(c) == 1 and not c[0].get('from') and 'general rule' in json.dumps(c, ensure_ascii=False):
            a0 = '2026-12-12' if o['sub_area'] == 'Ahorn' else '2026-12-04'
            src = 'https://www.mayrhofen.at/en/mountopolis/winter/ski-pass-prices-opening-hours'
            o['closes'] = [dict(**{'from': a0, 'to': '2026-12-24', 'opens': '08:30', 'time': '16:00'}, source=src, note='operator line "Lift opening hours, Mayrhofen ski area": 8:30-16:00 from 4 to 24 Dec (general rule, not per lift)'),
                           dict(**{'from': '2026-12-25', 'to': '2027-04-11' if o['sub_area'] != 'Ahorn' else '2027-04-04', 'opens': '08:00', 'time': '16:00'}, source=src, note='operator line: 8:00-16:00 from 25 Dec (general rule, not per lift)')]
            o['opens'] = '08:30'; n += 1
    print(f'{n} lifts got an osm_id; {sum(1 for o in lo["lifts"] if o.get("osm_id"))} have one')
    if apply and n: f.write_text(json.dumps(lo, ensure_ascii=False, indent=2) + '\n')
    f = HERE / 'research/transport.json'; tr = json.loads(f.read_text()); ch = 0
    keep, un = [], tr.get('lift_access_unpublished', [])
    for a in tr['lift_access']:
        if not a.get('stop'): un.append(a); ch += 1
        else:
            if a['lift'] == 'Penkenbahn' and 'ß' not in a['stop']: a['stop'] = 'Penkenbahn Hauptstrasse;Penkenbahn Hauptstraße;Penkenbahn Hotel Strass'; a['lines'] = 'A, C, D, E, F'; ch += 1
            keep.append(a)
    tr['lift_access'] = keep; tr['lift_access_unpublished'] = un
    print(f'transport: {ch} changes')
    if apply and ch: f.write_text(json.dumps(tr, ensure_ascii=False, indent=2) + '\n')
    sp = json.loads((HERE / 'research/spots.json').read_text())
    if any(s.get('q5') for s in sp['spots']): print('Tux spots already there'); return
    q = '[out:json][timeout:120];(' + ''.join(f'nwr["name"]["amenity"~"^(bar|pub|restaurant|cafe|nightclub|biergarten)$"](around:350,{la},{lo_});' for _, la, lo_ in TUX.values()) + ');out center tags;'
    data, meta = overpass(q, 'mayrhofen-tux-venues')
    print(f"{len(data['elements'])} venues ({meta['endpoint']}, data as of {meta['osm_base']})")
    add = []
    for v, (lift, la0, lo0) in TUX.items():
        c = []
        for e in data['elements']:
            la, lo_ = (e.get('lat'), e.get('lon')) if e['type'] == 'node' else ((e.get('center') or {}).get('lat'), (e.get('center') or {}).get('lon'))
            if la is None: continue
            d = math.hypot((la - la0) * 111000, (lo_ - lo0) * 76000)
            if d <= 350: c.append((d, e, la, lo_))
        for d, e, la, lo_ in sorted(c, key=lambda x: x[0])[:6]:
            t = e['tags']; am = t['amenity']
            add.append(dict(name=t['name'], village=v, part=f'about {round(d, -1):.0f} m from the {lift} valley station', lat=round(la, 6), lon=round(lo_, 6),
                            kind={'bar': 'bar', 'pub': 'bar', 'nightclub': 'night'}.get(am, 'restaurant'), hours=t.get('opening_hours'), phone=t.get('phone'), note=None,
                            source=f'https://www.openstreetmap.org/{e["type"]}/{e["id"]}', sources=[f'https://www.openstreetmap.org/{e["type"]}/{e["id"]}'],
                            coord_source=f'OpenStreetMap {e["type"]}/{e["id"]} ({CHECKED})', confirm=True,
                            confirm_note='Only OpenStreetMap: name, kind and position are not confirmed by an official page; no 2026/27 hours. Added for owner question Q5 (Tux-side lift bases).', q5=True))
    for s in add: print('  ', s['village'], s['name'], s['kind'], s['part'])
    if apply and add:
        sp['spots'] += add; (HERE / 'research/spots.json').write_text(json.dumps(sp, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
