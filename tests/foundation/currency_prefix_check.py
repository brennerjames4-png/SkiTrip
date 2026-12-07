"""Trip finder price boxes: the currency prefix (€, CHF, ₾, "± CHF") never overlaps the number, and euro areas look as before.
Run: <venv python with playwright> tests/foundation/currency_prefix_check.py
A temporary copy of source/app + the _stub area is assembled once per currency (EUR, CHF, GEL) inside the copy (the repo's built
files are never written), opened at iPhone size (390x844), and the trip finder's two price inputs measured: the typed number must
start right of the prefix; with EUR the "Price a night" box keeps its old 30 px left padding.
Env: SHOTS=<dir> saves trip-<CUR>.png, THREE_JS=<three.js r128>, CHROME=<path>."""
import sys, os, json, shutil, tempfile, subprocess, threading, functools, http.server, pathlib, asyncio
W = pathlib.Path(__file__).resolve().parents[2]
from playwright.async_api import async_playwright
THREE = os.environ.get('THREE_JS') or next((str(p) for p in [W / 'source/node_modules/three/build/three.min.js', W / 'mobile/node_modules/three/build/three.min.js',
                                                              W.parents[1] / 'mobile/node_modules/three/build/three.min.js'] if p.exists()), None)
if not THREE: sys.exit('SKIP: three.js r128 not found (set THREE_JS)')
SHOTS = os.environ.get('SHOTS')
MEASURE = """(()=>{const o={};for(const id of ['tPrice','tPm']){const i=document.getElementById(id),em=i.parentElement.querySelector('em'),ri=i.getBoundingClientRect(),re=em.getBoundingClientRect();
 o[id]={pad:parseFloat(getComputedStyle(i).paddingLeft),textStart:ri.left+parseFloat(getComputedStyle(i).paddingLeft)+parseFloat(getComputedStyle(i).borderLeftWidth),emRight:re.right,em:em.textContent}}return o})()"""


def build(T, cur):
    S = T / cur / 'source'
    shutil.copytree(W / 'source/app', S / 'app', ignore=shutil.ignore_patterns('index.html'))
    shutil.copytree(W / 'source/pipeline', S / 'pipeline', ignore=shutil.ignore_patterns('__pycache__'))
    shutil.copytree(W / 'source/regions/_stub', S / 'regions/_stub')
    rj = json.loads((S / 'regions/_stub/region.json').read_text())
    if cur != 'EUR': rj['currency'] = cur
    (S / 'regions/_stub/region.json').write_text(json.dumps(rj, ensure_ascii=False, indent=1))
    r = subprocess.run([sys.executable, str(S / 'pipeline/assemble.py')], capture_output=True, text=True)
    if r.returncode: sys.exit(f'FAIL assemble.py ({cur}):\n' + r.stdout + r.stderr)
    site = T / cur / 'site'; site.mkdir()
    (site / 'index.html').write_text((S / 'app/index.html').read_text().replace(
        '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script>' + open(THREE).read() + '</script>'))
    shutil.copytree(S / 'regions', site / 'regions')
    return site


async def main(T):
    ok = 0
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        for cur in ('EUR', 'CHF', 'GEL'):
            site = build(T, cur)
            srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(site)))
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route('**/*', lambda rt: rt.continue_() if rt.request.url.startswith('http://127.0.0.1') else rt.abort())
            await pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/index.html?region=_stub')
            await pg.wait_for_function('window.__trip && window.skimap && window.skimap.PL.length', timeout=60000)
            await pg.evaluate('window.__trip.openTrip()'); await pg.wait_for_timeout(900)
            m = await pg.evaluate(MEASURE)
            for id_, v in m.items():
                if not v['textStart'] >= v['emRight'] + 3: raise SystemExit(f'FAIL {cur} {id_}: prefix {v["em"]!r} ends at {v["emRight"]:.1f}, number starts at {v["textStart"]:.1f}')
                ok += 1
            if cur == 'EUR':
                if m['tPrice']['pad'] != 30: raise SystemExit(f'FAIL EUR price box padding changed: {m["tPrice"]["pad"]}')
                ok += 1
            if errs: raise SystemExit(f'FAIL {cur} page errors: {errs[:3]}')
            if SHOTS:
                pathlib.Path(SHOTS).mkdir(parents=True, exist_ok=True)
                await pg.locator('#tPrice').scroll_into_view_if_needed()
                await pg.locator('.tform').screenshot(path=str(pathlib.Path(SHOTS) / f'trip-{cur}.png'))
            print(cur, {k: (v['em'], round(v['pad'], 1)) for k, v in m.items()})
            await pg.close(); srv.shutdown()
        await b.close()
    return ok

T = pathlib.Path(tempfile.mkdtemp(prefix='skitrip-cur-'))
try:
    print(f'currency prefix checks passed ({asyncio.run(main(T))})')
finally:
    shutil.rmtree(T, ignore_errors=True)
