"""Headless screenshot harness.
Usage:  shot.py [mobile] js:<code> wait:<ms> name:<file> shot ...
  js:<code>   run code in the page, then wait 2.5 s      wait:<ms>  wait
  name:<f>    file name for the next shot (default s<n>) shot       screenshot
The page is served over http from a temporary local server (region files are fetched at runtime, which file:// can't do):
the built page at /test.html and source/regions/ at /regions/. Every request to another host is blocked (no live status,
weather or fonts), so screenshots only depend on the build.
Env:  FAKE=<epoch ms>  fake Date.now (fixed sun and season day)   SEED=<n>  seed Math.random (repeatable textures)
      PAGE_HTML=<file> page to test (default source/app/index.html)   QUERY=<?...> added to the page URL
      OUT=<dir> output folder (default source/shots)   CHROME=<path> browser   THREE_JS=<path> three.js r128
      STORAGE=<json> localStorage entries set before the page loads
three.js r128 is inlined so the harness works offline: `npm i three@0.128.0` in source/ (or mobile/), or set THREE_JS."""
import sys, asyncio, os, pathlib, threading, functools, http.server, json
R = pathlib.Path(__file__).resolve().parent.parent  # source bundle root
OUT = pathlib.Path(os.environ.get('OUT') or (R / 'shots')); OUT.mkdir(parents=True, exist_ok=True)
from playwright.async_api import async_playwright
SRC = pathlib.Path(os.environ.get('PAGE_HTML') or (R / 'app/index.html'))
tj = os.environ.get('THREE_JS') or next((str(p) for p in [R / 'node_modules/three/build/three.min.js', R.parent / 'mobile/node_modules/three/build/three.min.js'] if p.exists()), str(R / 'node_modules/three/build/three.min.js'))
THREE = open(tj).read()
html = open(SRC).read().replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script>' + THREE + '</script>')
html = html.replace('<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;800&display=swap" rel="stylesheet">', '')
pre = ''
if os.environ.get('SEED'): pre += '<script>(()=>{let s=%d;Math.random=()=>(s=(s*16807)%%2147483647)/2147483647})()</script>' % (int(os.environ['SEED']) or 1)
if os.environ.get('FAKE'): pre += '<script>Date.now=()=>' + os.environ['FAKE'] + '</script>'
if os.environ.get('STORAGE'): pre += '<script>try{Object.entries(%s).forEach(([k,v])=>localStorage.setItem(k,v))}catch(e){}</script>' % os.environ['STORAGE']
if pre: html = html.replace('<head>', '<head>' + pre, 1)
SITE = OUT / '_site'; SITE.mkdir(exist_ok=True)
(SITE / 'test.html').write_text(html)
REGIONS = R / 'regions'

class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = path.split('?', 1)[0].split('#', 1)[0]
        if p.startswith('/regions/'): return str(REGIONS / p[len('/regions/'):])
        return super().translate_path(path)
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(SITE)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}/'
steps = sys.argv[1:]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        w, h = (1280, 800)
        if steps and steps[0] == 'mobile':
            w, h = 390, 844; steps.pop(0)
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)+' '+str(e.stack)[:600]))
        pg.on('console', lambda m: errs.append('console:' + m.text) if m.type in ('error', 'warning') else None)
        await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(BASE) else r.abort())
        await pg.goto(BASE + 'test.html' + os.environ.get('QUERY', ''))
        try: await pg.wait_for_selector('#load.hide', state='attached', timeout=120000)
        except Exception as e: errs.append('page did not finish loading: ' + str(e)[:200])
        await pg.wait_for_timeout(2500)
        n = 0; name = None
        for s in steps:
            if s.startswith('js:'):
                await pg.evaluate(s[3:])
                await pg.wait_for_timeout(2500)
            elif s.startswith('wait:'):
                await pg.wait_for_timeout(int(s[5:]))
            elif s.startswith('name:'):
                name = s[5:]
            elif s == 'shot':
                await pg.screenshot(path=str(OUT / ((name or f's{n}') + '.png'))); n += 1; name = None
        print('\n'.join(errs[:20]) or 'no errors')
        await b.close()
asyncio.run(main())
srv.shutdown()
