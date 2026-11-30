import sys, asyncio, os, pathlib
R = pathlib.Path(__file__).resolve().parent.parent  # source bundle root
OUT = R / 'shots'; OUT.mkdir(exist_ok=True)
from playwright.async_api import async_playwright
SRC = R / 'app/index.html'
# three.js r128 inlined so the harness works offline: `npm i three@0.128.0` in source/, or set THREE_JS
THREE = open(os.environ.get('THREE_JS', R / 'node_modules/three/build/three.min.js')).read()
html = open(SRC).read().replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script>' + THREE + '</script>')
html = html.replace('<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;800&display=swap" rel="stylesheet">', '')
if os.environ.get('FAKE'): html=html.replace('<head>','<head><script>Date.now=()=>'+os.environ['FAKE']+'</script>',1)
open(OUT / 'test.html', 'w').write(html)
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
        await pg.goto((OUT / 'test.html').as_uri())
        await pg.wait_for_timeout(4000)
        n = 0
        for s in steps:
            if s.startswith('js:'):
                await pg.evaluate(s[3:])
                await pg.wait_for_timeout(2500)
            elif s == 'shot':
                await pg.screenshot(path=str(OUT / f's{n}.png')); n += 1
        print('\n'.join(errs[:20]) or 'no errors')
        await b.close()
asyncio.run(main())
