"""Skicircus screenshot set (Builder check, not an app file), after SkiWelt's checks/shots.py:
    <python with playwright> source/regions/skicircus-saalbach/checks/shots.py [desktop|mobile ...] [main|route|route2|cards|towns ...]
Through source/pipeline/shot.py on the assembled page (?region=skicircus-saalbach&dev=1), clock faked to Fri 15 Jan 2027 11:30
Vienna (in season), Math.random seeded. Phone shots at 375 x 812 through checks/shot_at.py (shot.py's own phone size is
390 x 844). Shots go to source/shots/skicircus-saalbach/ (git-ignored): <dev>-<scene>.png. The ride runs in Playwright, where
navigator.webdriver is true, so the app's guard keeps directions silent (the guard is not touched or stubbed).
THREE_JS: three.js r128 (default: the main checkout's mobile/node_modules copy). CHROME: the browser (default: the installed Playwright headless shell 1217, when the
playwright package wants a newer build than is installed). Run it under a Python with playwright, e.g.
~/.local/bin/uv run --no-project --with playwright python source/regions/skicircus-saalbach/checks/shots.py"""
import subprocess, sys, os, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__))
WT = os.path.abspath(os.path.join(HERE, '../../../..'))
OUT = os.environ.get('OUT_DIR') or os.path.join(WT, 'source/shots/skicircus-saalbach')
PY = os.environ.get('PY') or sys.executable
THREE = os.environ.get('THREE_JS') or os.path.join(os.path.dirname(os.path.dirname(WT)), 'mobile/node_modules/three/build/three.min.js')
C = "const c=window.skimap,P=c.PL,f=n=>P.findIndex(p=>p.n===n),h=re=>P.findIndex(p=>p.hut!=null&&re.test(p.n));"
look = lambda expr, r: f"const q={expr};c.st.orb.tx=q.x;c.st.orb.tz=q.z;c.st.orb.r={r};c.invalidate(300);"
T9 = "document.getElementById('rTime').value='9';"
TOWNS = [('saalbach', 'Saalbach'), ('hinterglemm', 'Hinterglemm'), ('vorderglemm', 'Vorderglemm'), ('viehhofen', 'Viehhofen'),
         ('leogang', 'Leogang'), ('leogang-steinberg', 'Leogang (Steinbergbahn)'), ('leogang-centre', 'Leogang village centre'),
         ('fieberbrunn', 'Fieberbrunn')]
RUN = "const i=window.__RG.data.runs.findIndex(r=>r.n==={n!r});c.showCard('run',i);const r=window.__RG.data.runs[i];" + \
      "c.st.orb.tx=r.p[0];c.st.orb.tz=r.p[1];c.st.orb.r={r};c.invalidate(300);"
SC = {
 'main': [('overview', []),
          ('walk', ["js:" + C + "c.setMode('walk')"]),
          ('follow', ["js:" + C + "c.setMode('follow')"]),
          ('over2', ["js:" + C + "c.setMode('over')"]), ],
 'route': [('route', ["js:" + C + T9 + "c.setA(f('Saalbach'));c.addStop(h(/^Westgipfelhütte/),45);c.setB(f('Hinterglemm'))"]),
           ('route-easy', ["js:" + C + "document.querySelector('#rMode [data-m=easy]').click();c.findRoute()"]), ],
 'route2': [('route-east', ["js:" + C + T9 + "c.setA(f('Fieberbrunn'));c.addStop(h(/^AsitzBräu/),45);c.setB(f('Leogang'))"]), ],
 'cards': [('hut', ["js:" + C + "const p=P[h(/^Westgipfelhütte/)];c.showCard('hut',p.hut);" + look('p', 2200)]),
           ('hut2', ["js:" + C + "const p=P[h(/^Hecherhütte/)];c.showCard('hut',p.hut);" + look('p', 2600)]),
           ('lift', ["js:" + C + "const p=P.find(p=>p.n==='Top of Schattberg X-press II');c.showCard('lift',p.lift);" + look('p', 3500)]),
           ('lift2', ["js:" + C + "const p=P.find(p=>p.n==='Top of Reiterkogel II');c.showCard('lift',p.lift);" + look('p', 3000)]),
           ('run', ["js:" + C + RUN.format(n='Run 168', r=4000)]),
           ('ride', ["js:" + C + "const i=window.__RG.data.lifts.findIndex(l=>l.n==='Schattberg X-press I');c.startRide('l'+i,'follow')", 'wait:30000']), ],
 'towns': [(k, ["js:" + C + look(f"window.__RG.data.towns.find(t=>t.n==={n!r})", 1100)]) for k, n in TOWNS],
}
CHROME = os.path.expanduser('~/Library/Caches/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-mac-arm64/chrome-headless-shell')
env = dict(os.environ, FAKE='1800009000000', SEED='1', QUERY='?region=skicircus-saalbach&dev=1', THREE_JS=THREE,
           PAGE_HTML=os.path.join(WT, 'source/app/index.html'), **({} if os.environ.get('CHROME') or not os.path.exists(CHROME) else {'CHROME': CHROME}))


def run(job):
    dev, group = job
    args = [PY] + ([os.path.join(HERE, 'shot_at.py'), 'mobile'] if dev == 'mobile' else [os.path.join(WT, 'source/pipeline/shot.py')])
    for name, steps in SC[group]: args += steps + [f'name:{dev}-{name}', 'shot']
    r = subprocess.run(args, env=dict(env, OUT=OUT), capture_output=True, text=True, timeout=1200)
    return dev, group, (r.stdout + r.stderr).strip()[-1500:]


devs = [a for a in sys.argv[1:] if a in ('desktop', 'mobile')] or ['desktop', 'mobile']
groups = [a for a in sys.argv[1:] if a in SC] or list(SC)
with cf.ThreadPoolExecutor(int(os.environ.get('J', 4))) as ex:
    for dev, group, out in ex.map(run, [(d, g) for d in devs for g in groups]): print(f'== {dev} {group}\n{out}')
