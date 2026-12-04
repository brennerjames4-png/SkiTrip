"""Portes du Soleil screenshot set (copied from SkiWelt's checks/shots.py) (Builder check, not an app file), after Sella Ronda's and Tignes' checks/shots.py:
    <python with playwright> source/regions/portes-du-soleil/checks/shots.py [desktop|mobile ...] [main|route|route2|cards|towns ...]
Through source/pipeline/shot.py on the assembled page (?region=portes-du-soleil&dev=1), clock faked to Fri 15 Jan 2027 11:30
Paris (in season everywhere), Math.random seeded. Phone shots at 375 x 812 through checks/shot_at.py (shot.py's own phone size is
390 x 844). Shots go to source/shots/portes-du-soleil/ (git-ignored): <dev>-<scene>.png. The ride runs in Playwright, where
navigator.webdriver is true, so the app's guard keeps directions silent (the guard is not touched or stubbed).
THREE_JS: three.js r128 (default: the main checkout's mobile/node_modules copy)."""
import subprocess, sys, os, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__))
WT = os.path.abspath(os.path.join(HERE, '../../../..'))
OUT = os.environ.get('OUT_DIR') or os.path.join(WT, 'source/shots/portes-du-soleil')
PY = os.environ.get('PY') or sys.executable
THREE = os.environ.get('THREE_JS') or os.path.join(os.path.dirname(os.path.dirname(WT)), 'mobile/node_modules/three/build/three.min.js')
C = "const c=window.skimap,P=c.PL,f=n=>P.findIndex(p=>p.n===n),h=re=>P.findIndex(p=>p.hut!=null&&re.test(p.n));"
look = lambda expr, r: f"const q={expr};c.st.orb.tx=q.x;c.st.orb.tz=q.z;c.st.orb.r={r};c.invalidate(300);"
T9 = "document.getElementById('rTime').value='9';"
TOWNS = [('avoriaz', 'Avoriaz'), ('prodains', 'Les Prodains'), ('morzine', 'Morzine'), ('lesgets', 'Les Gets'), ('ardent', 'Ardent'),
         ('lindarets', 'Les Lindarets'), ('chatel', 'Châtel'), ('prelajoux', 'Pré-la-Joux'), ('lachapelle', "La Chapelle-d'Abondance"),
         ('champery', 'Champéry'), ('crosets', 'Les Crosets'), ('champoussin', 'Champoussin'), ('morgins', 'Morgins'),
         ('montriond', 'Montriond'), ('torgon', 'Torgon')]
SC = {
 'main': [('overview', []),
          ('walk', ["js:" + C + "c.setMode('walk')"]),
          ('follow', ["js:" + C + "c.setMode('follow')"]),
          ('over2', ["js:" + C + "c.setMode('over')"]), ],
 # across the border: Avoriaz (FR) -> lunch in Les Crosets (CH) -> Champéry (CH)
 'route': [('route', ["js:" + C + T9 + "c.setA(f('Avoriaz'));c.addStop(h(/^Hôtel Restaurant Mountain Lodge/),45);c.setB(f('Champéry'))"]),
           ('route-easy', ["js:" + C + "document.querySelector('#rMode [data-m=easy]').click();c.findRoute()"]), ],
 # Morgins (CH) -> lunch at Les Lindarets (FR) -> Morzine (FR)
 'route2': [('route-west', ["js:" + C + T9 + "c.setA(f('Morgins'));c.addStop(h(/^La Terrasse des Lindarets/),45);c.setB(f('Morzine'))"]), ],
 'cards': [('hut', ["js:" + C + "const p=P[h(/^Hôtel Restaurant Mountain Lodge/)];c.showCard('hut',p.hut);" + look('p', 2200)]),
           ('hut2', ["js:" + C + "const p=P[h(/^La Terrasse des Lindarets/)];c.showCard('hut',p.hut);" + look('p', 2600)]),
           ('lift', ["js:" + C + "const p=P.find(p=>p.n==='Top of Prodains 3S');c.showCard('lift',p.lift);" + look('p', 3500)]),
           ('ride', ["js:" + C + "const i=window.__RG.data.lifts.findIndex(l=>l.n==='Champery-Croix de Culet');c.startRide('l'+i,'follow')", 'wait:30000']), ],
 'towns': [(k, ["js:" + C + look(f"window.__RG.data.towns.find(t=>t.n==={n!r})", 1100)]) for k, n in TOWNS],   # Montriond and Torgon are labels only (no drawn lift within 1.5 km)
}
env = dict(os.environ, FAKE='1800009000000', SEED='1', QUERY='?region=portes-du-soleil&dev=1', THREE_JS=THREE,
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
