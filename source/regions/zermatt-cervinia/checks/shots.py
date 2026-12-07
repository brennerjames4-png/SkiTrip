"""Zermatt-Cervinia screenshot set (Builder check, not an app file). iPhone size (390 x 844), assembled page, clock faked to
Fri 5 Mar 2027 09:00 Zurich (NOW=<epoch ms> changes it), Math.random seeded, every other host blocked.
    <python with playwright> source/regions/zermatt-cervinia/checks/shots.py [scene ...]      (scenes: overview run runit hut hutit rail liftz liftit plan trip brief)
Needs source/app/index.html freshly assembled (assemble.py). Output: source/shots/zermatt-cervinia/phone-<scene>.png (git-ignored).
The page runs in Playwright, where navigator.webdriver is true, so the app's guard keeps directions silent."""
import asyncio, functools, http.server, os, pathlib, sys, threading
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parents[2]
OUT = pathlib.Path(os.environ.get('OUT') or (SRC / 'shots/zermatt-cervinia')); OUT.mkdir(parents=True, exist_ok=True)
SITE = OUT / '_shots_site'; SITE.mkdir(exist_ok=True)
THREE = os.environ.get('THREE_JS') or str(SRC.parents[2] / 'mobile/node_modules/three/build/three.min.js')
NOW = os.environ.get('NOW', '1804233600000')
html = (SRC / 'app/index.html').read_text().replace(
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script>' + open(THREE).read() + '</script>')
html = html.replace('<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;800&display=swap" rel="stylesheet">', '')
html = html.replace('<head>', '<head><script>Date.now=()=>' + NOW + ';(()=>{let s=1;Math.random=()=>(s=(s*16807)%2147483647)/2147483647})()</script>', 1)
(SITE / 'test.html').write_text(html)

class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?', 1)[0]
        if p.startswith('/regions/'): return str(SRC / 'regions' / p[len('/regions/'):])
        if p.startswith('/tests/'): return str(SRC.parent / 'tests' / p[len('/tests/'):])
        return super().translate_path(path)
    def log_message(self, *a): pass

C = "const c=window.skimap,P=c.PL,D=window.__RG.data,look=(x,z,r)=>{c.st.orb.tx=x;c.st.orb.tz=z;c.st.orb.r=r;c.invalidate(300)};"
RUN = C + "const i=D.runs.findIndex(r=>r.n===%r);const r=D.runs[i];c.showCard('run',i);look(r.p[0],r.p[1],%d);"
HUT = C + "const p=P[P.findIndex(p=>p.hut!=null&&/%s/.test(p.n))];c.showCard('hut',p.hut);look(p.x,p.z,2200);"
SCENES = {
 'overview': ('', ''),
 'run': ('', RUN % ('Skiweg', 2600)),            # Swiss side (Ch scheme: yellow = ski route)
 'runit': ('', RUN % ('Ventina Goillet', 2600)),   # Italian side (It scheme)
 'hut': ('', HUT % 'Chez Vrony'),
 'hutit': ('', HUT % 'Rocce Nere'),
 'rail': ('', C + "const p=P.find(p=>p.lift!=null&&/Gornergrat Bahn/.test(D.lifts[p.lift].n));c.showCard('lift',p.lift);look(p.x,p.z,5200);"),
 'liftz': ('', C + "const L0=window.__live;L0.apply([{src:'zbag',kind:'lifts',id:'1',sector:'Sunnegga-Rothorn',name:'Zermatt - Sunnegga',open:true,state:'open',hrs:'08:30 - 17:30'},{src:'cervino',kind:'lifts',sector:'CERVINIA IMPIANTI',no:'',name:'Cime Bianche Laghi',open:true,state:'O',hrs:'09:00 - 16:20',type:'TPH'}],Date.now());" + "const i=[...L0.LIVE.lifts].find(([k,v])=>v.daily)[0];const p=P.find(p=>p.lift===i);c.showCard('lift',i);look(p.x,p.z,3500);"),
 'liftit': ('', C + "const L0=window.__live;L0.apply([{src:'zbag',kind:'lifts',id:'1',sector:'Sunnegga-Rothorn',name:'Zermatt - Sunnegga',open:true,state:'open',hrs:'08:30 - 17:30'},{src:'cervino',kind:'lifts',sector:'CERVINIA IMPIANTI',no:'',name:'Cime Bianche Laghi',open:true,state:'O',hrs:'09:00 - 16:20',type:'TPH'}],Date.now());" + "const i=[...L0.LIVE.lifts].find(([k,v])=>!v.daily)[0];const p=P.find(p=>p.lift===i);c.showCard('lift',i);look(p.x,p.z,3500);"),
 'plan': ('', "window.__dpui.open()"),
 'trip': ('', "window.__trip.openTrip()"),
 'brief': ('&cond=zermatt-cervinia-calm&condopen=1', ''),
}

async def main(names):
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(SITE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_address[1]}/'
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for n in names:
            q, js = SCENES[n]
            pg = await b.new_page(viewport={'width': 390, 'height': 844})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
            await pg.goto(base + 'test.html?region=zermatt-cervinia&dev=1' + q)
            await pg.wait_for_selector('#load.hide', state='attached', timeout=240000)
            await pg.wait_for_timeout(2500)
            if n == 'brief':
                await pg.wait_for_timeout(3000)
                for t in ('I understand and accept',):
                    el = pg.get_by_text(t)
                    if await el.count(): await el.first.evaluate('e=>e.click()'); await pg.wait_for_timeout(2500)
            if js: await pg.evaluate(js); await pg.wait_for_timeout(2500)
            if n == 'plan':
                el = pg.get_by_text('Plan now with these answers')
                if await el.count(): await el.first.evaluate('e=>e.click()'); await pg.wait_for_timeout(4000)
            await pg.screenshot(path=str(OUT / f'phone-{n}.png'))
            print(n, 'errors:', '; '.join(errs[:3]) or 'none')
            await pg.close()
        await b.close()
    srv.shutdown()

asyncio.run(main([a for a in sys.argv[1:] if a in SCENES] or list(SCENES)))
