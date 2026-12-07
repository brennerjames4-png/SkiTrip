"""App-level check of lift type t (rack railway), in headless Chromium, without touching the repo's built files.
Run: <venv python with playwright> tests/foundation/train_app_check.py
A temporary copy of source/app + source/pipeline and the _stub area gets one extra lift of type t ('Stub Railway', a curved
line); assemble.py builds the page inside that copy (source/app/index.html and regions/ of the repo are never written). Checks:
the page opens with no script error, the railway's card and its search row say "Rack railway", the chairlift's still say
"Chairlift", and the railway is drawn along its curve (its path bends; a cable lift's path would be one straight line).
Env: SHOT=<png> saves the overview, THREE_JS=<three.js r128> (default: the main checkout's mobile/node_modules), CHROME=<path> (default: Playwright's)."""
import sys, os, json, shutil, tempfile, subprocess, threading, functools, http.server, pathlib, asyncio
W = pathlib.Path(__file__).resolve().parents[2]
from playwright.async_api import async_playwright

THREE = os.environ.get('THREE_JS') or next((str(p) for p in [W / 'source/node_modules/three/build/three.min.js', W / 'mobile/node_modules/three/build/three.min.js',
                                                              W.parents[1] / 'mobile/node_modules/three/build/three.min.js'] if p.exists()), None)
if not THREE: sys.exit('SKIP: three.js r128 not found (set THREE_JS)')
T = pathlib.Path(tempfile.mkdtemp(prefix='skitrip-train-'))
try:
    S = T / 'source'
    shutil.copytree(W / 'source/app', S / 'app', ignore=shutil.ignore_patterns('index.html'))
    shutil.copytree(W / 'source/pipeline', S / 'pipeline', ignore=shutil.ignore_patterns('__pycache__'))
    shutil.copytree(W / 'source/regions/_stub', S / 'regions/_stub')
    d = json.loads((S / 'regions/_stub/data.json').read_text())
    d['lifts'].append({'n': 'Stub Railway', 't': 't', 'zb': 1132, 'zt': 1868, 'm': 20.0, 'cl': '16:00', 'a': 'Stub',
                       'p': [300.0, 1000.0, 600.0, 500.0, 400.0, 0.0, 700.0, -500.0, 500.0, -1000.0]})
    (S / 'regions/_stub/data.json').write_text(json.dumps(d, separators=(',', ':')))
    r = subprocess.run([sys.executable, str(S / 'pipeline/assemble.py')], capture_output=True, text=True)
    if r.returncode: sys.exit('FAIL assemble.py:\n' + r.stdout + r.stderr)
    site = T / 'site'; site.mkdir()
    html = (S / 'app/index.html').read_text().replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',
                                                      '<script>' + open(THREE).read() + '</script>')
    (site / 'index.html').write_text(html)
    shutil.copytree(S / 'regions', site / 'regions')
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(site)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    URL = f'http://127.0.0.1:{srv.server_address[1]}/index.html?region=_stub'

    async def main():
        errs, ok = [], 0
        async with async_playwright() as p:
            b = await p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
            pg = await b.new_page(viewport={'width': 1280, 'height': 800})
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route('**/*', lambda rt: rt.continue_() if rt.request.url.startswith('http://127.0.0.1') else rt.abort())
            await pg.goto(URL)
            await pg.wait_for_function('window.skimap && window.skimap.PL && window.skimap.PL.length', timeout=60000)
            await pg.wait_for_timeout(1500)
            if os.environ.get('SHOT'): await pg.screenshot(path=os.environ['SHOT'])
            def check(c, what):
                nonlocal ok
                if not c: raise SystemExit(f'FAIL {what}')
                ok += 1
            card = lambda i: pg.evaluate(f"(()=>{{skimap.showCard('lift',{i});return document.getElementById('card').innerText}})()")
            t = await card(1); check('Rack railway' in t and 'Stub Railway' in t, f'railway card says Rack railway: {t[:120]!r}')
            c = await card(0); check('Chairlift' in c and 'Rack railway' not in c, f'chairlift card unchanged: {c[:120]!r}')
            await pg.fill('#sq', 'Stub Railway'); await pg.wait_for_timeout(300)
            s = await pg.inner_text('#sugg'); check('Rack railway' in s, f'search row says Rack railway: {s[:160]!r}')
            await pg.fill('#sq', 'Stub Express'); await pg.wait_for_timeout(300)
            s = await pg.inner_text('#sugg'); check('Chairlift' in s, f'chairlift search row unchanged: {s[:160]!r}')
            # drawn along the track: the railway's 'Top of' / 'Bottom of' places exist and the route between them rides it
            n = await pg.evaluate("skimap.PL.filter(p=>/of Stub Railway$/.test(p.n)).length"); check(n == 2, f'top and bottom places of the railway ({n})')
            tubes = await pg.evaluate("[0,1].map(i=>__scene.children.filter(o=>o.userData&&o.userData.kind==='lift'&&o.userData.i===i).length)")
            check(tubes[0] == 1 and tubes[1] > 3, f'chairlift: one straight tap target; railway: one per stretch of its curved track {tubes}')
            check(not errs, f'no page errors: {errs[:3]}')
            await b.close()
        return ok
    ok = asyncio.run(main())
    srv.shutdown()
    print(f'train app checks passed ({ok})')
finally:
    shutil.rmtree(T, ignore_errors=True)
