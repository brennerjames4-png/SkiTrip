"""Closure check (derived from islands.py) (Area Builder, read-only): which drawn lifts the app's own router can reach from a hub, and get back from.
    <python with playwright 1.59> source/regions/zermatt-cervinia/checks/islands.py > source/regions/zermatt-cervinia/checks/islands.txt
Serves the assembled page (source/app/index.html, three.js inlined, every other host blocked) as source/pipeline/shot.py does,
opens ?region=zermatt-cervinia&dev=1 with the clock faked to Fri 5 Mar 2027 09:00 Zurich (NOW=<epoch ms> changes it; 1800000000000 = Fri 15 Jan 2027 09:00, inside the 7 Jan - 26 Feb Glacier Ride II closure), and for every drawn lift asks the
route planner (findRoute: closed lifts are allowed as a fallback, so this is the network, not the day's opening) for
  hub -> bottom of the lift   and   top of the lift -> hub.
Hub = the bottom of the Matterhorn Express 1 (Zermatt village). A lift that fails either way is on an island (or is a dead end
the network cannot leave). Also lists the town endpoints the planner can reach both ways. The page runs in Playwright, where
navigator.webdriver is true, so the guard keeps directions silent (not touched or stubbed)."""
import asyncio, functools, http.server, os, pathlib, threading, json, collections
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parents[2]                    # source/
SITE = pathlib.Path(os.environ.get('SITE') or (SRC / 'shots/zermatt-cervinia')) / '_closure_site'; SITE.mkdir(parents=True, exist_ok=True)
THREE = os.environ.get('THREE_JS') or str(SRC.parents[2] / 'mobile/node_modules/three/build/three.min.js')
html = (SRC / 'app/index.html').read_text().replace(
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script>' + open(THREE).read() + '</script>')
html = html.replace('<head>', '<head><script>Date.now=()=>'+os.environ.get('NOW','1804233600000')+';(()=>{let s=1;Math.random=()=>(s=(s*16807)%2147483647)/2147483647})()</script>', 1)
(SITE / 'test.html').write_text(html)
SITE_NAME='_closure_site'

JS = r"""()=>{const c=window.skimap,P=c.PL,$=id=>document.getElementById(id),D=window.__RG.data;
 const gi=D.lifts.findIndex(L=>/Glacier Ride II/.test(L.n)),top=P.findIndex(q=>q.lift===gi),bot=P.findIndex(q=>q.liftB===gi);
 const town=n=>P.findIndex(p=>p.n===n&&p.g==='Towns'),named=re=>P.findIndex(p=>re.test(p.n));
 const sch=named(/^Top of Matterhorn Express 2/);
 const T=[['Zermatt -> Testa Grigia (bottom of Glacier Ride II)',town('Zermatt'),bot],['Schwarzsee (top of Matterhorn Express 2) -> Testa Grigia (bottom of Glacier Ride II)',sch,bot],
  ['Breuil-Cervinia -> Matterhorn Glacier Paradise (top of Glacier Ride II)',town('Breuil-Cervinia'),top],['Testa Grigia (bottom of Glacier Ride II) -> Matterhorn Glacier Paradise (top)',bot,top],
  ['Valtournenche -> Matterhorn Glacier Paradise (top of Glacier Ride II)',town('Valtournenche'),top],['Matterhorn Glacier Paradise (top) -> Testa Grigia (bottom)',top,bot],
  ['Zermatt -> Breuil-Cervinia (control)',town('Zermatt'),town('Breuil-Cervinia')],['Breuil-Cervinia -> Zermatt (control)',town('Breuil-Cervinia'),town('Zermatt')]];
 const out=[];
 for(const [n,a,b] of T){ if(a<0||b<0){out.push({n,err:'place not found '+a+' '+b});continue}
  for(const mode of ['quickest']){ $('rFrom').value=String(a);$('rTo').value=String(b);c.findRoute();const t=$('rOut').textContent.replace(/\s+/g,' ');
   out.push({n,head:t.slice(0,40),ride2:/Ride Matterhorn Glacier Ride II/.test(t),warn:(t.match(/Matterhorn Glacier Ride II[^.]*isn.t running[^.]*\./)||[''])[0],
     lifts:(t.match(/Ride [^0-9]*?(?=Gondola|Chairlift|Cable car|Drag lift|Rack railway|Funicular)/g)||[]).map(x=>x.replace(/^Ride /,'').trim()).join(' > ').slice(0,420)}) } }
 return out}"""

class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?', 1)[0]
        if p.startswith('/regions/'): return str(SRC / 'regions' / p[len('/regions/'):])
        return super().translate_path(path)
    def log_message(self, *a): pass


async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(SITE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_address[1]}/'
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 800})
        await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        await pg.goto(base + 'test.html?region=zermatt-cervinia&dev=1')
        await pg.wait_for_selector('#load.hide', state='attached', timeout=240000)
        await pg.wait_for_timeout(2000)
        await pg.evaluate("document.getElementById('rTime').value='9'")
        R = await pg.evaluate(JS)
        await b.close()
    srv.shutdown()
    print('Clock (epoch ms):', os.environ.get('NOW', '1804233600000'), '(1800000000000 = Fri 15 Jan 2027 09:00 Zurich, inside the 7 Jan-26 Feb closure; 1804233600000 = Fri 5 Mar 2027, outside)')
    for r in R:
        if 'err' in r: print('-', r['n'], r['err']); continue
        print(f"- {r['n']}: {r['head']} | rides Glacier Ride II: {'YES' if r['ride2'] else 'no'} | warning: {r['warn'] or 'none'}\n    lifts: {r['lifts']}")

asyncio.run(main())
