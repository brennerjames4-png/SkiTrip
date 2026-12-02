"""Verifier (card G): Tignes–Val d'Isère in the app at iPhone size (390 x 844, touch, 2x), headless Chromium + SwiftShader.
Part 1 (assembled page source/app/index.html, served like source/pipeline/shot.py does; every other host blocked):
  the three views, the live read of 2 Dec 2026 11:48 Paris (checks/live_dynamic_20261202T1148.json) applied through the app's
  own adapter (window.__live), fades and directions around closed lifts and runs, routes (stop + stay, easiest, funiculars to
  the glacier, Tignes <-> Val d'Isère over the link), a ride, hut / run / lift cards, the streets of the 8 villages, the GPS
  "inside the area" box (fake geolocation), the area picker; console errors collected throughout.
Part 2 (the published website: repo-root index.html + sw.js + regions/): open the area, register sw.js as the page does on
  https, reload so the worker caches the area, stop the web server, reload: the map must open again.
Clock: Date.now runs from Wed 2 Dec 2026 11:50 Paris (the time of the live read). Math.random seeded.
Run (worktree root): <python with playwright> source/regions/tignes-val-disere/checks/verify_app.py
Writes: source/shots/tignes-val-disere/verify/*.jpg and checks/verify_app.json."""
import asyncio, json, os, pathlib, threading, functools, http.server, sys, time
HERE = pathlib.Path(__file__).resolve().parent
AREA = HERE.parent
WT = AREA.parents[2]
OUT = WT / 'source/shots/tignes-val-disere/verify'; OUT.mkdir(parents=True, exist_ok=True)
THREE_P = os.environ.get('THREE_JS') or str(WT.parent.parent / 'mobile/node_modules/three/build/three.min.js')
THREE = open(THREE_P).read()
LIVE_TXT = (HERE / 'live_dynamic_20261202T1148.json').read_text()
FAKE = 1796208600000  # 2026-12-02 10:50 UTC = 11:50 Paris
PRE = ("<script>(()=>{let s=1;Math.random=()=>(s=(s*16807)%%2147483647)/2147483647;const R=Date.now(),F=%d;"
       "const n=Date.now.bind(Date);Date.now=()=>F+(n()-R);const D=Date;window.Date=class extends D{constructor(...a){a.length?super(...a):super(Date.now())}"
       "static now(){return F+(n()-R)}};})()</script>") % FAKE
CDN3 = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;800&display=swap" rel="stylesheet">'


SRV = []
def serve(root, routes=None):
    class H(http.server.SimpleHTTPRequestHandler):
        def translate_path(self, path):
            p = path.split('?', 1)[0].split('#', 1)[0]
            for pre, d in (routes or {}).items():
                if p.startswith(pre): return str(pathlib.Path(d) / p[len(pre):])
            return super().translate_path(path)
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    SRV.append(srv)
    return f'http://127.0.0.1:{srv.server_address[1]}/'


SITE = OUT / '_site'; SITE.mkdir(exist_ok=True)
html = open(WT / 'source/app/index.html').read().replace(f'<script src="{CDN3}"></script>', '<script>' + THREE + '</script>').replace(FONTS, '')
(SITE / 'test.html').write_text(html.replace('<head>', '<head>' + PRE, 1))
BASE = serve(SITE, {'/regions/': WT / 'source/regions'})
WEB = serve(WT)
res = {'errors': [], 'checks': {}}
C = "const c=window.skimap,P=c.PL,f=n=>P.findIndex(p=>p.n===n),h=re=>P.findIndex(p=>p.hut!=null&&re.test(p.n));"


async def main():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
                                  permissions=['geolocation'], geolocation={'latitude': 45.4567, 'longitude': 6.9010}, timezone_id='Europe/Paris')
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: res['errors'].append('pageerror: ' + str(e)[:300]))
        pg.on('console', lambda m: res['errors'].append(f'console.{m.type}: ' + m.text[:300]) if m.type in ('error', 'warning') else None)
        await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(BASE) else r.abort())
        await pg.goto(BASE + 'test.html?region=tignes-val-disere&dev=1')
        await pg.wait_for_selector('#load.hide', state='attached', timeout=180000)
        await pg.wait_for_timeout(3000)
        ev = pg.evaluate
        async def shot(name, wait=2500):
            await pg.wait_for_timeout(wait); await pg.screenshot(path=str(OUT / f'{name}.jpg'), type='jpeg', quality=72); return str((OUT / f'{name}.jpg').relative_to(WT))
        async def look(expr, r, extra=''):
            await ev("()=>{" + C + f"const q={expr};c.closeCard&&c.closeCard();c.st.orb.tx=q.x;c.st.orb.tz=q.z;c.st.orb.r={r};{extra}c.invalidate(500)}}")
        def chk(k, v): res['checks'][k] = v; print(k, '=>', json.dumps(v, ensure_ascii=False)[:600])
        chk('loaded', await ev("()=>({slug:window.skimap.region.slug,hidden:!!window.skimap.region.hidden,lifts:window.__RG.data.lifts.length,runs:window.skimap.runs.length,places:window.skimap.PL.length,now:new Date().toString()})"))
        # ---- views
        chk('shot_overview', await shot('01-overview'))
        await ev("()=>{" + C + "c.setMode('walk')}"); chk('shot_walk', await shot('02-walk', 4000))
        chk('walk_mode', await ev("()=>document.body.className+' | '+(document.querySelector('#mWalk.on,#bWalk.on,[data-mode=walk].on')?'walk on':'')"))
        await ev("()=>{" + C + "c.setMode('follow')}"); chk('shot_follow', await shot('03-follow', 4000))
        await ev("()=>{" + C + "c.setMode('over')}")
        # ---- live read through the app's own adapter
        before = await ev("()=>{" + C + "document.getElementById('rTime').value='now';return {day:document.getElementById('rDay').value,dayText:document.getElementById('rDay').selectedOptions[0].text}}")
        chk('route_day', before)
        counts = await ev("t=>{const L=window.__live;const rows=L.parse(t);const c=L.apply(rows,Date.now());return {rows:rows.length,lifts:c.lifts,slopes:c.slopes,unmatched:c.unmatched.length}}", LIVE_TXT)
        chk('live_counts', counts)
        chk('live_closed', await ev("""()=>{const L=window.__live.LIVE,D=window.__RG.data,c=window.skimap;const cl=[],op=[];
          L.lifts.forEach((v,i)=>{(v.open?op:cl).push(D.lifts[i].n)});const rc=new Set(),ro=new Set();L.runs.forEach((v,i)=>{const n=c.runs[i].r.n;if(n)(v.open?ro:rc).add(n+' ('+c.runs[i].r.a+')')});
          return {liftsClosed:cl,liftsOpenCount:op.length,link:['Tovière','Tommeuses','Tufs','Bollin','Fresse','Marmottes','L\\'Olympique','Funiculaire Perce-Neige','Téléphérique de la Grande Motte'].map(n=>n+': '+(op.includes(n)?'open':cl.includes(n)?'closed':'no status')),runsClosed:[...rc].sort(),runsOpenCount:ro.size}}"""))
        # the fade: a closed lift (Grande Motte cable car) and closed runs (Glacier, Rimaye) on the glacier; open Perce-Neige beside
        await look("P.find(p=>p.n==='Top of Téléphérique de la Grande Motte')", 2600)
        chk('shot_live_fade_glacier', await shot('10-live-fade-grande-motte', 3500))
        await look("P[f('Le Fornet')]", 4500)
        chk('shot_live_fade_fornet', await shot('11-live-fade-fornet-pissaillas', 3500))
        chk('fade_materials', await ev("""()=>{const out={};if(typeof window.__scene==='undefined')return 'no scene';const seen=[];window.__scene.traverse(o=>{if(o.material&&o.userData&&(o.userData.lift!=null||o.userData.run!=null))seen.push([o.userData.lift!=null?'lift':'run',o.userData.lift??o.userData.run,o.material.opacity])});return {tagged:seen.length,sample:seen.slice(0,5)}}"""))
        # Lifts list header (Open now counts) and a closed lift card
        await ev("()=>{if(typeof openList==='function')openList('lifts')}")
        chk('lifts_list_header', await ev("()=>{const e=document.querySelector('.lvsum,.lvnote');return e?e.innerText.replace(/\\s+/g,' '):'(no list header found)'}"))
        chk('shot_lifts_list', await shot('12-lifts-list-live', 1500))
        chk('card_closed_lift', await ev("()=>{" + C + "const i=window.__RG.data.lifts.findIndex(l=>l.n==='Téléphérique de la Grande Motte');c.showCard('lift',i);const e=document.getElementById('card');return e.innerText.replace(/\\s+/g,' ').slice(0,300)}"))
        chk('shot_card_closed_lift', await shot('13-card-lift-closed', 1500))
        chk('card_run_sache', await ev("()=>{" + C + "const i=c.runs.findIndex(o=>o.r.n==='Sache');c.showCard('run',i);return document.getElementById('card').innerText.replace(/\\s+/g,' ').slice(0,400)}"))
        chk('shot_card_run', await shot('14-card-run-sache', 1500))
        chk('card_run_closed', await ev("()=>{" + C + "const i=c.runs.findIndex(o=>o.r.n==='Pyramides');c.showCard('run',i);return document.getElementById('card').innerText.replace(/\\s+/g,' ').slice(0,300)}"))
        chk('card_run_doublem', await ev("()=>{" + C + "const i=c.runs.findIndex(o=>o.r.n==='Double M');c.showCard('run',i);return document.getElementById('card').innerText.replace(/\\s+/g,' ').slice(0,300)}"))
        # ---- routes (today, leave now = 11:50, live applied)
        async def route(a, b, stops=(), mode='fast', name=None):
            js = ("()=>{" + C + "document.querySelector('#rMode [data-m=%s]').click();document.getElementById('rTime').value='now';" % mode +
                  "c.setA(%s);" % a + "".join("c.addStop(%s,%d);" % (s, st) for s, st in stops) + "c.setB(%s);c.findRoute();" % b +
                  "const o=document.getElementById('rOut');return o.innerText.replace(/\\n+/g,' | ')}")
            await ev("()=>{const b=document.getElementById('rClear');if(b)b.click();}")
            await ev("()=>{let n=0;while(document.querySelector('#rStops [data-sx]')&&n++<20)document.querySelector('#rStops [data-sx]').click()}")
            t = await ev(js)
            return t
        await ev("()=>{const s=window.skimap;}")
        r1 = await route("f('Val Claret')", "h(/^Le Panoramic/)"); chk('route_valclaret_glacier', r1)
        chk('shot_route_glacier', await shot('20-route-val-claret-glacier', 3000))
        r2 = await route("f('Tignes Le Lac')", "f(\"Val d'Isère\")"); chk('route_tignes_to_vdi', r2)
        chk('shot_route_link', await shot('21-route-tignes-to-val-disere', 3000))
        r3 = await route("f(\"Val d'Isère\")", "f('Tignes Le Lac')"); chk('route_vdi_to_tignes', r3)
        r4 = await route("f('Tignes Le Lac')", "f('Le Fornet')", stops=[("h(/^La Folie Douce/)", 45)]); chk('route_stop_stay', r4)
        chk('shot_route_stop', await shot('22-route-stop-folie-douce', 3000))
        r5 = await route("f('Tignes Le Lac')", "f('Le Fornet')", stops=[("h(/^La Folie Douce/)", 45)], mode='easy'); chk('route_easiest', r5)
        chk('shot_route_easy', await shot('23-route-easiest', 3000))
        r6 = await route("f('Val Claret')", "P.findIndex(p=>p.n==='Top of Téléphérique de la Grande Motte')"); chk('route_to_closed_cablecar_top', r6)
        chk('route_glacier_down_live', await route("P.findIndex(p=>p.n==='Top of Funiculaire Perce-Neige')", "f('Val Claret')"))
        chk('route_cablecar_top_down_live', await route("P.findIndex(p=>p.n==='Top of Téléphérique de la Grande Motte')", "f('Val Claret')"))
        chk('route_solaise_fornet_live', await route("P.findIndex(p=>p.n==='Top of Solaise')", "f('Le Fornet')"))
        # the same Val Claret -> Le Panoramic and Tignes -> VdI without live (season calendar), to see what live changed
        await ev("()=>{const L=window.__live.LIVE;window.__keep={lifts:L.lifts,runs:L.runs};L.lifts=new Map();L.runs=new Map()}")
        chk('route_valclaret_glacier_nolive', await route("f('Val Claret')", "h(/^Le Panoramic/)"))
        chk('route_tignes_to_vdi_nolive', await route("f('Tignes Le Lac')", "f(\"Val d'Isère\")"))
        chk('route_glacier_down_nolive', await route("P.findIndex(p=>p.n==='Top of Funiculaire Perce-Neige')", "f('Val Claret')"))
        chk('route_cablecar_top_down_nolive', await route("P.findIndex(p=>p.n==='Top of Téléphérique de la Grande Motte')", "f('Val Claret')"))
        chk('route_solaise_fornet_nolive', await route("P.findIndex(p=>p.n==='Top of Solaise')", "f('Le Fornet')"))
        await ev("()=>{const L=window.__live.LIVE;L.lifts=window.__keep.lifts;L.runs=window.__keep.runs}")
        # funiculars only (no live): Perce-Neige reaches the glacier top; Funival from La Daille
        chk('route_ladaille_bellevarde', await route("f('La Daille')", "h(/^Maison Louly/)"))
        # ---- ride, hut card, spot
        await ev("()=>{const b=document.getElementById('rClear');if(b)b.click();}")
        await ev("()=>{" + C + "const i=window.__RG.data.lifts.findIndex(l=>l.n==='Tovière');c.startRide('l'+i,'follow')}")
        chk('shot_ride', await shot('30-ride-toviere', 9000))
        await ev("()=>{" + C + "c.setMode('over')}")
        chk('card_hut', await ev("()=>{" + C + "const p=P[h(/^La Folie Douce/)];c.showCard('hut',p.hut);c.st.orb.tx=p.x;c.st.orb.tz=p.z;c.st.orb.r=2200;c.invalidate(500);const e=document.getElementById('card');return {text:e.innerText.replace(/\\s+/g,' ').slice(0,500),buttons:[...e.querySelectorAll('button,a')].map(x=>x.innerText.trim()).filter(Boolean)}}"))
        chk('shot_hut', await shot('31-hut-folie-douce', 3000))
        chk('card_spot', await ev("()=>{" + C + "const i=c.SPOTS.findIndex(s=>/Cocorico/.test(s.n));if(i<0)return 'none';c.showCard('spot',i);const e=document.getElementById('card');return e.innerText.replace(/\\s+/g,' ').slice(0,300)}"))
        # ---- towns: streets per village
        towns = [('val-claret', 'Val Claret'), ('le-lac', 'Tignes Le Lac'), ('lavachet', 'Le Lavachet'), ('tignes-1800', 'Tignes 1800'),
                 ('brevieres', 'Les Brévières'), ('la-daille', 'La Daille'), ('vdi-centre', "Val d'Isère"), ('le-fornet', 'Le Fornet')]
        await ev("()=>{const e=document.getElementById('card');if(e)e.classList.add('hide')}")
        chk('town_streets', await ev("""()=>{const c=window.skimap,P=c.PL;const T=[%s];return T.map(n=>{const p=P.find(q=>q.n===n);if(!p)return n+': no place';
            const near=c.townStreets.filter(s=>s.P&&s.P.some(q=>Math.hypot(q[0]-p.x,q[1]-p.z)<700));const named=[...new Set(near.map(s=>s.n).filter(Boolean))];return n+': '+near.length+' street pieces, named: '+named.slice(0,4).join(', ')})}""" % ','.join(json.dumps(n) for _, n in towns)))
        for k, n in towns:
            await look(f"P[f({json.dumps(n)})]", 1100)
            chk('shot_town_' + k, await shot('4' + str(towns.index((k, n))) + '-town-' + k, 3500))
        # ---- GPS inside / outside the area box
        gps = []
        for lab, la, lo in [('Val Claret', 45.4567, 6.9010), ('Le Fornet', 45.4500, 7.0060), ('Les Brévières', 45.5085, 6.9210), ('Pissaillas glacier', 45.4180, 7.0350),
                            ('Bonneval-sur-Arc (outside)', 45.3720, 7.0490), ('Bourg-Saint-Maurice (outside)', 45.6185, 6.7695), ('Sainte-Foy (outside)', 45.5900, 6.8850)]:
            await ctx.set_geolocation({'latitude': la, 'longitude': lo})
            await ev("()=>{document.querySelectorAll('.toast,#toast').forEach(e=>e.textContent='')}")
            await pg.click('#fLocate'); await pg.wait_for_timeout(2500)
            st = await ev("()=>({on:document.getElementById('fLocate').classList.contains('on'),toast:(document.querySelector('#toast,.toast')||{}).textContent||''})")
            gps.append(f"{lab}: {'inside' if st['on'] else 'outside'}{' | toast: ' + st['toast'] if st['toast'] else ''}")
            if st['on']: await pg.click('#fLocate'); await pg.wait_for_timeout(400)
        chk('gps_box', gps)
        chk('shot_gps', await shot('50-gps-outside-toast', 300))
        # ---- area picker (dev=1 shows the hidden area)
        await ev("()=>window.skimap.openPlan('areas')"); await pg.wait_for_timeout(1500)
        chk('area_picker', await ev("()=>[...document.querySelectorAll('[data-area]')].map(b=>b.dataset.area+(b.classList.contains('on')?' (open)':''))"))
        chk('shot_area_picker', await shot('51-area-picker', 1000))
        chk('builtin_regions', await ev("()=>window.SKI_REGIONS.map(r=>r.slug+(r.hidden?' (hidden)':''))"))
        # ---- part 2: the published website, offline reload through sw.js
        ctx2 = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers='allow')
        q = await ctx2.new_page(); e2 = []
        q.on('pageerror', lambda e: e2.append('pageerror: ' + str(e)[:300]))
        async def rt(r):
            u = r.request.url
            if u.startswith(WEB): return await r.continue_()
            if u == CDN3: return await r.fulfill(status=200, body=THREE, headers={'content-type': 'application/javascript', 'access-control-allow-origin': '*'})
            return await r.abort()
        await ctx2.route('**/*', rt)
        await q.goto(WEB + 'index.html?region=tignes-val-disere&dev=1')
        await q.wait_for_selector('#load.hide', state='attached', timeout=180000)
        await q.wait_for_timeout(6000)
        await q.screenshot(path=str(OUT / '00-overview-whole-area-website.jpg'), type='jpeg', quality=72)   # first open, no GPS: the area camera
        # index.html registers sw.js only on https (the live site); localhost is a secure context too, so register it the same way
        sw0 = await q.evaluate("async()=>{let r=await navigator.serviceWorker.getRegistration();if(!r)r=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;return !!r}")
        if not sw0: e2.append('sw.js did not register')
        await q.reload(); await q.wait_for_selector('#load.hide', state='attached', timeout=180000); await q.wait_for_timeout(6000)
        sw = await q.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();const ks=await caches.keys();let n=0,t=0;for(const k of ks){const c=await caches.open(k);const ks2=await c.keys();t+=ks2.length;n+=ks2.filter(x=>x.url.includes('regions/tignes-val-disere/')).length}return {sw:!!(r&&r.active),controlled:!!navigator.serviceWorker.controller,caches:ks,entries:t,tignesFiles:n,slug:window.skimap&&window.skimap.region.slug}}")
        SRV[1].shutdown(); SRV[1].server_close()   # the website goes away: offline
        ok = True
        try:
            await q.reload(); await q.wait_for_selector('#load.hide', state='attached', timeout=120000)
        except Exception as ex: ok = False; e2.append('offline reload did not finish: ' + str(ex)[:200])
        await q.wait_for_timeout(2500)
        sw['offlineReload'] = ok and await q.evaluate("()=>window.skimap&&window.skimap.region.slug")
        await q.screenshot(path=str(OUT / '52-offline-reload.jpg'), type='jpeg', quality=72)
        sw['errors'] = e2
        chk('offline_reload', sw)
        await b.close()
    res['errors'] = [e for e in res['errors']]
    print('console / page errors:', len(res['errors']))
    for e in res['errors']: print('  ', e)
    json.dump(res, open(HERE / 'verify_app.json', 'w'), ensure_ascii=False, indent=1)

asyncio.run(main())
