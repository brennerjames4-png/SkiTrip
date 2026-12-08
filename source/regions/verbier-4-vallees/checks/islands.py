"""Islands check (Area Builder, read-only): which drawn lifts the app's own router can reach from a hub, and get back from.
    <python with playwright 1.59> source/regions/verbier-4-vallees/checks/islands.py > source/regions/verbier-4-vallees/checks/islands.txt
Serves the assembled page (source/app/index.html, three.js inlined, every other host blocked) as source/pipeline/shot.py does,
opens ?region=verbier-4-vallees&dev=1 with the clock faked to Fri 15 Jan 2027 09:00 Zurich, and for every drawn lift asks the
route planner (findRoute: closed lifts are allowed as a fallback, so this is the network, not the day's opening) for
  hub -> bottom of the lift   and   top of the lift -> hub.
Hub = the bottom of the Médran 4 gondola (Verbier centre). A lift that fails either way is on an island (or is a dead end
the network cannot leave). Also lists the town endpoints the planner can reach both ways. The page runs in Playwright, where
navigator.webdriver is true, so the guard keeps directions silent (not touched or stubbed)."""
import asyncio, functools, http.server, os, pathlib, threading, json, collections
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parents[2]                    # source/
SITE = pathlib.Path(os.environ.get('SITE') or (SRC / 'shots/verbier-4-vallees')) / '_islands_site'; SITE.mkdir(parents=True, exist_ok=True)
THREE = os.environ.get('THREE_JS') or str(SRC.parents[2] / 'mobile/node_modules/three/build/three.min.js')
html = pathlib.Path(os.environ.get('PAGE_HTML') or (SRC / 'app/index.html')).read_text().replace(
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script>' + open(THREE).read() + '</script>')
html = html.replace('<head>', '<head><script>Date.now=()=>1799999999000;(()=>{let s=1;Math.random=()=>(s=(s*16807)%2147483647)/2147483647})()</script>', 1)
(SITE / 'test.html').write_text(html)
HUB = 'Bottom of Médran 4'
JS = r"""(hub)=>{const c=window.skimap,P=c.PL,$=id=>document.getElementById(id);
 const go=(a,b)=>{$('rFrom').value=String(a);$('rTo').value=String(b);c.findRoute();return !/No way found/.test($('rOut').textContent)};
 const h=P.findIndex(p=>p.n===hub);if(h<0)return {err:'no hub '+hub+' ; lifts '+window.__RG.data.lifts.length};
 const lifts=window.__RG.data.lifts,out=[];
 P.forEach((p,i)=>{if(p.lift!=null){const L=lifts[p.lift],b=P.findIndex(q=>q.liftB===p.lift);out.push({n:L.n,a:L.a,to:go(h,b),back:go(i,h)})}});
 const towns=P.map((p,i)=>[p,i]).filter(([p])=>p.g==='Towns').map(([p,i])=>({n:p.n,to:go(h,i),back:go(i,h)}));
 const say=(a,b)=>{const ia=P.findIndex(p=>p.n===a),ib=P.findIndex(p=>p.n===b);if(ia<0||ib<0)return a+' / '+b+': no such place';$('rFrom').value=String(ia);$('rTo').value=String(ib);c.findRoute();return a+' -> '+b+': '+$('rOut').textContent.replace(/\s+/g,' ').slice(0,420)};
 const proofs=[say('Verbier','Thyon 2000'),say('Thyon 2000','Verbier'),say('Verbier','Haute-Nendaz'),say('Haute-Nendaz','Verbier'),say('Verbier','Siviez'),say('Siviez','Verbier'),say('Verbier','La Tzoumaz'),say('La Tzoumaz','Verbier'),say('Verbier','Bruson'),say('Bruson','Verbier'),say('Le Châble','Verbier'),say('Verbier','Le Châble'),say('Verbier','Veysonnaz'),say('Veysonnaz','Verbier'),say('Verbier','Les Collons'),say('Les Collons','Verbier')];
 return {lifts:out,towns,proofs}}"""


class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?', 1)[0]
        if p.startswith('/regions/'): return str(SRC / 'regions' / p[len('/regions/'):])
        return super().translate_path(path)
    def log_message(self, *a): pass


async def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8702), functools.partial(H, directory=str(SITE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_address[1]}/'
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 800})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        await pg.goto(base + 'test.html?region=verbier-4-vallees&dev=1')
        await pg.wait_for_selector('#load.hide', state='attached', timeout=180000)
        await pg.wait_for_timeout(2000)
        await pg.evaluate("document.getElementById('rTime').value='9'")
        R = await pg.evaluate(JS, HUB)
        await b.close()
    srv.shutdown()
    if 'err' in R: raise SystemExit(R['err'])
    bad = [l for l in R['lifts'] if not (l['to'] and l['back'])]
    print(f"{len(R['lifts'])} drawn lifts; hub = {HUB}. {len(R['lifts']) - len(bad)} reachable from the hub and back; {len(bad)} not.\n")
    by = collections.defaultdict(list)
    for l in R['lifts']: by[l['a']].append(l)
    print('| Sub-area | Lifts | Hub -> lift fails | Lift -> hub fails |\n|---|---|---|---|')
    for a, L in sorted(by.items()):
        print(f"| {a} | {len(L)} | {', '.join(l['n'] for l in L if not l['to']) or '-'} | {', '.join(l['n'] for l in L if not l['back']) or '-'} |")
    print('\nTown endpoints (a drawn lift bottom within 1.5 km):')
    for t in R['towns']: print(f"- {t['n']}: {'ok both ways' if t['to'] and t['back'] else ('hub->town ' + ('ok' if t['to'] else 'FAILS') + ', town->hub ' + ('ok' if t['back'] else 'FAILS'))}")
    print('\nRoute proofs (the app\'s own planner, Fri 15 Jan 2027 09:00):')
    for t in R.get('proofs', []): print('- ' + t)
    print('\nPage errors:', '; '.join(errs[:10]) or 'none')

asyncio.run(main())
