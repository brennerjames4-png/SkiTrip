"""Run source/pipeline/shot.py (unchanged on disk) at a chosen phone viewport: shot.py's 'mobile' is 390 x 844, the brief
asks for 375 x 812 (iPhone X/11 Pro/12 mini/13 mini). VIEW=WxH (default 375x812) replaces shot.py's mobile size in memory
only; all arguments pass through.   <venv python> checks/shot_at.py mobile js:... name:... shot"""
import os, sys, pathlib
P = pathlib.Path(__file__).resolve().parents[3] / 'pipeline/shot.py'
w, h = (os.environ.get('VIEW') or '375x812').split('x')
src = P.read_text()
assert 'w, h = 390, 844' in src, 'shot.py changed: update checks/shot_at.py'
src = src.replace('w, h = 390, 844', f'w, h = {int(w)}, {int(h)}')
sys.argv = [str(P)] + sys.argv[1:]
exec(compile(src, str(P), 'exec'), {'__name__': '__main__', '__file__': str(P)})
