"""SkiWelt screenshot set (Builder check, not an app file), after Sella Ronda's and Tignes' checks/shots.py:
    <python with playwright> source/regions/skiwelt/checks/shots.py [desktop|mobile ...] [main|route|route2|cards|towns ...]
Through source/pipeline/shot.py on the assembled page (?region=skiwelt&dev=1), clock faked to Fri 15 Jan 2027 11:30
Vienna (in season), Math.random seeded. Phone shots at 375 x 812 through checks/shot_at.py (shot.py's own phone size is
390 x 844). Shots go to source/shots/skiwelt/ (git-ignored): <dev>-<scene>.png. The ride runs in Playwright, where
navigator.webdriver is true, so the app's guard keeps directions silent (the guard is not touched or stubbed).
THREE_JS: three.js r128 (default: the main checkout's mobile/node_modules copy)."""
import subprocess, sys, os, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__))
WT = os.path.abspath(os.path.join(HERE, '../../../..'))
OUT = os.environ.get('OUT_DIR') or os.path.join(WT, 'source/shots/skiwelt')
PY = os.environ.get('PY') or sys.executable
THREE = os.environ.get('THREE_JS') or os.path.join(os.path.dirname(os.path.dirname(WT)), 'mobile/node_modules/three/build/three.min.js')
C = "const c=window.skimap,P=c.PL,f=n=>P.findIndex(p=>p.n===n),h=re=>P.findIndex(p=>p.hut!=null&&re.test(p.n));"
look = lambda expr, r: f"const q={expr};c.st.orb.tx=q.x;c.st.orb.tz=q.z;c.st.orb.r={r};c.invalidate(300);"
T9 = "document.getElementById('rTime').value='9';"
TOWNS = [('soell', 'Söll'), ('scheffau', 'Scheffau am Wilden Kaiser'), ('ellmau', 'Ellmau'), ('going', 'Going am Wilden Kaiser'),
         ('itter', 'Itter'), ('hopfgarten', 'Hopfgarten im Brixental'), ('brixen', 'Brixen im Thale'), ('westendorf', 'Westendorf'),
         ('kiwest', 'Ki-West (Kirchberg)'), ('kirchberg', 'Kirchberg in Tirol'), ('kelchsau', 'Kelchsau')]
SC = {
 'main': [('overview', []),
          ('walk', ["js:" + C + "c.setMode('walk')"]),
          ('follow', ["js:" + C + "c.setMode('follow')"]),
          ('over2', ["js:" + C + "c.setMode('over')"]), ],
 'route': [('route', ["js:" + C + T9 + "c.setA(f('Söll'));c.addStop(h(/^Gipfelrestaurant Hohe Salve/),45);c.setB(f('Ellmau'))"]),
           ('route-easy', ["js:" + C + "document.querySelector('#rMode [data-m=easy]').click();c.findRoute()"]), ],
 'route2': [('route-west', ["js:" + C + T9 + "c.setA(f('Westendorf'));c.addStop(h(/^Berggasthaus Kandleralm/),45);c.setB(f('Hopfgarten im Brixental'))"]), ],
 'cards': [('hut', ["js:" + C + "const p=P[h(/^Gipfelrestaurant Hohe Salve/)];c.showCard('hut',p.hut);" + look('p', 2200)]),
           ('hut2', ["js:" + C + "const p=P[h(/^Rübezahl-Alm/)];c.showCard('hut',p.hut);" + look('p', 2600)]),
           ('lift', ["js:" + C + "const p=P.find(p=>p.n==='Top of 8er Gondelbahn Hohe Salve');c.showCard('lift',p.lift);" + look('p', 3500)]),
           ('ride', ["js:" + C + "const i=window.__RG.data.lifts.findIndex(l=>l.n==='8er Gondelbahn Hohe Salve');c.startRide('l'+i,'follow')", 'wait:30000']), ],
 'towns': [(k, ["js:" + C + look(f"window.__RG.data.towns.find(t=>t.n==={n!r})", 1100)]) for k, n in TOWNS],   # D.towns: Kirchberg and Kelchsau are labels only (no lift within 1.5 km, so not in the place list)
}
env = dict(os.environ, FAKE='1800009000000', SEED='1', QUERY='?region=skiwelt&dev=1', THREE_JS=THREE,
           PAGE_HTML=os.path.join(WT, 'source/app/index.html'))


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
