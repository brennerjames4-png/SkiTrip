"""Build the page and publish everything GitHub Pages serves to the repo root.
Run from anywhere:  python3 source/pipeline/publish.py
  1. assemble.py  -> source/app/index.html (the app shell, with the region index)
  2. copy index.html and source/app/static/* (icons, manifest, offline worker, privacy page) to the repo root
  3. copy each area's app files (region.json plus the files assemble.APP_FILES lists) from source/regions/<slug>/ to the repo
     root regions/<slug>/, which the page fetches when that area is opened. regions/ at the root is rebuilt every time
     (pipeline inputs such as raw/, huts.json, meta.json and NOTES.md stay in source/)."""
import pathlib, shutil, subprocess, sys
SRC = pathlib.Path(__file__).resolve().parent.parent
ROOT = SRC.parent
sys.path.insert(0, str(SRC / 'pipeline'))
from assemble import regions, APP_FILES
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
for reg in regions():
    d = out / reg['slug']; d.mkdir(parents=True)
    for f in ['region.json'] + reg['files']:
        shutil.copy2(SRC / 'regions' / reg['slug'] / f, d / f); n += 1
print('published index.html +', sum(1 for p in static.rglob('*') if p.is_file()), 'static files +', n, 'region files to', ROOT)
