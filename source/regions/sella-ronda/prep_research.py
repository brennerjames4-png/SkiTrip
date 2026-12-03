"""Area Builder edits to Sella Ronda's research files, so build_region.py can read them. Re-runnable (each edit checks
whether it is already done) and every edit is recorded in the file's builder_edits list, with the old value kept beside
the new one on the record.

    python3 source/regions/sella-ronda/prep_research.py

Edits (3 Dec 2026):
  lifts_official.json  osm_id for every lift drawn from OSM: matched by geometry (the official valley / mountain station
                       points of the Open Data Hub DSS record or the province lift register, against both ends of every
                       OSM aerialway in the box; the best pair within 80 m summed), osm_id_source says so. The AM/FA
                       lifts already had osm_id (E2b). AB-L10 Codes (new J-bar, 2025) is not in OSM.
                       sub_area renames where two valleys use the same sector name (region.json subAreas needs one
                       name per sector to give each its valley's season): Alta Badia 'Campolongo' -> 'Campolongo Badia',
                       Val di Fassa 'Passo Pordoi' -> 'Pordoi Fassa'.
  runs_official.json   the same renames (+ Alta Badia 'Passo Gardena' -> 'Passo Gardena Badia'); the 6 parks with no
                       sub_area get their valley's name. Lead decision 3: the 30 Val Gardena / Alta Badia rows whose
                       DSS length is a placeholder copy or unconfirmed (length_m listed in confirm_fields) keep that
                       value as length_m_dss_placeholder and get length_m null, so the app shows the length measured
                       on the map (marked ≈); the 3 rows with no length are measured the same way.
  runs_official.json   (split_ways) OSM ways shared by two official rows of one name split between them by the OSM
                       tags; the validation row 'La Bellunese' gets its official number 60.
  huts.json            the same renames; Ranch da André (46.6387 N, flagged by E3a as far from any lift or run) lies
                       outside the terrain box and is left off the map (map: false).
  transport.json       lift_access rewritten in the shape build_region.py reads (one entry per lift: live_id, lift,
                       stop = stop names joined by ';', lines = line ids joined by ','); the researcher's rows kept in
                       lift_access_research. Per-stop 'first' times are estimates (first_estimated: true) so the
                       pipeline can time a ride between two stops: the line's first departure plus the straight-line
                       distance along the stops at 22 km/h. every_min from the GTFS service count 09-17.
  pack_s6              the Session 6 corrections from research/pack-s6 that concern records here and differ (see
                       NOTES.md 'Cross-check with pack-s6'): 3 hut edits and the Canazei road-train times.
"""
import json, math, glob, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
RS = HERE / 'research'
CACHE = HERE.parent.parent / '.cache' / 'osm'
DATE = '3 Dec 2026'
KX = 111320 * math.cos(math.radians(46.52)); KY = 111190


def dist(a, b): return math.hypot((a[0] - b[0]) * KY, (a[1] - b[1]) * KX)


def load(f): return json.loads((RS / f).read_text())


def save(f, d): (RS / f).write_text(json.dumps(d, ensure_ascii=False, indent=1))


def note(d, text):
    be = d.setdefault('builder_edits', [])
    if text not in be: be.append(text)


RENAME = {('Alta Badia', 'Campolongo'): 'Campolongo Badia', ('Val di Fassa', 'Passo Pordoi'): 'Pordoi Fassa',
          ('Alta Badia', 'Passo Gardena'): 'Passo Gardena Badia'}


def rename(rows):
    n = 0
    for r in rows:
        new = RENAME.get((r.get('valley'), r.get('sub_area')))
        if new:
            r['sub_area_research'] = r['sub_area']; r['sub_area'] = new; n += 1
    return n


# ---------------------------------------------------------------- lifts
def lifts():
    d = load('lifts_official.json')
    ski = json.loads(sorted(CACHE.glob('sella-ronda-ski-*.json'))[0].read_text())['data']
    fun = json.loads(sorted(CACHE.glob('sella-ronda-funicular-*.json'))[0].read_text())['data']
    nodes = {e['id']: (e['lat'], e['lon']) for e in ski['elements'] + fun['elements'] if e['type'] == 'node'}
    ways = [e for e in ski['elements'] if e['type'] == 'way' and (e.get('tags') or {}).get('aerialway') not in (None, 'station', 'pylon', 'goods', 'zip_line')]
    ways += [e for e in fun['elements'] if e['type'] == 'way']
    W = []
    for w in ways:
        c = [nodes[n] for n in w['nodes'] if n in nodes]
        if len(c) >= 2: W.append((w['id'], w['tags'].get('name'), c[0], c[-1]))
    taken = {L['osm_id'] for L in d['lifts'] if L.get('osm_id')}
    out = []
    for L in d['lifts']:
        if L.get('osm_id'): continue
        c = L.get('coords') or {}
        pairs = [(k1, k2) for k1, k2 in (('register_base', 'register_top'), ('dss_valley', 'dss_mountain')) if isinstance(c.get(k1), list) and isinstance(c.get(k2), list)]
        best = None
        for k1, k2 in pairs:
            va, vb = c[k1], c[k2]
            for wid, nm, a, b in W:
                if wid in taken: continue
                s = min(dist(va, a) + dist(vb, b), dist(va, b) + dist(vb, a))
                if best is None or s < best[0]: best = (s, wid, nm, k1.split('_')[0])
        if best and best[0] <= 80:
            L['osm_id'] = best[1]; taken.add(best[1])
            L['osm_id_source'] = (f"Builder {DATE}: OSM way {best[1]} ('{best[2]}'), matched by geometry: both ends within "
                                  f"{best[0]:.0f} m (summed) of the {'province register' if best[3] == 'register' else 'Open Data Hub DSS'} station points")
            out.append(L['key'])
        else:
            L['osm_id_note'] = f"Builder {DATE}: no OSM aerialway within 80 m of both station points (best {best[0]:.0f} m): not drawn" if best else f'Builder {DATE}: no station points to match'
    n = rename(d['lifts'])
    note(d, f'Builder {DATE}: osm_id added to {len(out)} Val Gardena / Alta Badia lifts by geometry (osm_id_source on each); '
            'the Arabba-Marmolada / Val di Fassa lifts already had it. AB-L10 Codes has no OSM line (osm_id_note).')
    note(d, f"Builder {DATE}: sub_area renamed where two valleys share a sector name (old value in sub_area_research): "
            "Alta Badia 'Campolongo' -> 'Campolongo Badia', Val di Fassa 'Passo Pordoi' -> 'Pordoi Fassa'.")
    save('lifts_official.json', d)
    print(f'lifts: osm_id added to {len(out)}, {n} sub_area renames, without osm_id: '
          + ', '.join(L['key'] + ' ' + L['name'] for L in d['lifts'] if not L.get('osm_id')))


# ---------------------------------------------------------------- runs
def runs():
    d = load('runs_official.json')
    n = rename(d['runs'])
    for v in d.get('validation_runs', []):
        new = RENAME.get((v.get('valley'), v.get('sub_area')))
        if new: v['sub_area_research'] = v['sub_area']; v['sub_area'] = new
    for v in d.get('validation_runs', []):          # top-level figures for the build report: the public run, as OSM draws it
        if v.get('length_m') is None:
            src = v.get('tourist_slope') if v['name'] == 'Saslong' else v.get('dss') if v['name'] == 'Gran Risa' else None
            if src and src.get('length_m'):
                v['length_m'] = src['length_m']; v['drop_m'] = src.get('drop_m')
                if src.get('top_m'): v['top_m'] = src['top_m']; v['bottom_m'] = src.get('bottom_m')
                v['validation_choice'] = (f"Builder {DATE}: the build report checks the public run as OSM draws it, so it uses "
                                          + ('the valley tourism figure (3,750 m / 830 m, Sochers-Ciampinoi top to Ruacia), not the World Cup course' if v['name'] == 'Saslong'
                                             else 'the DSS figure for the whole public run (Piz La Ila top to La Villa, 2,193 m / 667 m), not the World Cup giant-slalom course'))
    np_ = 0
    for r in d['runs']:
        if not r.get('sub_area') and r.get('valley'):
            r['sub_area'] = r['valley']; r['sub_area_note'] = f'Builder {DATE}: no sub_area in the DSS data; the valley name is used'; np_ += 1
    nm = 0
    for r in d['runs']:
        if r.get('length_m') and 'length_m' in (r.get('confirm_fields') or []) and r.get('valley') in ('Val Gardena', 'Alta Badia'):
            r['length_m_dss_placeholder'] = r['length_m']; r['length_m'] = None
            r['length_note'] = f'measured on the map (Lead decision 3, {DATE}): the DSS length is a placeholder copy or unconfirmed (kept in length_m_dss_placeholder)'
            nm += 1
        elif not r.get('length_m') and r.get('kind') != 'park' and 'length_note' not in r:
            r['length_note'] = f'measured on the map (Lead decision 3, {DATE}): no official length published'
    note(d, f"Builder {DATE}: sub_area renamed where two valleys share a sector name (old value in sub_area_research): Alta Badia "
            "'Campolongo' -> 'Campolongo Badia', Val di Fassa 'Passo Pordoi' -> 'Pordoi Fassa', Alta Badia 'Passo Gardena' -> 'Passo Gardena Badia'. "
            "Parks with no sub_area take their valley's name (sub_area_note).")
    note(d, f'Builder {DATE}, Lead decision 3: the 30 Val Gardena / Alta Badia rows with a placeholder or unconfirmed DSS length '
            '(length_m in confirm_fields) moved to length_m_dss_placeholder, length_m null: the app shows the length measured on the '
            'OSM line on the terrain (≈). The 3 runs with no length (Colz - la Rüa, Pradüc - Sponata, Val Setus - Plans) are measured the same way '
            'where OSM has them (length_note on each).')
    save('runs_official.json', d)
    print(f'runs: {n} sub_area renames, {np_} parks given their valley, {nm} placeholder lengths moved')


# OSM ways that two official rows of the same name share (a run and its variante, or the red and blue line of one name):
# build_region.py gives each OSM way to one official row, so each way goes to the row the OSM tags fit (difficulty
# easy = blue, intermediate = red, advanced = black; the name 'Variante'; the start point and length). Rows left with no
# way stay on the official list with no line of their own (NOTES.md, Known gaps).
SPLIT = {
    'VG-ciampinoi-5': [30001896], 'VG-ciampinoi-5-variante': [],
    'AB-45': [32126700, 568761479], 'AB-45A': [],
    'VG-dantercepies-red': [32196965], 'VG-dantercepies-blue': [32558799],
    'AB-53-la-crusc-2': [30075938, 32146115, 402501558], 'AB-53b': [],
    'VG-pitla-pela': [30120249], 'VG-pitla-pela-variante': [29920101],
    'VG-piz-sella-5-black': [688721689], 'VG-piz-sella-5-red': [30002730, 30002733, 331580158, 1149728471, 1489167619],
    'VG-sef-red': [690227910], 'VG-sef-blue': [42439059, 690193672],
    'AB-21A': [32151006], 'AB-21B-seggiovia-pralongia': [30074452], 'AB-21B-seggiovia-pralongia-p-ta-trieste-rif-marmotta': [],
    'AB-49': [30074432], 'AB-49A': [1104926011],
    'VG-val-setus-red': [32548148], 'VG-val-setus-red-4_216219': [24310613],
}


def split_ways():
    d = load('runs_official.json')
    n = 0
    for r in d['runs']:
        if r['key'] in SPLIT and 'osm_ways_research' not in r:
            r['osm_ways_research'] = r.get('osm_ways'); r['osm_ways'] = [f'way/{i}' for i in SPLIT[r['key']]]; n += 1
    for v in d.get('validation_runs', []):
        if v['name'] == 'La Bellunese' and not v.get('no'):
            v['no'] = '60'; v['no_note'] = f'Builder {DATE}: official run 60 Bellunese (runs AM-60), so the build report finds it on the map'
    note(d, f'Builder {DATE}: OSM ways shared by two official rows of one name split between them by the OSM tags (difficulty, '
            "'Variante' in the name, start point and length); old list in osm_ways_research. 10 groups: Ciampinoi 5, Col Pradat, "
            'Dantercepies, La Crusc 2, Pitla Pela, Piz Sella 5, Sef, Seggiovia Pralongiá, Stella Alpina, Val Setus. '
            "Validation row 'La Bellunese' given its official number 60.")
    save('runs_official.json', d)
    print(f'runs: {n} osm_ways lists split')


# ---------------------------------------------------------------- huts
def huts():
    d = load('huts.json')
    n = rename(d['huts'])
    for h in d['huts']:
        if h['name'] == 'Ranch da André' and h.get('map') is not False:
            h['map'] = False
            h['map_note'] = f'Builder {DATE}: at 46.6387 N it lies outside the terrain box (north edge 46.625), and E3a flagged it as far from any lift or run'
    note(d, f"Builder {DATE}: sub_area renames as in lifts/runs (Alta Badia 'Passo Gardena' -> 'Passo Gardena Badia' etc., old value in sub_area_research); Ranch da André map: false (outside the terrain box).")
    save('huts.json', d)
    print(f'huts: {n} sub_area renames')


# ---------------------------------------------------------------- transport
def transport():
    d = load('transport.json')
    if 'lift_access_research' not in d:
        d['lift_access_research'] = d['lift_access']
    lines = d['lines']
    by_ref = {}
    for l in lines:
        for k in (l.get('line'), l.get('gtfs_route_short_name')):
            if k: by_ref.setdefault(str(k), []).append(l['id'])
    by_ref['Fassa Skibus (paid)'] = ['fa-skibus-1-2-4', 'fa-skibus-1-5']
    by_ref['Fassa Skibus 1'] = ['fa-skibus-1-2-4', 'fa-skibus-1-5']
    # Fassa ski-bus stop names for the lifts the research names by the Trentino (B101) stop
    skibus_stop = {'Canazei. Impianti Belvedere': 'Canazei Impianti/Lifts Belvedere', 'Alba. Impianti Ciampac': 'Alba Impianti/Lifts Belvedere/Ciampac'}
    out, miss = [], set()
    for a in d['lift_access_research']:
        refs = list(a.get('lines') or []); stops = [a['nearest_stop']]
        if a['lift'] == 'Campitello - Col Rodella':
            stops = ['Campitello Impianti/Lifts Col Rodella']
        if a['nearest_stop'] in skibus_stop: stops.append(skibus_stop[a['nearest_stop']])
        ss = a.get('second_stop') or {}
        if ss.get('stop') and (ss.get('m') or 9999) <= 600:
            stops.append(ss['stop'].replace(' (TT B101)', '')); refs += ss.get('lines') or []
        ids = []
        for r in refs:
            if r in by_ref: ids += [i for i in by_ref[r] if i not in ids]
            else: miss.add(r)
        out.append(dict(lift=a['lift'], live_id=a['live_id'], stop=';'.join(dict.fromkeys(stops)), lines=','.join(ids),
                        walk_m=a.get('walk_m_approx'), source=a.get('source')))
    d['lift_access'] = out
    for l in lines:
        sv = [s for s in (l.get('service') or []) if s.get('first')]
        pick = next((s for s in sv if s.get('date') == '20261210'), sv[0] if sv else None)
        base = pick['first'] if pick else '08:00'
        if pick and pick.get('every_min_09_17'): l['every_min'] = round(pick['every_min_09_17'])
        h, m = map(int, base.split(':')); t = h * 60 + m; prev = None
        for s in l['stops']:
            if s.get('lat') is not None and prev is not None: t += dist(prev, (s['lat'], s['lon'])) / 1000 / 22 * 60
            if s.get('lat') is not None: prev = (s['lat'], s['lon'])
            s['first'] = f'{int(t // 60) % 24:02d}:{int(t % 60):02d}'; s['first_estimated'] = True
    note(d, f"Builder {DATE}: lift_access rewritten in the shape build_region.py reads (one entry per lift: live_id, stop = stop names "
            "joined by ';' (the nearest stop, plus the second stop when it is within 600 m), lines = line ids joined by ','); the "
            "researcher's rows kept in lift_access_research. Lines named there but not in lines (350, 351, 360, 464, 172) are skipped. "
            "The Fassa ski bus is matched by its own stop names (Canazei / Alba / Campitello lifts stops).")
    note(d, f"Builder {DATE}: per-stop 'first' times are estimates (first_estimated: true), only so the pipeline can time a ride "
            "between two stops: the line's first departure (GTFS service of 10 Dec 2026, else the first listed, else 08:00) plus the "
            "straight-line distance along the stops at 22 km/h. every_min = the GTFS service's 09-17 interval. GTFS stop_times would replace them.")
    save('transport.json', d)
    print(f'transport: {len(out)} lift_access rows; line refs not in lines: {sorted(miss)}')


# ---------------------------------------------------------------- pack-s6 (Session 6) corrections that apply here
S6 = 'research/pack-s6/S6_corrections.json (Session 6, checked 3 Dec 2026)'


def pack_s6():
    """Where an S6 correction concerns a record that is in this research and the in-repo value differs, the pack's sourced
    value is used (old value kept on the record as *_before_s6). See NOTES.md 'Cross-check with pack-s6' for the rest."""
    d = load('huts.json'); n = 0
    for h in d['huts']:
        if h['name'] == 'Club Moritzino' and 'hours' not in (h.get('confirm_fields') or []):
            h['confirm_before_s6'] = h.get('confirm'); h['confirm'] = True
            h['confirm_fields'] = list(h.get('confirm_fields') or []) + ['hours']
            h['confirm_note_s6'] = ("S6 (" + S6 + "): the cited altabadia.org page confirms only 'dinner Wed and Sat by reservation'; the season "
                                    "dates and the 08:30-17:00 / 12:00-15:30 times were not on the page when re-read. Hours unconfirmed.")
            n += 1
        if h['name'] == 'Baita Ciaulonch' and 'hours' not in (h.get('confirm_fields') or []):
            h['confirm_fields'] = list(h.get('confirm_fields') or []) + ['hours']; h['confirm'] = True
            h['confirm_note_s6'] = ("S6 (" + S6 + "): valgardena.it shows 09:00-17:00 and 4 Dec 2026-4 Apr 2027 but leaves the weekday "
                                    "columns blank, so 'Daily' is not stated.")
            n += 1
        if h['name'] == 'Rifugio Pralongià' and not h.get('ele_conflict'):
            h['ele_conflict'] = ("S6 (" + S6 + "): the altabadia.org detail page (https://www.altabadia.org/en/info/restaurants/detail/gastronomy/pralongia-hut) "
                                 "says about 2,200 m (rounded); 2157 is the DSS map label")
            n += 1
    note(d, f'Builder {DATE}: 3 Session 6 corrections from the outside pack applied (Club Moritzino hours confirm, Baita Ciaulonch "Daily" not stated, '
            'Rifugio Pralongià elevation conflict); fields *_s6 / *_before_s6 on each record.')
    save('huts.json', d)
    t = load('transport.json')
    for l in t['lines']:
        if l['id'] == 'fa-trenino-canazei' and 'frequency' not in l:
            l['frequency'] = 'every 15 min, morning departures 08:15-11:40 and afternoon 14:00-17:30 from Centrale'
            l['first'] = '08:15'; l['last'] = '17:30'
            l['times_source'] = 'http://www.fassa.com/02-file-documenti-APT/PIANIFICA/COME%20MUOVERSI/Skibus/Orari-trenino-Canazei_AR_19122026-14032027.pdf'
            l['times_note_s6'] = ('S6 (' + S6 + '): times read from the fassa.com trenino PDF (morning end 11:40, not 11:30); the midday window '
                                  '11:45-13:45 is not in the readable text. Before: no times (confirm). Not routed: the line has no stop coordinates.')
            n += 1
    note(t, f'Builder {DATE}: Session 6 (outside pack) times added to fa-trenino-canazei (times_source, times_note_s6).')
    save('transport.json', t)
    print(f'pack-s6: {n} corrections applied')


if __name__ == '__main__':
    lifts(); runs(); split_ways(); huts(); transport(); pack_s6()
