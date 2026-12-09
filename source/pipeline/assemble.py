"""Assemble app/index.html (the app shell) from app/template.html, the app modules and the region index.
Run from anywhere:  python3 source/pipeline/assemble.py
Placeholders: /*__FX__*/ (app/mapfx.js), /*__PLAN__*/ (app/plan.js), /*__NAV__*/ (app/nav.js), /*__STRAVA__*/ (app/skiday.js + app/strava.js),
/*__STATUS__*/ (app/live_parsers.js + app/status.js, live status parsers and adapters), /*__SLOPE__*/ (app/slope.js, slope overlay), /*__UI__*/ + /*__UICSS__*/ (app/ui.js with app/favs.js at /*__FAVS__*/, app/days.js at
/*__DAYS__*/ and app/trip.js at /*__TRIP__*/, ui.css), /*__REGIONS__*/[] (the region index: every source/regions/<slug>/region.json), /*__VERSION__*/null (app/version.json, this release), /*__AREAS__*/ (app/areas.js:
picks the area and loads its files; in the iOS app it downloads them from the website and keeps them on the phone).
Ski-area data is not inlined: the page fetches regions/<slug>/<file>?v=<version> when an area is opened (publish.py copies
source/regions/<slug>/ to the repo root regions/). Each index entry is that area's region.json plus
  v      a short hash of its app files, so browsers and the offline worker fetch a new copy only when the data changed
  files  which of the app files below it has (the optional ones fall back to empty)
  sizes  bytes per file (region.json included), so the area picker can show the download size
Every area is checked first (validate()): a broken area stops the build, so it never reaches the catalogue or the app."""
import pathlib, json, hashlib, re, base64
R = pathlib.Path(__file__).resolve().parent.parent
# the files the app fetches for an area (data.json and hm.txt are required)
APP_FILES = ['data.json', 'hm.txt', 'osm_towns.json', 'spots.json', 'roads.json', 'patches.json', 'runs_official.json', 'lifts_official.json', 'forest.txt',
             'run_facts.json', 'slope.json']
# Optional files newer than installed app builds. An installed app (app/areas.js clean()) drops a catalogue entry that names a
# file it doesn't know, so these are never listed in a catalogue entry's "files" (regions/catalogue.json and, from it, the
# database catalogue): they go under "extra" instead, which old builds ignore and new builds read. New builds also ask for
# them when downloading an area even when the catalogue doesn't list them (the trip API serves "files" only). The page's
# built-in area list (index.html) lists them in "files" like any other file.
EXTRA_FILES = ['run_facts.json', 'slope.json']
# The newest app build this code is. An area whose region.json says "minApp": N with N above an installed app's build is
# shown in that app as "update the app" instead of opening. Raise it (here and SKI_APP_BUILD in app/areas.js) when the
# app learns to draw something old builds can't. See docs/REMOTE_AREAS.md.
APP_BUILD = 4
MAX_FILE = 12 * 1024 * 1024      # one area file
MAX_AREA = 25 * 1024 * 1024      # all of an area's files together
MAX_REGION_JSON = 64 * 1024
SLUG = re.compile(r'^[a-z0-9_][a-z0-9-]{1,62}$')

def version():
    """This release (app/version.json): version "2.0" (or "2.0.1"), build (the iPhone build number, a whole number >= 1),
    date (YYYY-MM-DD) and whatsNew (short plain-text lines shown in the profile hub). A bad file stops the build."""
    v = json.loads((R / 'app/version.json').read_text())
    def bad(msg): raise SystemExit(f'app/version.json: {msg}')
    if not (isinstance(v.get('version'), str) and re.fullmatch(r'\d+\.\d+(\.\d+)?', v['version'])): bad('version must look like 2.0 or 2.0.1')
    if not (isinstance(v.get('build'), int) and v['build'] >= 1): bad('build must be a whole number >= 1')
    if not (isinstance(v.get('date'), str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}', v['date'])): bad('date must be YYYY-MM-DD')
    w = v.get('whatsNew', [])
    if not (isinstance(w, list) and all(isinstance(x, str) and x and not re.search(r'[<>]', x) for x in w)): bad('whatsNew must be a list of plain-text lines (no < or >)')
    return {'version': v['version'], 'build': v['build'], 'date': v['date'], 'whatsNew': w}

def live_adapters():
    m = re.search(r'LIVE_ADAPTERS=\{([^}]*)\}', (R / 'app/status.js').read_text())
    return {a.strip() for a in m.group(1).split(',')} if m else set()

# region.json checks for multi-country areas (five-more-areas Phase 0). ISO 4217 active codes (2026) for `currency`.
ISO4217 = set("""AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP
 CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD
 IRR ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN
 MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP
 STN SVC SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD XOF XPF YER ZAR ZMW ZWG""".split())

def avalanche_sources():
    """{source key: compiled region-id pattern} from app/avalanche.js SOURCES (each source's `ids:/.../`)."""
    t = (R / 'app/avalanche.js').read_text()
    return {m.group(1): re.compile(m.group(2).replace('\\/', '/')) for m in re.finditer(r"\n\s*'?([a-z0-9-]+)'?:\{name:'[^'\n]*',[^\n]*?\bids:/((?:\\/|[^/\n])+)/", t)}

def piste_schemes():
    """The scheme names of regionkit/pistes.py SCHEMES (read as text: assemble.py needs no numpy)."""
    m = re.search(r'^SCHEMES = \{([^}]*)\}', (pathlib.Path(__file__).parent / 'regionkit/pistes.py').read_text(), re.M)
    return set(re.findall(r"'([a-z]+)':", m.group(1))) if m else set()

def validate_multi(reg, bad):
    """countries / country codes, piste colour schemes, avalanche sources and region-id ownership, currency."""
    cc = re.compile(r'^[A-Z]{2}$')
    if 'country' in reg and not (isinstance(reg['country'], str) and cc.match(reg['country'])): bad('country must be a two-letter ISO code (AT)')
    if 'countries' in reg:
        c = reg['countries']
        if not (isinstance(c, list) and c and all(isinstance(x, str) and cc.match(x) for x in c) and len(set(c)) == len(c)): bad('countries must be a list of distinct two-letter ISO codes (["AT","CH"])')
        if 'country' in reg and reg['country'] not in c: bad(f'country {reg["country"]} (the main one) must be in countries {c}')
    sch = piste_schemes()
    if 'difficulty' in reg and reg['difficulty'] not in sch: bad(f'difficulty {reg["difficulty"]!r} is not a known piste scheme ({", ".join(sorted(sch))})')
    for s in reg.get('subAreas', []) or []:
        if isinstance(s, dict) and 'difficulty' in s and s['difficulty'] not in sch: bad(f'subAreas {s.get("name")!r} difficulty {s["difficulty"]!r} is not a known piste scheme')
    av = reg.get('avalanche')
    if av is not None:
        S = avalanche_sources(); src = av.get('source') if isinstance(av, dict) else None
        src = src if isinstance(src, list) else [src] if src else []
        if not src: bad('avalanche.source is missing')
        for k in src:
            if k not in S: bad(f'avalanche.source {k!r} is not a source in app/avalanche.js ({", ".join(sorted(S))})')
        ids = av.get('regionIds')
        if not (isinstance(ids, list) and ids and all(isinstance(i, str) for i in ids)): bad('avalanche.regionIds must be a non-empty list of region IDs')
        for i in ids:
            own = [k for k in src if k in S and S[k].search(i)]
            if len(own) != 1: bad(f'avalanche region {i} must be owned by exactly one listed source (owned by {own or "none"} of {src})')
    if 'currency' in reg and reg['currency'] not in ISO4217: bad(f'currency {reg["currency"]!r} is not an ISO 4217 code (EUR, CHF, GEL)')
    tp = reg.get('tripPrice')
    if tp is not None and not (isinstance(tp, dict) and isinstance(tp.get('price'), (int, float)) and tp['price'] > 0 and isinstance(tp.get('pm', 0), (int, float)) and tp.get('pm', 0) >= 0): bad('tripPrice needs a price > 0 and pm >= 0')

def validate(d, reg, files):
    """Reject a broken area before it is published: required fields and files present, every file parses, the heightmap
    and forest grids match data.json's grid, sizes sane, and region.json is plain data (no markup, nothing executable).
    Returns a list of warnings (things that still work, e.g. a live source this build has no adapter for)."""
    n, warn = d.name, []
    def bad(msg): raise SystemExit(f'area {n}: {msg}')
    if not SLUG.match(n): bad('folder name must be a lower-case slug (a-z, 0-9, -)')
    if (d / 'region.json').stat().st_size > MAX_REGION_JSON: bad('region.json is over 64 KB')
    for k in ('name', 'tz', 'origin', 'bbox', 'hBase'):
        if k not in reg: bad(f'region.json has no "{k}"')
    o, b = reg['origin'], reg['bbox']
    if not all(isinstance(o.get(k), (int, float)) for k in ('lat', 'lon')): bad('origin needs numeric lat and lon')
    if not all(isinstance(b.get(k), (int, float)) for k in 'swne') or not (b['s'] < b['n'] and b['w'] < b['e']): bad('bbox needs s < n and w < e')
    if not isinstance(reg['hBase'], (int, float)): bad('hBase must be a number')
    if 'minApp' in reg and not (isinstance(reg['minApp'], int) and reg['minApp'] >= 1): bad('minApp must be a whole number >= 1')
    if 'sort' in reg and not isinstance(reg['sort'], (int, float)): bad('sort must be a number')
    # data only: the app shows these strings as text, but nothing in region.json may look like markup or a script URL
    def walk(v, path):
        if isinstance(v, str):
            if re.search(r'[<>]|javascript:|data:text/html', v, re.I): bad(f'region.json {path} looks like markup or a script: {v[:60]!r}')
        elif isinstance(v, dict):
            for k, x in v.items(): walk(x, f'{path}.{k}')
        elif isinstance(v, list):
            for i, x in enumerate(v): walk(x, f'{path}[{i}]')
    walk(reg, 'region')
    validate_multi(reg, bad)
    total = 0
    for f in ['region.json'] + files:
        sz = (d / f).stat().st_size; total += sz
        if sz == 0: bad(f'{f} is empty')
        if sz > MAX_FILE: bad(f'{f} is {sz // 1024} KB, over the {MAX_FILE // 1048576} MB limit for one file')
        if f.endswith('.json'):
            try: json.loads((d / f).read_text())
            except ValueError as e: bad(f'{f} does not parse: {e}')
    if total > MAX_AREA: bad(f'the area files add up to {total // 1048576} MB, over {MAX_AREA // 1048576} MB')
    data = json.loads((d / 'data.json').read_text())
    for k in ('grid', 'runs', 'lifts'):
        if k not in data: bad(f'data.json has no "{k}"')
    g = data['grid']
    if not (isinstance(g.get('nx'), int) and isinstance(g.get('ny'), int) and g['nx'] > 1 and g['ny'] > 1): bad('data.json grid needs nx and ny')
    def b64(f):
        try: return base64.b64decode((d / f).read_text().strip(), validate=True)
        except Exception as e: bad(f'{f} is not base64: {e}')
    if len(b64('hm.txt')) != g['nx'] * g['ny'] * 2: bad(f'hm.txt does not match the {g["nx"]}x{g["ny"]} grid')
    if 'forest.txt' in files and len(b64('forest.txt')) != g['nx'] * g['ny']: bad(f'forest.txt does not match the {g["nx"]}x{g["ny"]} grid')
    if not data['runs'] and not data['lifts']: bad('data.json has no runs and no lifts')
    if 'run_facts.json' in files:
        rf = json.loads((d / 'run_facts.json').read_text())
        if not isinstance(rf.get('facts'), list): bad('run_facts.json has no "facts" list')
        if len(rf['facts']) != len(data['runs']) or any((f or {}).get('n', '') != (r.get('n') or '') for f, r in zip(rf['facts'], data['runs'])):
            warn.append(f'area {n}: run_facts.json does not match data.json (made for another version of the runs); the app ignores it '
                        f'and shows its own estimate until it is rebuilt (python3 source/pipeline/run_facts.py {n})')
    if 'slope.json' in files:   # Advanced Plus slope overlay (pipeline/slope_grid.py); the app ignores a copy it can't decode
        sg = json.loads((d / 'slope.json').read_text())
        if sg.get('format') != 1 or sg.get('slug') != n or not (isinstance(sg.get('nx'), int) and isinstance(sg.get('nz'), int) and sg.get('cell', 0) > 0) \
                or not isinstance(sg.get('cells'), str):
            bad('slope.json has no valid header (format 1, slug, nx, nz, cell, cells)')
    ad = (reg.get('live') or {}).get('adapter')
    if ad and ad not in live_adapters():
        warn.append(f'area {n}: live source "{ad}" has no adapter in status.js; the map opens without live status until an app update adds it')
    if reg.get('minApp', 1) > APP_BUILD: warn.append(f'area {n}: needs app build {reg["minApp"]}, this code is build {APP_BUILD}')
    return warn

def trip_mix(reg, data):
    """Each booking town's level mix (region.json bookingTowns), worked out like app/trip.js tripMix: share of named run
    length per colour (G green, B blue, R red, K black, U ski route, O other = ski paths and snowpark), km of named runs
    and the number of lifts in the town's sub-areas. The trip finder ranks towns in every area by it ("All areas"),
    without downloading each area's data.json. {town key: {G, B, R, K, U, O, km, lifts}}"""
    out = {}
    for t in reg.get('bookingTowns') or []:
        if not isinstance(t, dict) or not isinstance(t.get('key'), str): continue
        areas = set(t.get('subAreas') or [])
        m = dict.fromkeys('GBRKUO', 0.0)
        for r in data.get('runs', []):
            if not r.get('n') or r.get('a') not in areas: continue
            m[r.get('k') if r.get('k') in m else 'O'] += r.get('L') or 0
        tot = sum(m.values()) or 1
        e = {k: int(m[k] / tot * 100 + 0.5) for k in 'GBRKUO'}   # JS Math.round, not Python's banker's rounding
        e['km'] = round(tot / 1000, 1)
        e['lifts'] = sum(1 for l in data.get('lifts', []) if l.get('a') in areas)
        out[t['key']] = e
    return out

def regions(warnings=None):
    out = []
    for d in sorted((R / 'regions').iterdir()):
        if not (d / 'region.json').is_file(): continue
        reg = json.loads((d / 'region.json').read_text())
        assert reg.get('slug') == d.name, f'{d}: region.json slug must be the folder name'
        files = [f for f in APP_FILES if (d / f).is_file()]
        assert 'data.json' in files and 'hm.txt' in files, f'{d.name}: needs data.json and hm.txt'
        w = validate(d, reg, files)
        if warnings is not None: warnings.extend(w)
        h = hashlib.sha256()
        for f in ['region.json'] + files: h.update(f.encode() + b'\0' + (d / f).read_bytes())
        reg['v'] = h.hexdigest()[:12]; reg['files'] = files
        reg['sizes'] = {f: (d / f).stat().st_size for f in ['region.json'] + files}
        tm = trip_mix(reg, json.loads((d / 'data.json').read_text()))
        if tm: reg['tripMix'] = tm   # derived, not in region.json: the trip finder's "All areas" search reads it
        out.append(reg)
    # the default area (opened when nothing else is asked for) first: region.json "default": true, else the first visible one
    out.sort(key=lambda r: (not r.get('default'), bool(r.get('hidden')), r.get('sort', 0)))
    return out

def catalogue(idx):
    """The area list the app reads from the server (regions/catalogue.json on the website, and the regions table through
    db/gen_regions.mjs): per area its content version, files with byte sizes, region.json, hidden, minApp and sort order."""
    out = []
    for i, r in enumerate(idx):
        reg = {k: v for k, v in r.items() if k not in ('v', 'files', 'sizes')}
        e = {'slug': r['slug'], 'v': r['v'], 'files': [{'name': f, 'bytes': r['sizes'][f]} for f in ['region.json'] + r['files'] if f not in EXTRA_FILES],
             'bytes': sum(r['sizes'].values()), 'hidden': bool(r.get('hidden')), 'minApp': int(r.get('minApp', 1)),
             'sort': r.get('sort', (i + 1) * 10), 'region': reg}
        ex = [{'name': f, 'bytes': r['sizes'][f]} for f in r['files'] if f in EXTRA_FILES]
        if ex: e['extra'] = ex
        out.append(e)
    return {'format': 1, 'regions': out}

if __name__ == '__main__':
    s = (R / 'app/template.html').read_text()
    s = s.replace('/*__FX__*/', (R / 'app/mapfx.js').read_text())  # run lengths, arrows, route focus
    s = s.replace('/*__PLAN__*/', (R / 'app/plan.js').read_text())  # trip-plan module, shares the map's scope
    s = s.replace('/*__NAV__*/', (R / 'app/nav.js').read_text())  # turn-by-turn guidance: voice cues + Apple Watch
    s = s.replace('/*__SLOPE__*/', (R / 'app/slope.js').read_text())  # Advanced Plus slope overlay (regions/<slug>/slope.json)
    s = s.replace('/*__STRAVA__*/', (R / 'app/skiday.js').read_text() + '\n' + (R / 'app/strava.js').read_text())  # ski-day recording + Strava upload
    s = s.replace('/*__STATUS__*/', (R / 'app/live_parsers.js').read_text() + '\n' + (R / 'app/status.js').read_text())  # live lift and slope status: parsers + an adapter per area
    s = s.replace('/*__UI__*/', (R / 'app/ui.js').read_text().replace('/*__FAVS__*/', (R / 'app/favs.js').read_text()).replace('/*__DAYS__*/', (R / 'app/days.js').read_text()).replace('/*__TRIP__*/', (R / 'app/trip.js').read_text()).replace('/*__COND__*/', '\n'.join((R / f'app/{f}.js').read_text() for f in ('snowrules', 'avalanche', 'condview', 'cond'))).replace('/*__DAYPLAN__*/', (R / 'app/dayplan.js').read_text() + '\n' + (R / 'app/dayplan_page.js').read_text() + '\n' + (R / 'app/dayplan_ui.js').read_text()).replace('/*__WX__*/', (R / 'app/wxpoint.js').read_text() + '\n' + (R / 'app/wx.js').read_text())).replace('/*__UICSS__*/', (R / 'app/ui.css').read_text())  # map-app shell (+ the Advanced Plus off-piste brief: snow rules, bulletins, markup, panel; + the Day Planner core, its page ctx and its screens)
    s = s.replace('/*__AREAS__*/', (R / 'app/areas.js').read_text())  # area picking, loading, downloads kept on the phone (app)
    warnings = []
    idx = regions(warnings)
    for w in warnings: print('warning:', w)
    s = s.replace('/*__REGIONS__*/[]', json.dumps(idx, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    s = s.replace('/*__VERSION__*/null', json.dumps(version(), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    (R / 'app/index.html').write_text(s)
    print('wrote app/index.html', len(s) // 1024, 'KB ·', ', '.join(f"{r['slug']}{' (hidden)' if r.get('hidden') else ''}" for r in idx))
