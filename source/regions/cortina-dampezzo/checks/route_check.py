"""Routing and island check for Cortina d\'Ampezzo, run through the assembled page's own router (Builder check, not an app file).

    <python with playwright> source/regions/cortina-dampezzo/checks/route_check.py [--lifts] [A=<place regex> B=<place regex> ...]

Needs source/app/index.html assembled with the area (python3 source/pipeline/assemble.py; restore it with git checkout afterwards).
Clock: Fri 15 Jan 2027 11:30 Rome (every lift in season). Default: the town place "Kitzbühel" <-> a few named journeys (see KEY below).
Flags: --lifts (town <-> every lift bottom and top, both ways), --all (town <-> every one of the places, both ways), --places (list the places),
--towns (every town place <-> every other town place), --key (the named journeys only). CLOCK=<epoch ms> overrides the clock."""
import sys, os, re, json, asyncio, pathlib, threading, functools, http.server
from playwright.async_api import async_playwright
WT = pathlib.Path(__file__).resolve().parents[4]; R = WT / 'source'
tj = os.environ.get('THREE_JS') or str(WT.parent.parent / 'mobile/node_modules/three/build/three.min.js')
html = (R / 'app/index.html').read_text().replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script>' + open(tj).read() + '</script>')
html = html.replace('<head>', '<head><script>Date.now=()=>'+os.environ.get('CLOCK', '1800009000000')+';</script>', 1)   # default 2027-01-15 11:30 Rome (Pernerlift still open); CLOCK=<epoch ms> overrides (1800012600000 = 12:30, Pernerlift shut; 1800028800000 = 17:00, lifts shut)
SITE = pathlib.Path(os.environ.get('OUT') or (R / 'shots/cortina-dampezzo/_route')); SITE.mkdir(parents=True, exist_ok=True); (SITE / 'test.html').write_text(html)
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?', 1)[0]
        return str(R / 'regions' / p[len('/regions/'):]) if p.startswith('/regions/') else super().translate_path(path)
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(SITE)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}/'
JS = """(pairs)=>{const c=window.skimap,P=c.PL,out=[];const find=re=>P.findIndex(p=>new RegExp(re,'i').test(p.n));
 for(const [a,b] of pairs){const ia=typeof a==='number'?a:find(a),ib=typeof b==='number'?b:find(b);
  if(ia<0||ib<0){out.push({a,b,err:'no such place'});continue}
  c.setA(ia);c.setB(ib);const t=document.getElementById('rOut').innerText.replace(/\\s+/g,' ');
  const sum=(document.getElementById('rsum')||{}).innerText||'';const ok=!/No way found/.test(t);
  out.push({a:P[ia].n,b:P[ib].n,ok,txt:ok?'':t.slice(0,160),sum,warn:(t.match(/(There is no open way|Not running on[^.]*\\.)/)||[''])[0],via:(t.match(/Ride [^·]*?(?= (Gondola|Chairlift|Drag|Rack))/g)||[]).join(' > ').slice(0,200),bus:/Ski bus/.test(t),walk:/Walk or skate/.test(t)})}
 return out}"""
async def main():
    args = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(BASE) else r.abort())
        await pg.goto(BASE + 'test.html?region=cortina-dampezzo&dev=1')
        await pg.wait_for_selector('#load.hide', state='attached', timeout=180000); await pg.wait_for_timeout(1500)
        info = await pg.evaluate("()=>{const c=window.skimap;return {n:c.PL.length,places:c.PL.map((p,i)=>[i,p.n,p.lift!=null?'L':p.hut!=null?'H':p.town!=null?'T':'?'])}}")
        pl = info['places']; print(len(pl), 'places')
        if '--places' in args: print([(i, n, k) for i, n, k in pl])
        pairs = [tuple(a.split('=', 1)[1] for a in args[i:i + 2]) for i in range(0, len([a for a in args if '=' in a]), 2)] if any('=' in a for a in args) else []
        if not pairs:
            ix = {n: i for i, n, k in pl}; home = ix["Cortina d'Ampezzo"]
            tops = {n[len('Top of '):]: i for i, n, k in pl if k == 'L'}          # kind L = a lift's top place
            lifts = [(n, ix['Bottom of ' + n], i) for n, i in tops.items() if 'Bottom of ' + n in ix]
            T = lambda n: 'Top of ' + n
            KEY = [("Cortina d'Ampezzo", T('Ra Valles – Cima Tofana')), (T('Ra Valles – Cima Tofana'), "Cortina d'Ampezzo"), ("Cortina d'Ampezzo", T('Faloria')), (T('Faloria'), "Cortina d'Ampezzo"),
                   ("Cortina d'Ampezzo", T('Vitelli')), (T('Vitelli'), "Cortina d'Ampezzo"), ("Cortina d'Ampezzo", T('Rio Gere – Son Forca')), (T('Rio Gere – Son Forca'), "Cortina d'Ampezzo"),
                   ("Cortina d'Ampezzo", T('Padeon')), (T('Padeon'), "Cortina d'Ampezzo"),
                   ("Cortina d'Ampezzo", 'Pocol'), ('Pocol', "Cortina d'Ampezzo"), ("Cortina d'Ampezzo", T('Cortina Skyline 2 (Cianzopè – Bai de Dones)')), (T('Cortina Skyline 2 (Cianzopè – Bai de Dones)'), "Cortina d'Ampezzo"),
                   ("Cortina d'Ampezzo", T('5 Torri')), (T('5 Torri'), "Cortina d'Ampezzo"), ("Cortina d'Ampezzo", T('Averau')), (T('Averau'), "Cortina d'Ampezzo"),
                   ("Cortina d'Ampezzo", T('Fedare')), (T('Fedare'), "Cortina d'Ampezzo"), ("Cortina d'Ampezzo", T('Croda Negra')), (T('Croda Negra'), "Cortina d'Ampezzo"),
                   ("Cortina d'Ampezzo", T('Falzarego – Lagazuoi')), (T('Falzarego – Lagazuoi'), "Cortina d'Ampezzo"), ("Cortina d'Ampezzo", T('Col Gallina')), (T('Col Gallina'), "Cortina d'Ampezzo"),
                   (T('Ra Valles – Cima Tofana'), T('5 Torri')), (T('5 Torri'), T('Ra Valles – Cima Tofana')), (T('Faloria'), T('Ra Valles – Cima Tofana')), (T('Falzarego – Lagazuoi'), T('Faloria')),
                   (T('Pian Ra Valles – Bus Tofana'), "Cortina d'Ampezzo"), ('Passo Falzarego', "Cortina d'Ampezzo"), ("Cortina d'Ampezzo", 'Passo Falzarego')]
            for x, y in KEY:
                if x in ix or any(re.search(x, n) for n in ix): pairs.append((ix.get(x, x), ix.get(y, y)))
            if '--lifts' in args:
                for n, lb, lt in lifts: pairs += [(home, lb), (lb, home), (home, lt), (lt, home)]
            if '--all' in args:
                pairs += [(home, i) for i, n, k in pl if i != home] + [(i, home) for i, n, k in pl if i != home]
            if '--towns' in args:
                tw = [i for i, n, k in pl if k == 'T']; pairs += [(x, y) for x in tw for y in tw if x != y]
        res = await pg.evaluate(JS, pairs)
        bad = [r for r in res if not r.get('ok')]
        for r in res: print(('OK  ' if r.get('ok') else 'FAIL'), r.get('a'), '->', r.get('b'), '|', r.get('sum'), '|', r.get('via'), '| bus' if r.get('bus') else '', '| walk' if r.get('walk') else '', '|', r.get('warn', ''), r.get('err', ''), r.get('txt', ''))
        print(len(res) - len(bad), 'of', len(res), 'routes found;', len(bad), 'failed'); print('page errors:', errs[:5] or 'none')
        await b.close()
asyncio.run(main()); srv.shutdown()
