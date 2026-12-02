# Pixel diff of two screenshot sets: python source/test/pdiff.py <dirA> <dirB> [outdir]
# Per screenshot: the share of pixels that differ (any channel > 24), the share exactly equal, the largest change; outdir
# gets a dimmed copy with the differing pixels in magenta. Needs numpy and pillow (source/.venv).
import sys, pathlib, numpy as np
from PIL import Image
A, B = map(pathlib.Path, sys.argv[1:3]); O = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else None
if O: O.mkdir(parents=True, exist_ok=True)
for pa in sorted(A.rglob('*.png')):
    pb = next(B.rglob(pa.name), None)
    if not pb: print(f'{pa.name:24s} missing in B'); continue
    a = np.asarray(Image.open(pa).convert('RGB')).astype(int); b = np.asarray(Image.open(pb).convert('RGB')).astype(int)
    if a.shape != b.shape: print(f'{pa.name:24s} size differs {a.shape} {b.shape}'); continue
    d = np.abs(a - b).max(axis=2); m = d > 24
    print(f'{pa.name:24s} differing {m.mean()*100:6.3f}%  exact-equal {np.mean(d==0)*100:6.2f}%  max {d.max():3d}')
    if O and m.any():
        v = (a * .35).astype(np.uint8); v[m] = [255, 0, 255]; Image.fromarray(v).save(O / pa.name)
