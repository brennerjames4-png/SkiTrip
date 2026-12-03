"""Build Les Portes du Soleil: build_region.py plus two area-local changes to what it reads.

    <python with rasterio> source/regions/portes-du-soleil/build.py [--refresh-osm]

1. Overpass endpoints. The shared list tries overpass.osm.ch second. That instance holds Switzerland and its borders only:
   for this box it answers with the Swiss side and Châtel but nothing west of about 6.69 E (no Les Gets, half of Morzine),
   and a non-empty reply is cached as if it were complete. Here only full-planet instances are used (overpass-api.de,
   then maps.mail.ru, then overpass.private.coffee), for the ski query and the village queries alike.

2. "Other" lines on the official list. The research keeps 39 slope rows that are not runs (snow parks, boardercross,
   snowcross, sledging areas, touring routes, night-skiing lines, a fun slope) with status "other" and no colour.
   build_region.py's run index counts every row that is not obsolete, so they would be "official runs missing from OSM"
   and could take the name of an OSM way. Here they are left out of the run index only; the research file keeps them, and
   OSM ways with those names stay on the map with their OSM colour (as any piste not on the official list does).

Area Builder, 3 Dec 2026. Drop 2 once regionkit/pistes.py skips status "other" (request in STATUS.md, "Builder")."""
import sys, pathlib
SLUG = 'portes-du-soleil'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch, pistes

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']
_index = pistes._official_index


def official_index(runs_doc):
    return _index(dict(runs_doc, runs=[r for r in runs_doc['runs'] if r.get('status') != 'other']))


def setup():
    fetch.OVERPASS[:] = FULL
    pistes._official_index = official_index


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
