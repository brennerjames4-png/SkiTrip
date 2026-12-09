"""Routing and island check for Sölden, run through the assembled page's own router (Builder check, not an app file).

    <python with playwright> source/regions/soelden/checks/route_check.py [--lifts] [A=<place regex> B=<place regex> ...]

Needs source/app/index.html assembled with the area (python3 source/pipeline/assemble.py; restore it with git checkout afterwards).
Clock: Fri 15 Jan 2027 11:30 Vienna (every lift in season). Default: the town place "Sölden" <-> a few named journeys (see KEY below).
Flags: --lifts (town <-> every lift bottom and top, both ways), --all (town <-> every one of the places, both ways), --places (list the places),
--towns (every town place <-> every other town place), --key (the named journeys only). CLOCK=<epoch ms> overrides the clock (round 2: 08:00 = 1799996400000,
11:30 = 1800009000000, 17:30 = 1800030600000). Serves on port 8701 (OUT=<folder> for the site copy). Round 2 full run: --all --lifts --towns, 492 of 496."""
import sys, os, re, json, asyncio, pathlib, threading, functools, http.server
from playwright.async_api import async_playwright
WT = pathlib.Path(__file__).resolve().parents[4]; R = WT / 'source'
tj = os.environ.get('THREE_JS') or str(WT.parent.parent / 'mobile/node_modules/three/build/three.min.js')
html = (R / 'app/index.html').read_text().replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script>' + open(tj).read() + '</script>')
html = html.replace('<head>', '<head><script>Date.now=()=>'+os.environ.get('CLOCK', '1800009000000')+';</script>', 1)   # default 2027-01-15 11:30 Vienna (Pernerlift still open); CLOCK=<epoch ms> overrides (1800012600000 = 12:30, Pernerlift shut; 1800028800000 = 17:00, lifts shut)
SITE = pathlib.Path(os.environ.get('OUT') or (R / 'shots/soelden/_route')); SITE.mkdir(parents=True, exist_ok=True); (SITE / 'test.html').write_text(html)
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?', 1)[0]
        return str(R / 'regions' / p[len('/regions/'):]) if p.startswith('/regions/') else super().translate_path(path)
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8701), functools.partial(H, directory=str(SITE)))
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
        await pg.goto(BASE + 'test.html?region=soelden&dev=1')
        await pg.wait_for_selector('#load.hide', state='attached', timeout=180000); await pg.wait_for_timeout(1500)
        info = await pg.evaluate("()=>{const c=window.skimap;return {n:c.PL.length,places:c.PL.map((p,i)=>[i,p.n,p.lift!=null?'L':p.hut!=null?'H':p.town!=null?'T':'?'])}}")
        pl = info['places']; print(len(pl), 'places')
        if '--places' in args: print([(i, n, k) for i, n, k in pl])
        pairs = [tuple(a.split('=', 1)[1] for a in args[i:i + 2]) for i in range(0, len([a for a in args if '=' in a]), 2)] if any('=' in a for a in args) else []
        if not pairs:
            ix = {n: i for i, n, k in pl}; home = ix['Sölden']
            tops = {n[len('Top of '):]: i for i, n, k in pl if k == 'L'}          # kind L = a lift's top place
            lifts = [(n, ix['Bottom of ' + n], i) for n, i in tops.items() if 'Bottom of ' + n in ix]
            KEY = [('Sölden', 'Top of Gaislachkoglbahn II'), ('Top of Gaislachkoglbahn II', 'Sölden'), ('Sölden', 'Top of Giggijochbahn'), ('Top of Giggijochbahn', 'Sölden'),
                   ('Sölden', 'Top of Schwarze Schneid Bahn II'), ('Top of Schwarze Schneid Bahn II', 'Sölden'), ('Sölden', 'Top of Tiefenbachbahn'), ('Top of Tiefenbachbahn', 'Sölden'),
                   ('Sölden', 'Hochsölden'), ('Hochsölden', 'Sölden'), ('Hochsölden', 'Top of Gaislachkoglbahn II'), ('Top of Gaislachkoglbahn II', 'Top of Giggijochbahn'), ('Top of Giggijochbahn', 'Top of Gaislachkoglbahn II'), ('Sölden', 'Top of Gletscherexpress'), ('Top of Gletscherexpress', 'Sölden'), ('Sölden', 'Top of Seiterkarbahn'), ('Sölden', 'Top of Schwarze Schneid Bahn I'), ('Top of Tiefenbachbahn', 'Top of Schwarze Schneid Bahn II'),
                   ('Top of Tiefenbachbahn', 'Top of Gaislachkoglbahn II'), ('Top of Tiefenbachbahn', 'Sölden'), ('Top of Gletscherexpress', 'Top of Tiefenbachbahn'), ('Top of Schwarze Schneid Bahn II', 'Top of Tiefenbachbahn')]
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
