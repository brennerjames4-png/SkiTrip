"""The Campiglio screenshot set (Phase 0 acceptance): python3 source/test/phase0_shots.py <label> [page_html] [query]
Overview, walk, follow, a route with a stop, a hut card, town streets and a lift card, at desktop (1280x800) and iPhone
(390x844) size, through source/pipeline/shot.py with a fixed clock (FAKE, 15 Jan 2027 12:30 in Campiglio) and seeded
Math.random. Shots go to source/shots/<label>/ (OUT_DIR to change). ONLY=hut,town limits the scenes, J=<n> the parallel runs.
Compare two sets with source/test/pdiff.py. Uses source/.venv/bin/python (with playwright) and mobile/node_modules three.js.
Run-to-run noise: moving skiers and cabins (walk, follow, lift) and, now and then, a 1 px label shift (hut, town)."""
import subprocess, sys, os, concurrent.futures as cf
WT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S = os.environ.get('OUT_DIR') or os.path.join(WT, 'source/shots')
label = sys.argv[1]; page = sys.argv[2] if len(sys.argv) > 2 else WT + '/source/app/index.html'; query = sys.argv[3] if len(sys.argv) > 3 else ''
C = "const c=window.skimap||window.campiglio,P=c.PL,f=n=>P.findIndex(p=>p.n===n);"
look = lambda expr, r: f"const q={expr};c.st.orb.tx=q.x;c.st.orb.tz=q.z;c.st.orb.r={r};c.invalidate(300);"
SC = {
 'overview': [],
 'walk': ["js:" + C + "c.setMode('walk')"],
 'follow': ["js:" + C + "c.setMode('follow')"],
 'route': ["js:" + C + "c.setA(f('Madonna di Campiglio'));c.addStop(P.findIndex(p=>p.hut!=null&&/Chalet Fiat Spinale/.test(p.n)),60);c.setB(f('Top of Grostè 1 express'))"],
 'hut': ["js:" + C + "const p=P.find(p=>p.hut!=null&&/Graffer/.test(p.n));c.showCard('hut',p.hut);" + look('p', 2200)],
 'town': ["js:" + C + look("P[f('Madonna di Campiglio')]", 1500)],
 'lift': ["js:" + C + "const p=P.find(p=>p.n==='Top of Spinale Express');c.showCard('lift',p.lift);" + look('p', 2600)],
}
env = dict(os.environ, FAKE='1800012600000', SEED='1', PAGE_HTML=page, OUT=f'{S}/{label}', QUERY=query,
           THREE_JS=WT + '/mobile/node_modules/three/build/three.min.js')
def run(job):
    dev, name = job; e = dict(env, OUT=f'{S}/{label}/{dev}-{name}')
    args = [WT + '/source/.venv/bin/python', WT + '/source/pipeline/shot.py'] + (['mobile'] if dev == 'mobile' else []) + SC[name] + [f'name:{dev}-{name}', 'shot']
    r = subprocess.run(args, env=e, capture_output=True, text=True, timeout=600)
    return dev, name, (r.stdout + r.stderr).strip()[-600:]
ONLY=os.environ.get('ONLY');jobs = [(d, n) for d in ('desktop', 'mobile') for n in SC if not ONLY or n in ONLY.split(',')]
with cf.ThreadPoolExecutor(int(os.environ.get('J', 4))) as ex:
    for dev, name, out in ex.map(run, jobs): print(f'{dev}-{name}: {out}')
