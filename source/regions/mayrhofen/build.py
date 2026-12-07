"""Build Mayrhofen: build_region.py plus one area-local change (shared code untouched).

    <python with rasterio> source/regions/mayrhofen/build.py [--refresh-osm]

2. Möslbahn: OSM draws it as "Möslbahn I" + "Möslbahn II"; build_lifts would draw the first section only. CHAIN joins them.
1. Overpass endpoints: full-planet instances only (overpass-api.de, maps.mail.ru, overpass.private.coffee). The shared list tries
   overpass.osm.ch second, which holds Switzerland and its borders only, and an empty or partial reply is cached as complete.
4. DIRECTION_TIMES: the shared link builder takes the quicker direction for both ways; the Mayrhofen lines differ by direction (line C
   Ahornbahn-Horbergbahn 15 min, Horbergbahn-Ahornbahn 12 min; line D 23 min one way and 30 min the other), so every bus link also gets tAB / tBA
   (a -> b, b -> a) in seconds from the printed times; `t` becomes the LONGER direction (never promises a quicker bus than the timetable gives).
   A direction no printed timetable gives stays null. Verifier D5.
3. EXTRA_WALKS: two practice drags (Kinderland Horberg, Hinteranger) have a bottom station nothing reaches; a walk link each.
Area Builder, 7 Dec 2026."""
import sys, pathlib, copy
SLUG = 'mayrhofen'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
import math
from regionkit import fetch, pistes, places, report
import json

FULL = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
        'https://overpass.private.coffee/api/interpreter']


_lifts = pistes.build_lifts
_links = places.links
# practice drags whose bottom station nothing reaches (OSM: 230 m and 450 m from the valley station of the same village): a walk link
# to the valley station of the neighbouring gondola, so the router can ride them (the shared link builder only links lifts named in transport.json lift_access)
EXTRA_WALKS = [('Horbergbahn', 'Kinderland Horberg'), ('Eggalm', 'Hinteranger')]
CHAIN = {1547790150: [655440326]}        # Moeslbahn I + II (valley - middle station - top), one official lift


def join(osm, first, rest):
    w = dict(osm.ways[first]); nodes = list(w['nodes'])
    for i in rest:
        nxt = osm.ways[i]['nodes']
        assert nxt[0] == nodes[-1], f'OSM {i} does not start where the chain from {first} ends'
        nodes += nxt[1:]
    w['nodes'] = nodes
    return w


def build_lifts(osm, fr, ter, official, cfg, patches, log, **kw):
    view = copy.copy(osm); view.ways = dict(osm.ways)
    for first, rest in CHAIN.items():
        if first in view.ways and all(i in view.ways for i in rest):
            view.ways[first] = join(osm, first, rest)
            for i in rest: del view.ways[i]
            log.append(('lift', 'joined', f"OSM {first} + {', '.join(map(str, rest))}: one lift line (build.py CHAIN)"))
    return _lifts(view, fr, ter, official, cfg, patches, log, **kw)


def direction_times(transport, out, cfg, log):
    """tAB / tBA (seconds) on every bus link: best printed ride in that direction (ride minutes + half the gap) over the lines both lifts share"""
    norm = pistes.norm
    stops = {a['lift']: {norm(x) for x in a['stop'].split(';') if x.strip()} for a in transport['lift_access']}
    lines = {a['lift']: [l.strip() for l in str(a['lines']).split(',') if l.strip()] for a in transport['lift_access']}
    hm = lambda t: int(t[:2]) * 60 + int(t[3:])
    def sk(st): return {norm(st.get(k)) for k in ('name', 'osm_name', 'name_ascii') if st.get(k)}
    def ride(line, sa, sb):
        T = [(sk(s), s.get('first')) for s in line['stops']]; best = None
        for i, (na, ta) in enumerate(T):
            if not (na & sa) or not ta: continue
            for j, (nb, tb) in enumerate(T):
                if j > i and (nb & sb) and tb:
                    d = hm(tb) - hm(ta)
                    if best is None or d < best: best = d
        return best
    def line_ids(lbl):
        lo = lbl.lower()
        return [l for l in transport['lines'] if str(l.get('ref') or '').lower() == lo or l['id'] == lbl or l['id'].startswith(lbl + '-')
                or (not l.get('ref') and l['id'].startswith(lbl))]
    def one(a, b):
        best = None
        for lbl in sorted(set(lines[a]) & set(lines[b])):
            for ln in line_ids(lbl):
                if ln.get('status') == 'suspended': continue
                r = ride(ln, stops[a], stops[b])
                if r is None: continue
                t = round((r + (ln.get('every_min') or cfg.get('busWaitDefaultMin', 40)) / 2) * 60)
                if best is None or t < best: best = t
        return best
    for k in out:
        if k['kind'] != 'bus' or k['a'] not in stops or k['b'] not in stops: continue
        ab, ba = one(k['a'], k['b']), one(k['b'], k['a'])
        k['tAB'], k['tBA'] = ab, ba
        k['t'] = max(x for x in (ab, ba) if x is not None)
        k['confirm'] = True
        log.append(('transport', 'direction', f"{k['a']} -> {k['b']}: {ab} s, back {ba} s (null = no printed timetable in that direction); t = longer direction"))


def links(transport, lifts, cfg, log):
    out, sus = _links(transport, lifts, cfg, log)
    direction_times(transport, out, cfg, log)
    at = {L['n']: (L['p'][0], L['p'][1]) for L in lifts}
    for a, b in EXTRA_WALKS:
        if a in at and b in at:
            d = math.dist(at[a], at[b])
            if d <= 600:
                out.append(dict(a=a, b=b, kind='walk'))
                log.append(('transport', 'walk', f'{b}: bottom station {d:.0f} m from {a} (OSM), walk link added by build.py EXTRA_WALKS: nothing else reaches it'))
    return out, sus


_model = report.run_model


def run_model(runs, ter, area_of):
    """the shared model unchanged; its per-run length is also written to checks/run_model.json for checks/run_lengths.py (Verifier D2)"""
    m = _model(runs, ter, area_of)
    (HERE / 'checks').mkdir(exist_ok=True)
    (HERE / 'checks/run_model.json').write_text(json.dumps([dict(key=k, name=v['name'], no=v['no'], area=v['a'], len=round(v['len']), plan=round(v['plan']), vert=round(v['vert']))
                                                          for k, v in sorted(m.items())], ensure_ascii=False, indent=1) + '\n')
    return m


def setup():
    report.run_model = run_model
    fetch.OVERPASS[:] = FULL
    pistes.build_lifts = build_lifts
    places.links = links


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
