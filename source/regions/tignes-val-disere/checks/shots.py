"""Tignes–Val d'Isère screenshot set (Builder check, not an app file), after source/test/phase0_shots.py:
    <python with playwright> source/regions/tignes-val-disere/checks/shots.py [desktop|mobile ...]
Through source/pipeline/shot.py on the assembled page (?region=tignes-val-disere&dev=1), clock faked to Fri 15 Jan 2027
11:30 Paris, Math.random seeded. Shots go to source/shots/tignes-val-disere/ (git-ignored): <dev>-<scene>.png.
THREE_JS: three.js r128 (default: the main checkout's mobile/node_modules copy)."""
import subprocess, sys, os, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__))
WT = os.path.abspath(os.path.join(HERE, '../../../..'))
OUT = os.environ.get('OUT_DIR') or os.path.join(WT, 'source/shots/tignes-val-disere')
PY = os.environ.get('PY') or sys.executable
THREE = os.environ.get('THREE_JS') or os.path.join(os.path.dirname(os.path.dirname(WT)), 'mobile/node_modules/three/build/three.min.js')
C = "const c=window.skimap,P=c.PL,f=n=>P.findIndex(p=>p.n===n),h=re=>P.findIndex(p=>p.hut!=null&&re.test(p.n));"
look = lambda expr, r: f"const q={expr};c.st.orb.tx=q.x;c.st.orb.tz=q.z;c.st.orb.r={r};c.invalidate(300);"
T9 = "document.getElementById('rTime').value='9';"
TOWNS = [('val-claret', 'Val Claret'), ('le-lac', 'Tignes Le Lac'), ('lavachet', 'Le Lavachet'), ('tignes-1800', 'Tignes 1800'),
         ('brevieres', 'Les Brévières'), ('la-daille', 'La Daille'), ('vdi-centre', "Val d'Isère"), ('le-fornet', 'Le Fornet')]
SC = {
 'main': [('overview', []),
          ('walk', ["js:" + C + "c.setMode('walk')"]),
          ('follow', ["js:" + C + "c.setMode('follow')"]),
          ('over2', ["js:" + C + "c.setMode('over')"]), ],
 'route': [('route', ["js:" + C + T9 + "c.setA(f('Tignes Le Lac'));c.addStop(h(/^La Folie Douce/),45);c.setB(f('Le Fornet'))"]),
           ('route-easy', ["js:" + C + "document.querySelector('#rMode [data-m=easy]').click();c.findRoute()"]), ],
 'cards': [('hut', ["js:" + C + "const p=P[h(/^La Folie Douce/)];c.showCard('hut',p.hut);" + look('p', 2200)]),
           ('hut2', ["js:" + C + "const p=P[h(/^Le Panoramic/)];c.showCard('hut',p.hut);" + look('p', 2600)]),
           ('lift', ["js:" + C + "const p=P.find(p=>p.n==='Top of Funiculaire Perce-Neige');c.showCard('lift',p.lift);" + look('p', 3000)]),
           ('ride', ["js:" + C + "const i=window.__RG.data.lifts.findIndex(l=>l.n==='Tovière');c.startRide('l'+i,'follow')", 'wait:30000']), ],
 'towns': [(k, ["js:" + C + look(f"P[f({n!r})]", 1100)]) for k, n in TOWNS],
}
env = dict(os.environ, FAKE='1800009000000', SEED='1', QUERY='?region=tignes-val-disere&dev=1', THREE_JS=THREE,
           PAGE_HTML=os.path.join(WT, 'source/app/index.html'))


def run(job):
    dev, group = job
    args = [PY, os.path.join(WT, 'source/pipeline/shot.py')] + (['mobile'] if dev == 'mobile' else [])
    for name, steps in SC[group]: args += steps + [f'name:{dev}-{name}', 'shot']
    r = subprocess.run(args, env=dict(env, OUT=OUT), capture_output=True, text=True, timeout=1200)
    return dev, group, (r.stdout + r.stderr).strip()[-1500:]


devs = [a for a in sys.argv[1:] if a in ('desktop', 'mobile')] or ['desktop', 'mobile']
groups = [a for a in sys.argv[1:] if a in SC] or list(SC)
with cf.ThreadPoolExecutor(int(os.environ.get('J', 4))) as ex:
    for dev, group, out in ex.map(run, [(d, g) for d in devs for g in groups]): print(f'== {dev} {group}\n{out}')
