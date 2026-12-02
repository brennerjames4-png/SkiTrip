"""Building blocks for build_region.py: one ski area's app files from region.json, research/*.json, patches.json,
a DEM (Copernicus GLO-30), land cover (ESA WorldCover) and OpenStreetMap (Overpass). Downloads are cached in source/.cache/."""
import pathlib
SRC = pathlib.Path(__file__).resolve().parent.parent.parent      # source/
CACHE = SRC / '.cache'
