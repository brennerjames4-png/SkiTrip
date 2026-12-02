"""Assemble app/index.html (the app shell) from app/template.html, the app modules and the region index.
Run from anywhere:  python3 source/pipeline/assemble.py
Placeholders: /*__FX__*/ (app/mapfx.js), /*__PLAN__*/ (app/plan.js), /*__NAV__*/ (app/nav.js), /*__STRAVA__*/ (app/skiday.js + app/strava.js),
/*__STATUS__*/ (app/live_parsers.js + app/status.js, live status parsers and adapters), /*__UI__*/ + /*__UICSS__*/ (app/ui.js with app/favs.js at /*__FAVS__*/, app/days.js at
/*__DAYS__*/ and app/trip.js at /*__TRIP__*/, ui.css), /*__REGIONS__*/[] (the region index: every source/regions/<slug>/region.json).
Ski-area data is not inlined: the page fetches regions/<slug>/<file>?v=<version> when an area is opened (publish.py copies
source/regions/<slug>/ to the repo root regions/). Each index entry is that area's region.json plus
  v      a short hash of its app files, so browsers and the offline worker fetch a new copy only when the data changed
  files  which of the app files below it has (the optional ones fall back to empty)."""
import pathlib, json, hashlib
R = pathlib.Path(__file__).resolve().parent.parent
# the files the app fetches for an area (data.json and hm.txt are required)
APP_FILES = ['data.json', 'hm.txt', 'osm_towns.json', 'spots.json', 'roads.json', 'patches.json', 'runs_official.json', 'lifts_official.json', 'forest.txt']

def regions():
    out = []
    for d in sorted((R / 'regions').iterdir()):
        if not (d / 'region.json').is_file(): continue
        reg = json.loads((d / 'region.json').read_text())
        assert reg.get('slug') == d.name, f'{d}: region.json slug must be the folder name'
        files = [f for f in APP_FILES if (d / f).is_file()]
        assert 'data.json' in files and 'hm.txt' in files, f'{d.name}: needs data.json and hm.txt'
        h = hashlib.sha256()
        for f in ['region.json'] + files: h.update(f.encode() + b'\0' + (d / f).read_bytes())
        reg['v'] = h.hexdigest()[:12]; reg['files'] = files
        out.append(reg)
    # the default area (opened when nothing else is asked for) first: region.json "default": true, else the first visible one
    out.sort(key=lambda r: (not r.get('default'), bool(r.get('hidden'))))
    return out

if __name__ == '__main__':
    s = (R / 'app/template.html').read_text()
    s = s.replace('/*__FX__*/', (R / 'app/mapfx.js').read_text())  # run lengths, arrows, route focus
    s = s.replace('/*__PLAN__*/', (R / 'app/plan.js').read_text())  # trip-plan module, shares the map's scope
    s = s.replace('/*__NAV__*/', (R / 'app/nav.js').read_text())  # turn-by-turn guidance: voice cues + Apple Watch
    s = s.replace('/*__STRAVA__*/', (R / 'app/skiday.js').read_text() + '\n' + (R / 'app/strava.js').read_text())  # ski-day recording + Strava upload
    s = s.replace('/*__STATUS__*/', (R / 'app/live_parsers.js').read_text() + '\n' + (R / 'app/status.js').read_text())  # live lift and slope status: parsers + an adapter per area
    s = s.replace('/*__UI__*/', (R / 'app/ui.js').read_text().replace('/*__FAVS__*/', (R / 'app/favs.js').read_text()).replace('/*__DAYS__*/', (R / 'app/days.js').read_text()).replace('/*__TRIP__*/', (R / 'app/trip.js').read_text())).replace('/*__UICSS__*/', (R / 'app/ui.css').read_text())  # map-app shell
    idx = regions()
    s = s.replace('/*__REGIONS__*/[]', json.dumps(idx, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    (R / 'app/index.html').write_text(s)
    print('wrote app/index.html', len(s) // 1024, 'KB ·', ', '.join(f"{r['slug']}{' (hidden)' if r.get('hidden') else ''}" for r in idx))
