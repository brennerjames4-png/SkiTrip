"""Build the page and publish everything GitHub Pages serves to the repo root.
Run from anywhere:  python3 source/pipeline/publish.py
  1. assemble.py  -> source/app/index.html
  2. copy index.html and source/app/static/* (icons, manifest, offline worker, privacy page) to the repo root."""
import pathlib, shutil, subprocess, sys
SRC = pathlib.Path(__file__).resolve().parent.parent
ROOT = SRC.parent
subprocess.run([sys.executable, '-I', str(SRC / 'pipeline/assemble.py')], check=True)
shutil.copy2(SRC / 'app/index.html', ROOT / 'index.html')
static = SRC / 'app/static'
for p in static.rglob('*'):
    if p.is_file():
        dst = ROOT / p.relative_to(static)
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, dst)
print('published index.html +', sum(1 for p in static.rglob('*') if p.is_file()), 'static files to', ROOT)
