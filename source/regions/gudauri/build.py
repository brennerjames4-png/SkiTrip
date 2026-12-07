"""Build Gudauri: build_region.py plus two area-local changes (shared code untouched; other areas unaffected).

    <python with rasterio> source/regions/gudauri/build.py [--refresh-osm]

1. Peak labels: places.peaks takes the OSM `name` (Georgian script here). Each peak's `n` is replaced by the OSM `name:en` (else `int_name`) of the same OSM
   node (matched by its map position) when there is one; a peak with no English name keeps its OSM name (Khirguma, OSM node 9344627752, has name:ka and
   name:ru only: it stays in Georgian script).
2. checks/run_model.json: the shared run model's per-run length, for checks/run_lengths.py (as Mayrhofen).
Area Builder, 7 Dec 2026 (round 2)."""
import sys, pathlib, json
SLUG = 'gudauri'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import places, report

_peaks = places.peaks
_model = report.run_model


def peaks(osm, fr, ter, cfg):
    out = _peaks(osm, fr, ter, cfg)
    en = {}
    for n in osm.nodes.values():
        t = n['tags']
        if t.get('natural') == 'peak' and t.get('name'):
            x, z = fr.app(n['lat'], n['lon']); en[(x, z)] = (t.get('name:en') or t.get('int_name'), t['name'], n['id'])
    for p in out:
        e = en.get((p['x'], p['z']))
        if e and e[0]: p['n'] = e[0]
    return out


def run_model(runs, ter, area_of):
    m = _model(runs, ter, area_of)
    (HERE / 'checks').mkdir(exist_ok=True)
    (HERE / 'checks/run_model.json').write_text(json.dumps([dict(key=k, name=v['name'], no=v['no'], area=v['a'], len=round(v['len']), plan=round(v['plan']), vert=round(v['vert']))
                                                          for k, v in sorted(m.items())], ensure_ascii=False, indent=1) + '\n')
    return m


def setup():
    places.peaks = peaks
    report.run_model = run_model


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
