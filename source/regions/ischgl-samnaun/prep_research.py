"""Fill research gaps for Ischgl-Samnaun from OpenStreetMap (area-local; shared code untouched).

    <python with rasterio> source/regions/ischgl-samnaun/prep_research.py [--apply]

1. Town spots with no coordinates in research/spots.json: looked up by name among the OSM bars, pubs, restaurants, cafes and
   night clubs in the village boxes (one Overpass query, cached by the pipeline's fetch module). A match needs the same
   normalised name (or one name inside the other) within the village box; the coordinate is the node, or the centre of the
   way, and the spot gets coord_source + confirm (the position is OSM's, the venue is the researcher's). Unmatched spots stay
   null (not drawn) and are listed. Without --apply only the report is printed.
2. The two official runs "Mathon" and "Musella" have no number and no sub-area in the research: they are the practice slopes
   of the Mathon and Musella lifts (research flags them "confirm what and where"), so they get the sub-area of that lift
   (Ischgl (AT side), Samnaun / Alp Trida (CH side)) with confirm.
Idempotent: a spot that already has a coordinate is skipped."""
import sys, json, math, pathlib, re, unicodedata
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch
from regionkit.fetch import overpass
fetch.OVERPASS[:] = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
                     'https://overpass.private.coffee/api/interpreter']
BOX = {'Ischgl': (46.998, 10.272, 47.024, 10.312), 'Samnaun Dorf': (46.935, 10.345, 46.965, 10.395), 'Samnaun Ravaisch': (46.935, 10.345, 46.965, 10.395)}
CHECKED = '2026-12-06'


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9]+', ' ', s)).strip()


def main():
    apply = '--apply' in sys.argv
    sp = json.loads((HERE / 'research/spots.json').read_text())
    q = ('[out:json][timeout:120];(' + ''.join(
        f'nwr["name"]["amenity"~"^(bar|pub|restaurant|cafe|nightclub|biergarten|fast_food)$"]({b[0]},{b[1]},{b[2]},{b[3]});'
        for b in {tuple(v) for v in BOX.values()}) + ');out center tags;')
    data, meta = overpass(q, 'ischgl-samnaun-venues')
    els = []
    for e in data['elements']:
        la, lo = (e.get('lat'), e.get('lon')) if e['type'] == 'node' else ((e.get('center') or {}).get('lat'), (e.get('center') or {}).get('lon'))
        if la is not None: els.append((e['tags'].get('name'), e['type'], e['id'], la, lo, e['tags'].get('amenity')))
    print(f"{len(els)} named venues from OSM ({meta['endpoint']}, data as of {meta['osm_base']})")
    todo = [s for s in sp['spots'] if s.get('lat') is None]
    filled = 0
    for s in todo:
        keys = [norm(p) for p in re.split(r'/|\(|\)', s['name']) if len(norm(p)) >= 4]
        b = BOX.get(s['village'])
        hits = [e for e in els if b and b[0] <= e[3] <= b[2] and b[1] <= e[4] <= b[3] and any(k and (k in norm(e[0]) or norm(e[0]) in k) and len(norm(e[0])) >= 4 for k in keys)]
        if len(hits) == 1:
            n, t, i, la, lo, am = hits[0]
            print(f"  MATCH {s['name']!r} -> {n!r} {t}/{i} {la:.5f},{lo:.5f}")
            if apply:
                s.update(lat=round(la, 6), lon=round(lo, 6), coord_source=f'OpenStreetMap {t}/{i} "{n}" (matched by name {CHECKED}; position from OSM, venue from the research)',
                         confirm=True)
                s['confirm_note'] = (s.get('confirm_note') or '') + (' ' if s.get('confirm_note') else '') + 'Coordinate added by the builder from OSM by name match.'
            filled += 1
        else:
            print(f"  NONE  {s['name']!r} ({s['village']}): {len(hits)} candidates {[h[0] for h in hits][:4]}")
    print(f'{filled} of {len(todo)} null-coordinate spots matched')
    if apply:
        (HERE / 'research/spots.json').write_text(json.dumps(sp, ensure_ascii=False, indent=2) + '\n')
    ro = json.loads((HERE / 'research/runs_official.json').read_text()); ch = 0
    for r in ro['runs']:
        want = {'Mathon': 'Ischgl (AT side)', 'Musella': 'Samnaun / Alp Trida (CH side)'}.get(r['name'])
        if want and r['sub_area'].startswith('Unassigned'):
            print(f"  run {r['name']}: sub-area -> {want}"); ch += 1
            if apply:
                r['sub_area'] = want; r['confirm'] = True
                r['confirm_note'] = 'Sub-area set by the builder: practice slope of the ' + r['name'] + ' lift (no number or sub-area on the official list).'
    if apply and ch: (HERE / 'research/runs_official.json').write_text(json.dumps(ro, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
