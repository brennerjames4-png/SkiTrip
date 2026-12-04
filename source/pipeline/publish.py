"""Build the page and publish everything GitHub Pages serves to the repo root.
Run from anywhere:  python3 source/pipeline/publish.py
  1. assemble.py  -> source/app/index.html (the app shell, with the region index)
  2. copy index.html and source/app/static/* (icons, manifest, offline worker, privacy page) to the repo root
  3. copy each area's app files (region.json plus the files assemble.APP_FILES lists) from source/regions/<slug>/ to the repo
     root regions/<slug>/, which the page fetches when that area is opened. regions/ at the root is rebuilt every time
     (pipeline inputs such as raw/, huts.json, meta.json and NOTES.md stay in source/).
  4. write regions/catalogue.json (the area list with versions, files and byte sizes, which the iOS app reads when the trip
     API can't serve it) and regenerate the database seed for the area catalogue (node db/gen_regions.mjs ->
     db/migrations/006_regions_seed.sql and 009_region_catalogue_seed.sql; applying them to Neon is a separate, manual step).
  5. write the release number (source/app/version.json) into the iOS app: MARKETING_VERSION (version) and
     CURRENT_PROJECT_VERSION (build) for every target in mobile/ios/App/App.xcodeproj, and mobile/package.json's version.
Every area is validated first (assemble.validate): a broken area stops the publish before anything is written.
How to number a release: docs/RELEASING.md."""
import pathlib, shutil, subprocess, sys, json, re
SRC = pathlib.Path(__file__).resolve().parent.parent
ROOT = SRC.parent
sys.path.insert(0, str(SRC / 'pipeline'))
from assemble import regions, catalogue, APP_FILES, version
idx = regions()   # validates every area; stops here if one is broken
subprocess.run([sys.executable, '-I', str(SRC / 'pipeline/assemble.py')], check=True)
shutil.copy2(SRC / 'app/index.html', ROOT / 'index.html')
static = SRC / 'app/static'
for p in static.rglob('*'):
    if p.is_file():
        dst = ROOT / p.relative_to(static)
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, dst)
out = ROOT / 'regions'
if out.exists(): shutil.rmtree(out)
n = 0
for reg in idx:
    d = out / reg['slug']; d.mkdir(parents=True)
    for f in ['region.json'] + reg['files']:
        shutil.copy2(SRC / 'regions' / reg['slug'] / f, d / f); n += 1
(out / 'catalogue.json').write_text(json.dumps(catalogue(idx), ensure_ascii=False, separators=(',', ':')))
if shutil.which('node'): subprocess.run(['node', str(ROOT / 'db/gen_regions.mjs')], check=True)
else: print('warning: node not found; run node db/gen_regions.mjs to regenerate the catalogue seed')
ver = version()
pbx = ROOT / 'mobile/ios/App/App.xcodeproj/project.pbxproj'
if pbx.exists():
    t = re.sub(r'MARKETING_VERSION = [^;]+;', f"MARKETING_VERSION = {ver['version']};", pbx.read_text())
    t = re.sub(r'CURRENT_PROJECT_VERSION = [^;]+;', f"CURRENT_PROJECT_VERSION = {ver['build']};", t)
    pbx.write_text(t)
pkg = ROOT / 'mobile/package.json'
if pkg.exists():
    semver = ver['version'] + ('.0' if ver['version'].count('.') == 1 else '')
    pkg.write_text(re.sub(r'("version":\s*")[^"]+(")', lambda m: m.group(1) + semver + m.group(2), pkg.read_text(), count=1))
print('SkiTrip', ver['version'], 'build', ver['build'], ver['date'])
print('published index.html +', sum(1 for p in static.rglob('*') if p.is_file()), 'static files +', n, 'region files to', ROOT)
