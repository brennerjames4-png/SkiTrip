"""Build Paradiski: build_region.py plus area-local changes to what it reads.

    <python with rasterio> source/regions/paradiski/build.py [--refresh-osm]

1. Overpass endpoints. The shared list tries overpass.osm.ch second. That instance holds Switzerland and its borders only: for
   this box it answered 121 elements (a few border-side ways) and the reply was cached as if complete. Here only full-planet
   instances are used (overpass-api.de, then maps.mail.ru, then overpass.private.coffee).
Further local changes are added below as they are needed (see NOTES.md, Builder decisions)."""
import sys, pathlib
SLUG = 'paradiski'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import fetch

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']


def setup():
    fetch.OVERPASS[:] = FULL


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
