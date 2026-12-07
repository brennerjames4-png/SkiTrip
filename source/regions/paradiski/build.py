"""Build Paradiski: build_region.py plus area-local changes to what it reads.

    <python with rasterio> source/regions/paradiski/build.py [--refresh-osm]

1. Overpass endpoints. The shared list tries overpass.osm.ch second. That instance holds Switzerland and its borders only: for
   this box it answered 121 elements (a few border-side ways) and the reply was cached as if complete. Here only full-planet
   instances are used (overpass-api.de, then maps.mail.ru, then overpass.private.coffee).
2. The Arc-en-Ciel funicular (Bourg-Saint-Maurice to Arc 1600) is an OSM way tagged railway=funicular, not aerialway, so the shared
   query does not return it. A second, small query fetches that one way (15220104) and its nodes, tagged aerialway=funicular, and
   merges it into the main reply before the pipeline reads it.
3. Lift lines. build_lifts takes the first OSM way (lowest id) that matches an official lift by osm_id, ref or name, and a later way is
   a "duplicate". "Montalbert" is both a gondola (363926740, the official lift's osm_id) and a drag lift (4295887, lower id): the
   drag lift took the gondola's place. As in Portes du Soleil, an aerialway that is no official lift's own osm_id but carries the
   name of a lift that has one is hidden from lift matching (logged as name-only).
4. Two lifts called "Arpette" (Plagne Bellecote and Arc 1600). build_region.py writes lifts_official.json by looking up each built lift's
   official row by NAME (the first row with that name), so the Arc 1600 Arpette got the La Plagne Arpette's first ride and season note.
   After the build, rows with a repeated name are paired with the research rows of that name by nearest altitudes and `open` and
   `season` are taken from the right one (VERIFY.md D2).
Further local changes are added below as they are needed (see NOTES.md, Builder decisions)."""
import sys, pathlib, copy
SLUG = 'paradiski'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']


FUNI = 15220104
_lifts = pistes.build_lifts


def build_lifts(osm, fr, ter, official, cfg, patches, log):
    own = {i for o in official for i in pistes.osm_ids(o)}
    named = {pistes.norm(o['name']) for o in official if pistes.osm_ids(o)}
    view = copy.copy(osm); view.ways = dict(osm.ways)
    for i, w in list(view.ways.items()):
        t = w['tags']
        if t.get('aerialway') and i not in own and pistes.norm(t.get('name')) in named:
            del view.ways[i]
            log.append(('lift', 'name-only', f"OSM {i} {t['aerialway']} '{t.get('name')}': same name as an official lift that has its own OSM way: not that lift, left out"))
    return _lifts(view, fr, ter, official, cfg, patches, log)


def setup():
    fetch.OVERPASS[:] = FULL
    pistes.build_lifts = build_lifts
    import build_region as B
    real = B.overpass

    def overpass(q, name, refresh=False):
        data, meta = real(q, name, refresh)
        if name.endswith('-ski'):
            extra, _ = real(f'[out:json][timeout:60];way({FUNI});(._;>;);out body;', 'paradiski-funicular', refresh)
            have = {(e['type'], e['id']) for e in data['elements']}
            add = []
            for e in extra['elements']:
                if (e['type'], e['id']) in have: continue
                if e['type'] == 'way' and e['id'] == FUNI: e['tags'] = dict(e.get('tags', {}), aerialway='funicular')
                add.append(e)
            data = dict(data, elements=data['elements'] + add)
        return data, meta
    B.overpass = overpass


def fix_duplicate_names():
    import json
    out = HERE / 'lifts_official.json'; built = json.loads(out.read_text()); res = json.loads((HERE / 'research' / 'lifts_official.json').read_text())['lifts']
    names = {}
    for r in built['lifts']: names[r['n']] = names.get(r['n'], 0) + 1
    fixed = 0
    for r in built['lifts']:
        if names[r['n']] < 2: continue
        c = [o for o in res if o['name'] == r['n'] and o.get('base_m') is not None]
        o = min(c, key=lambda o: abs(o['base_m'] - r['bottom']) + abs(o['top_m'] - r['top']))
        op = o.get('opens'); op = op if isinstance(op, str) or op is None else next((x['time'] for x in op if x and x.get('time')), None)
        if (r['open'], r['season']) != (op, o.get('season')): r['open'], r['season'] = op, o.get('season'); fixed += 1
    out.write_text(json.dumps(built, ensure_ascii=False, indent=1) + '\n'); print(f'fix_duplicate_names: {fixed} rows')


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
    fix_duplicate_names()
