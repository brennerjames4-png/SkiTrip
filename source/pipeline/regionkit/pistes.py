"""Lifts and runs from OSM, checked against the official tables (research/lifts_official.json, research/runs_official.json).
Lifts: matched by OSM id, then official number (ref), then name; oriented by the official base/top altitudes against the DEM
(flipped and logged when OSM draws them the wrong way). Runs: matched by area + number where the area numbers its runs, else
by the names the research lists (osm_names) or the official name; official colour, number, name and sub-area applied; phantom
and duplicate OSM ways removed; every mismatch logged."""
import math, re, unicodedata
from .geo import resample, plen, poly_dist

LIFT_T = {'gondola': 'g', 'cable_car': 'g', 'mixed_lift': 'g', 'funicular': 'g', 'chair_lift': 'c',
          'drag_lift': 's', 't-bar': 's', 'j-bar': 's', 'platter': 's', 'rope_tow': 's'}
LIFT_SKIP = {'magic_carpet', 'goods', 'zip_line', 'station', 'pylon', 'yes', 'canopy'}
SPEED = {'g': 5.0, 'c': 4.0, 's': 3.0, 't': 4.5}   # m/s, only for lifts with no published ride time (t: Gornergrat 9.3 km in 33 min)
# Lift type t = rack railway (Gornergrat Bahn, Zermatt). OSM draws it as a railway (railway=narrow_gauge + railway:rack=abt), not aerialway, so the main query does not
# return it: build.json trainWays [{lift: official name or number, ways: [OSM way ids]}] names its ways, build_region.py fetches
# them in one small cached query and train_lines() joins them into one line. An official row is a train when its research
# type is one of TRAIN_TYPES (or its type_letter is t); without a trainWays entry it is "missing-from-osm" like any lift.
TRAIN_TYPES = {'train', 'rack railway', 'rack_railway', 'rack', 'cog railway', 'railway'}
COLOUR_K = {'green': 'G', 'blue': 'B', 'red': 'R', 'black': 'K', 'ski route': 'U', 'skiroute': 'U', 'ski-route': 'U', 'freeride': 'U', 'park': 'P',
            'yellow': 'U'}   # Swiss yellow: marked, unprepared descent ("Abfahrt", SKUS guidelines 2025) = ski route
# region.json `difficulty`: the piste colour scheme of the country (OSM piste:difficulty -> app kind G/B/R/K/U/P). Only the
# novice grade differs: green where the country has green runs. it/at/ch: blue/red/black (+ Swiss yellow descents, OSM
# freeride/backcountry -> U); fr/ge: green/blue/red/black (Georgia, Gudauri: mta.ski legend, georgia.travel). ad (Andorra,
# Grandvalira): green/blue/red/black, green = beginner (grandvalira.com open-slopes page, 7 Dec 2026: 23 green, 53 blue, 46 red,
# 20 black); own key, same colours as fr. bg (Bulgaria, Bansko): blue/red/black + orange ski roads, no green (banskoski.com
# lifts-and-ski-slopes page, 7 Dec 2026), so novice -> blue. An unknown scheme is an error (build_region.py checks it first),
# never silently Italian. subAreas[].difficulty overrides it per sub-area.
SCHEMES = {'it': 'B', 'at': 'B', 'ch': 'B', 'fr': 'G', 'ge': 'G', 'ad': 'G', 'bg': 'B'}
# the live source's id in the official tables (data.json "id", as text; status.js matches on it):
# Ski Arlberg intermaps_id L_… / map_id R_…, Tignes lumiplan_id, Sella Ronda and Les 3 Vallées live_id
LIFT_ID_KEYS = ('id', 'live_id', 'liveId', 'intermaps_id', 'lumiplan_id')
RUN_ID_KEYS = ('id', 'live_id', 'liveId', 'map_id', 'intermaps_id', 'lumiplan_id')


def live_id(o, keys):
    for k in keys:
        v = o.get(k)
        if v not in (None, ''): return str(v)
    return None


def osm_ids(o):
    """OSM way ids an official entry names (osm_id, osm_ids, osm_ways)"""
    out = []
    for k in ('osm_id', 'osm_ids', 'osm_ways'):
        v = o.get(k)
        for x in (v if isinstance(v, list) else [v]):
            if isinstance(x, dict): x = x.get('id')
            if isinstance(x, str) and '/' in x:          # "way/56681520" (Tignes)
                if not x.startswith('way/'): continue
                x = x[4:]
            try: out.append(int(x))
            except (TypeError, ValueError): pass
    return out


def num_of(o):
    v = o.get('num', o.get('no'))
    return None if v in (None, '') else str(v)


def official_letter(o):
    """the app's lift type letter the research gives a row: t for a train (TRAIN_TYPES), else its type_letter (None if unset)"""
    if str(o.get('type') or '').strip().lower() in TRAIN_TYPES or o.get('type_letter') == 't': return 't'
    return o.get('type_letter')


def pick_official(cands, osm=None, no=None, sub_area=None, t=None, zb=None, zt=None, used=None, either=False, last=False):
    """One official row out of several with the same name (Paradiski 'Arpette', Mayrhofen 'Lämmerbichl', SkiWelt 'Sonnenlift').
    Narrowed step by step, each step kept only when it leaves a row: not yet used, OSM way id, official number, sub-area, type
    letter, nearest base + top altitude (either = the line may still be drawn either way); then the first row (last=True: the
    last, as the old name lookup did). One candidate is returned as it is."""
    c = list(cands)
    def keep(f):
        nonlocal c
        k = [o for o in c if f(o)]
        if k: c = k
    if len(c) > 1 and used is not None: keep(lambda o: id(o) not in used)
    if len(c) > 1 and osm is not None: keep(lambda o: osm in osm_ids(o))
    if len(c) > 1 and no not in (None, ''): keep(lambda o: num_of(o) == str(no))
    if len(c) > 1 and sub_area: keep(lambda o: o.get('sub_area') == sub_area)
    if len(c) > 1 and t: keep(lambda o: official_letter(o) == t)
    if len(c) > 1 and zb is not None and zt is not None:
        alt = [o for o in c if o.get('base_m') is not None and o.get('top_m') is not None]
        if alt:
            d = lambda o: min(abs(o['base_m'] - zb) + abs(o['top_m'] - zt), abs(o['base_m'] - zt) + abs(o['top_m'] - zb)) if either else abs(o['base_m'] - zb) + abs(o['top_m'] - zt)
            c = [min(alt, key=d)]
    return c[-1] if last else c[0]


def chain_ways(osm, ids):
    """OSM ways (any order, either direction) that meet end to end -> one node id list, or (None, why)"""
    miss = [i for i in ids if i not in osm.ways]
    if miss: return None, f'OSM ways not in the answer: {miss}'
    segs = [list(osm.ways[i]['nodes']) for i in ids]
    line = segs.pop(0)
    while segs:
        for k, s in enumerate(segs):
            if s[0] == line[-1]: line = line + s[1:]
            elif s[-1] == line[-1]: line = line + s[::-1][1:]
            elif s[-1] == line[0]: line = s[:-1] + line
            elif s[0] == line[0]: line = s[::-1][:-1] + line
            else: continue
            segs.pop(k); break
        else:
            return None, f'{len(segs)} of {len(ids)} ways do not join the line end to end (give one track, bottom to top, no sidings)'
    return line, None


def train_lines(osm, entries, official, log):
    """build.json trainWays [{lift, ways}] -> [{id, tags, c, o}]: each entry's ways joined into one line (lat, lon points) and
    paired with its official row (by name, else number). build_lifts draws them as lifts of type t. A bad entry is logged, left out."""
    out = []
    for e in entries or []:
        key = str(e.get('lift') or '')
        o = next((x for x in official if norm(x['name']) == norm(key)), None) or next((x for x in official if num_of(x) == key), None)
        if not o:
            log.append(('lift', 'train', f"trainWays '{key}': no official lift of that name or number: left out")); continue
        ids = [int(i) for i in e.get('ways', [])]
        nodes, why = chain_ways(osm, ids) if ids else (None, 'no ways given')
        if not nodes:
            log.append(('lift', 'train', f"trainWays '{key}': {why}: left out")); continue
        if official_letter(o) != 't':
            log.append(('lift', 'train', f"trainWays '{key}': official type {o.get('type')!r}, drawn as a rack railway (t)"))
        c = [(osm.nodes[n]['lat'], osm.nodes[n]['lon']) for n in nodes if n in osm.nodes]
        out.append(dict(id=ids[0], tags={'railway': 'rack', 'name': o['name']}, c=c, o=o, ways=ids))
        log.append(('lift', 'train', f"{o['name']}: rack railway from {len(ids)} OSM ways ({', '.join(map(str, ids))}), {len(c)} points"))
    return out


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(\s*\w+\s*\)', ' ', s)            # "Teola Pianoni Bassi (1)" -> drop the lift number
    s = re.sub(r'[^a-z0-9]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def osm_kind(t, scheme):
    """OSM piste tags -> app kind (None = leave out). scheme = region.difficulty (a key of SCHEMES)."""
    if scheme not in SCHEMES: raise ValueError(f'unknown difficulty scheme {scheme!r} (allowed: {", ".join(sorted(SCHEMES))})')
    if t.get('piste:type') == 'snow_park': return 'P'
    d = t.get('piste:difficulty'); g = t.get('piste:grooming', '')
    if d == 'freeride' or g == 'backcountry':
        return 'U'                                 # ski route: marked, not groomed (drawn dashed)
    if d == 'novice': return SCHEMES[scheme]
    if d == 'easy': return 'B'
    if d == 'intermediate': return 'R'
    if d in ('advanced', 'expert', 'extreme'): return 'K'
    return 'B'


# ---------------------------------------------------------------- lifts
def build_lifts(osm, fr, ter, official, cfg, patches, log, trains=None):
    """trains: train_lines() output (build.json trainWays), drawn after the aerialways as lifts of type t"""
    area_of = {str(n): a for a, nums in cfg.get('liftAreas', {}).items() for n in nums}
    force_flip = set(patches.get('forceFlipLifts', []))
    by_id = {i: o for o in official for i in osm_ids(o)}
    by_no = {num_of(o): o for o in official if num_of(o) is not None}
    extend = {str(e.get('lift')): e for e in patches.get('extendLift', [])}
    by_name = {norm(o['name']): o for o in official}
    # official rows with one and the same name (exact text, not only after norm): a lift matched by that name is paired by
    # pick_official (unused row, OSM type, altitudes) instead of always the last row; other names keep the plain lookup
    same = {}
    for o in official: same.setdefault(norm(o['name']), []).append(o)
    same = {k: v for k, v in same.items() if len(v) > 1 and len({o['name'] for o in v}) == 1}
    used, lifts, rep = set(), [], []
    seq = [(w, None) for w in sorted(osm.ways.values(), key=lambda w: w['id'])] + [(tw, tw) for tw in (trains or [])]
    for w, tw in seq:
        t = w['tags']; at = t.get('aerialway')
        if tw:
            c, o = tw['c'], tw['o']
            if len(c) < 2 or not any(fr.inside(*p, 30) for p in c):
                log.append(('lift', 'train', f"{o['name']}: the trainWays line is outside the map: left out")); continue
        else:
            if not at or at in LIFT_SKIP:
                if at in ('magic_carpet',): log.append(('lift', 'skipped', f"OSM {w['id']} {at} {t.get('name') or ''} (magic carpet: not drawn)"))
                continue
            c = osm.coords(w)
            if len(c) < 2 or not any(fr.inside(*p, 30) for p in c): continue
            o = by_id.get(w['id']) or by_no.get(str(t.get('ref') or ''))
            if not o and norm(t.get('name')) in same:
                o = pick_official(same[norm(t.get('name'))], t=LIFT_T.get(at), zb=ter.at(*c[0]), zt=ter.at(*c[-1]), used=used, either=True, last=True)
            o = o or by_name.get(norm(t.get('name')))
            if not o:
                log.append(('lift', 'osm-not-official', f"OSM {w['id']} {at} '{t.get('name') or ''}' not in the official list: left out"))
                continue
        if id(o) in used:
            log.append(('lift', 'duplicate', f"OSM {w['id']} is a second way for official lift {_no(o)}{o['name']}: left out")); continue
        used.add(id(o))
        ha, hb = ter.at(*c[0]), ter.at(*c[-1])
        zb, zt = o.get('base_m'), o.get('top_m')
        dem_alt = zb is None or zt is None
        if dem_alt:                      # no official altitude: orient uphill by the terrain and use its heights (flagged)
            rev = ha > hb
            log.append(('lift', 'altitude-from-terrain', f"{o['name']}: no official base/top altitude, terrain heights used"))
        else:
            keep = abs(ha - zb) + abs(hb - zt); flip = abs(ha - zt) + abs(hb - zb)
            rev = flip < keep
        if o['name'] in force_flip: rev = not rev; log.append(('lift', 'forced-flip', f"{o['name']}: flipped by patches.json"))
        if rev: c = c[::-1]; ha, hb = hb, ha
        if dem_alt: zb, zt = (o.get('base_m') if o.get('base_m') is not None else round(ha)), (o.get('top_m') if o.get('top_m') is not None else round(hb))
        pts = [fr.xy(*p) for p in c]
        e = extend.get(o['name']) or extend.get(str(num_of(o)))
        if e:
            pts, ha, hb = _extend(pts, ter, e, zb, zt, ha, hb, o['name'], log)
        L = plen(pts)
        typ = 't' if tw else (official_letter(o) or LIFT_T.get(at, 'c'))
        if LIFT_T.get(at) and LIFT_T[at] != typ:
            log.append(('lift', 'type', f"{o['name']}: OSM {at}, official {o.get('type')}: official kept"))
        mins = o.get('ride_min'); est = mins is None
        if est: mins = round(math.hypot(L, zt - zb) / SPEED[typ] / 60 + .5, 1)
        cls = o.get('closes')   # the first range with a time; the app picks the range for the day from lifts_official.json hours
        cl = (cls if isinstance(cls, str) else next((r.get('time') for r in (cls or []) if r and r.get('time')), None)) or cfg.get('liftCloseDefault', '16:30')
        nm = o['name']; no = num_of(o)
        a = area_of.get(no) or o.get('sub_area')
        L_ = dict(n=nm, no=no, t=typ, zb=zb, zt=zt, m=mins, cl=cl, a=a)
        lid = live_id(o, LIFT_ID_KEYS)
        if lid: L_['id'] = lid
        L_['p'] = [v for q in pts for v in (round(q[0]), round(-q[1]))]
        lifts.append(L_)
        rep.append(dict(no=no, n=nm, t=typ, osm=w['id'], zb=zb, zt=zt, hb=ha, ht=hb, rev=rev, est=est, L=L, dem_alt=dem_alt))
    missing = [o for o in official if id(o) not in used]
    for o in missing:
        log.append(('lift', 'missing-from-osm', f"official lift {_no(o)}{o['name']} has no OSM line: not drawn"))
    return lifts, rep, missing


def _no(o):
    """'12 ' for a numbered lift, '' when the area doesn't number its lifts (never the text None)"""
    n = num_of(o)
    return f'{n} ' if n not in (None, '') else ''


def _extend(pts, ter, e, zb, zt, ha, hb, name, log):
    """patches.json extendLift {lift: name or number, end: top|bottom, m?: metres}: carry the drawn line straight on from
    that end, by m metres or (without m) to where the terrain reaches the official altitude (searched up to maxM, 300 m)"""
    top = e.get('end', 'top') == 'top'
    a, b = (pts[-2], pts[-1]) if top else (pts[1], pts[0])
    d = math.dist(a, b) or 1; ux, uy = (b[0] - a[0]) / d, (b[1] - a[1]) / d
    want = zt if top else zb
    if e.get('m'):
        k = float(e['m'])
    else:
        k = min(range(0, int(e.get('maxM', 300)) + 1, 5), key=lambda s: abs(ter.at_xy(b[0] + ux * s, b[1] + uy * s) - want))
    q = (b[0] + ux * k, b[1] + uy * k); h = ter.at_xy(*q)
    log.append(('lift', 'extended', f"{name}: {'top' if top else 'bottom'} carried {k:.0f} m on (patches.json), terrain {h:.0f} m vs official {want} m"))
    if top: return pts + [q], ha, h
    return [q] + pts, h, hb


# ---------------------------------------------------------------- runs
def _official_index(runs_doc):
    """current official runs + an alias table: normalised name -> [official run]"""
    cur, alias = [], {}
    numbered = {}
    for r in runs_doc['runs']:
        st = r.get('status')
        if st == 'likely_obsolete': continue
        if st and st.startswith('same_as:'):
            continue
        if str(r.get('kind') or '').lower() in ('skitour', 'sledging', 'sledge') or str(r.get('colour') or '').lower() in ('ski touring', 'sledging'):
            continue                                   # not downhill pistes: never in the OSM downhill set
        cur.append(r)
        if r.get('no') is not None: numbered[(r['sub_area'], str(r['no']))] = r
    for r in runs_doc['runs']:
        st = r.get('status') or ''
        tgt = r
        if st.startswith('same_as:'):
            tgt = next((q for q in cur if str(q.get('no')) == st.split(':', 1)[1] and q['sub_area'] == r['sub_area']), None)
            if not tgt: continue
        elif st == 'likely_obsolete': continue
        for nm in [r['name']] + list(r.get('osm_names') or []):
            k = norm(nm)
            if k and tgt not in alias.setdefault(k, []): alias[k].append(tgt)
    return cur, alias, numbered


def _kind_of(r):
    return COLOUR_K.get((r.get('colour') or '').lower())


def build_runs(osm, fr, ter, runs_doc, lifts, cfg, scheme, patches, log):
    cur, alias, numbered = _official_index(runs_doc)
    numbered_areas = set(cfg.get('numberedAreas', []))
    unique_no = cfg.get('numbersUnique', False)          # numbers unique across the whole area (Ski Arlberg)
    by_no = {}
    for (a, n), q in numbered.items(): by_no.setdefault(n.lower(), []).append(q)
    remove = patches.get('removeRuns', [])
    by_osm = {i: q for q in cur for i in osm_ids(q)}
    renamed = {int(e['osm']): e['name'] for e in patches.get('renameRuns', [])}   # patches.json renameRuns: OSM spelling fixes
    forced = {}                                          # patches.json nameRuns: unnamed / mis-named OSM ways -> official run
    for e in patches.get('nameRuns', []):
        q = [q for q in cur if norm(q['name']) == norm(e['run']) and (not e.get('sub_area') or q['sub_area'] == e['sub_area'])
             and (e.get('no') is None or str(q.get('no')) == str(e['no']))]
        if len(q) != 1:
            log.append(('run', 'patch', f"nameRuns '{e['run']}' ({e.get('sub_area')}): {len(q)} official runs fit, ignored")); continue
        for i in (e['osm'] if isinstance(e['osm'], list) else [e['osm']]): forced[int(i)] = (q[0], e.get('why', ''))
    # route relations give names / refs to member ways that carry none
    segs = []
    over = cfg.get('_subAreaDifficulty') or {}    # sub-area -> scheme (region.json subAreas[].difficulty), e.g. Cervinia "it" in a "ch" area
    for w in sorted(osm.ways.values(), key=lambda w: w['id']):
        t = dict(w['tags'])
        if t.get('piste:type') not in ('downhill', 'snow_park'): continue
        if t.get('area') == 'yes' and t.get('piste:type') != 'snow_park': continue
        for r in osm.way_rels.get(w['id'], []):
            rt = r['tags']
            if rt.get('type') == 'route' and rt.get('piste:type') == 'downhill':
                for k in ('name', 'ref', 'piste:ref', 'piste:difficulty'):
                    if k not in t and k in rt: t[k] = rt[k]
        k = osm_kind(t, scheme)
        if k is None:
            log.append(('run', 'left-out', f"OSM {w['id']} '{t.get('name') or ''}' {t.get('piste:difficulty')} (freeride/backcountry)")); continue
        c = osm.coords(w)
        if t.get('area') == 'yes':           # snow park drawn as an area: use its long axis, top to bottom
            if len(c) < 4: continue
            P = [fr.xy(*p) for p in c]
            i, j = max(((i, j) for i in range(len(P)) for j in range(i + 1, len(P))), key=lambda ij: math.dist(P[ij[0]], P[ij[1]]))
            c = [c[i], c[j]]
        inside = [p for p in c if fr.inside(*p, 30)]
        if len(inside) < 2: continue
        if len(inside) < len(c): log.append(('run', 'clipped', f"OSM {w['id']} '{t.get('name') or ''}' runs past the terrain box: clipped"))
        P = [fr.xy(*p) for p in inside]
        if ter.at_xy(*P[0]) < ter.at_xy(*P[-1]) - 3: P = P[::-1]
        P = resample(P, 20)
        if len(P) < 2: continue
        nm = (t.get('name') or t.get('piste:name') or '').strip()
        if nm.lower() == 'junction': nm = ''
        if w['id'] in renamed:
            log.append(('run', 'renamed', f"OSM {w['id']} '{nm}' shown as '{renamed[w['id']]}' (patches.json renameRuns)")); nm = renamed[w['id']]
        ref = str(t.get('piste:ref') or t.get('ref') or '').strip() or None
        segs.append(dict(id=w['id'], n=nm, ref=ref, k=k, P=P, osm_n=nm, osm_k=k, **({'_t': t} if over else {})))
    # sub-area of each segment: the lift whose top station (else line) is nearest the run's top
    lift_xy = [(L, [(L['p'][i], -L['p'][i + 1]) for i in range(0, len(L['p']), 2)]) for L in lifts]
    def near_area(P):
        top = P[0]
        best = min(lift_xy, key=lambda lp: min(math.dist(top, lp[1][-1]) * .8, poly_dist(top, lp[1])))
        return best[0]['a']
    sub_of = cfg.get('_runSubAreaOf', {})     # nearest lift's sub-area -> the run sub-area to use (build.json runSubAreaLevel / runSubAreaOf)
    for s in segs:
        a = near_area(s['P']); s['a'] = sub_of.get(a, a)
        t = s.pop('_t', None)
        if t is not None and over.get(a, over.get(s['a'], scheme)) != scheme:     # that sub-area's own colour scheme
            s['k'] = s['osm_k'] = osm_kind(t, over.get(a, over.get(s['a'])))
    # match to the official table
    matched = {}
    for s in segs:
        o, how = None, None
        if s['id'] in forced:
            o, why = forced[s['id']]; how = 'patch'
            log.append(('run', 'named', f"OSM {s['id']} '{s['osm_n']}' is '{o['name']}' (patches.json nameRuns{': ' + why[:90] + ('…' if len(why) > 90 else '') if why else ''})"))
        elif s['id'] in by_osm:
            o = by_osm[s['id']]; how = 'osm id'
        if not o and s['ref'] and unique_no and len(by_no.get(s['ref'].lower(), [])) == 1:
            o = by_no[s['ref'].lower()][0]; how = 'number'
        if not o and s['ref'] and s['a'] in numbered_areas:
            o = numbered.get((s['a'], s['ref']))
            if o: how = 'number'
        if not o and s['ref']:
            o = next((q for (a, n), q in numbered.items() if n == s['ref'] and a in numbered_areas and (not s['n'] or norm(q['name']) == norm(s['n']) or norm(s['n']) in [norm(x) for x in q.get('osm_names') or []])), None)
            if o: how = 'number'
        if not o and s['n']:
            c = alias.get(norm(s['n']), [])
            if not c:     # a shortened / misspelt OSM name ("Degli Amant"): unique prefix either way, 5+ letters
                n0 = norm(s['n'])
                c = [q for k, qs in alias.items() for q in qs if len(n0) >= 5 and k.startswith(n0)]   # OSM name cut short, not a different run with extra words
                c = list({id(q): q for q in c}.values())
                if len(c) == 1: how = 'prefix'
                else: c = []
            if c:
                same = [q for q in c if q['sub_area'] == s['a']]
                o = (same or c)[0]; how = how or ('name' if same else 'name (other sub-area)')
                if len(c) > 1:
                    for q in c: matched.setdefault(id(q), (q, []))[1].append(s)    # one OSM way stands for destra/sinistra variants
        if not o and s['k'] == 'P':        # snow parks: the area's official park whose name holds the OSM name, else the only one
            parks = [q for q in cur if _kind_of(q) == 'P' and q['sub_area'] == s['a']]
            hit = [q for q in parks if s['n'] and norm(s['n']) in norm(q['name'])]
            pick = hit or (parks if len(parks) == 1 or 'park' in norm(s['n']) else [])
            o = pick[0] if pick else None
            if o: how = 'park'; log.append(('run', 'park', f"OSM {s['id']} '{s['n']}' drawn as part of '{o['name']}'"))
        if o:
            if s['n'] and s['ref'] and how == 'number' and norm(o['name']) != norm(s['n']) and norm(s['n']) not in [norm(x) for x in o.get('osm_names') or []]:
                log.append(('run', 'name', f"OSM {s['id']} ref {s['ref']} '{s['n']}' is official {o['no']} '{o['name']}': official name used"))
            ok = _kind_of(o) or s['k']
            if s['k'] == 'P' and ok != 'P': ok = 'P'
            if ok != s['osm_k']: log.append(('run', 'colour', f"{o['name']}: OSM {s['osm_k']}, official {ok} (OSM {s['id']})"))
            if how and how.startswith('name (other'): log.append(('run', 'area', f"OSM {s['id']} '{s['n']}' sits by a {s['a']} lift; official sub-area {o['sub_area']} used"))
            if how == 'prefix': log.append(('run', 'fuzzy', f"OSM {s['id']} '{s['n']}' matched to '{o['name']}' by name prefix"))
            s.update(n=o['name'], k=ok, a=o['sub_area'], off=o)
            no = o.get('no')
            s['no'] = None if no in (None, '') else int(no) if str(no).isdigit() else str(no)
            s['live'] = live_id(o, RUN_ID_KEYS)
            matched.setdefault(id(o), (o, []))[1].append(s)
        else:
            s['no'] = None
            if s['n']: log.append(('run', 'osm-not-official', f"OSM {s['id']} '{s['n']}' ({s['k']}, {s['a']}) is not on the official list: kept with OSM colour"))
    # phantoms and duplicates
    removed = []
    def drop(s, why):
        removed.append((s, why)); s['drop'] = True
    for s in segs:
        for r in remove:
            if r.get('osm') == s['id'] or (r.get('name') and norm(r['name']) == norm(s['osm_n'])):
                drop(s, r.get('why', 'patches.json'))
        L = plen(s['P'])
        if not s.get('drop') and not s['n'] and L > cfg.get('phantomUnnamedM', 5000):
            drop(s, f'unnamed and {L / 1000:.1f} km long (phantom)')
    alive = [s for s in segs if not s.get('drop')]
    alive.sort(key=lambda s: -plen(s['P']))
    for s in alive:
        xs = [p[0] for p in s['P']]; ys = [p[1] for p in s['P']]; s['bb'] = (min(xs), min(ys), max(xs), max(ys))
    for i, s in enumerate(alive):
        if s.get('drop'): continue
        b = s['bb']
        for q in alive[i + 1:]:
            if q.get('drop') or (q['n'] and s['n'] and q['n'] != s['n']): continue
            c = q['bb']
            if c[0] < b[0] - 12 or c[1] < b[1] - 12 or c[2] > b[2] + 12 or c[3] > b[3] + 12: continue
            if all(poly_dist(p, s['P']) < 12 for p in q['P']):
                drop(q, f"duplicate of OSM {s['id']} '{s['n']}'")
    for s, why in removed:
        log.append(('run', 'removed', f"OSM {s['id']} '{s['osm_n']}' {plen(s['P']):.0f} m: {why}"))
    keep = [s for s in segs if not s.get('drop')]
    for o, ss in list(matched.values()):
        if all(s.get('drop') for s in ss): matched.pop(id(o))
    # "X destra" / "X sinistra" on the official list where OSM has one way for X: covered by that way
    for o in cur:
        m = re.match(r'(.+?)\s+(destra|sinistra|nord|sud)$', o['name'], re.I)
        if id(o) in matched or not m: continue
        base = next((q for q, ss in matched.values() if norm(q['name']) == norm(m.group(1)) and q['sub_area'] == o['sub_area']), None)
        if base:
            matched[id(o)] = (o, matched[id(base)][1])
            log.append(('run', 'variant', f"{o['name']}: OSM has one way for {base['name']}, which stands for it"))
    # an official group name "X" where OSM (or the official list) splits it into "X Nord" / "X Sud" / "X 1" …: covered by those
    SUF = r'(nord|sud|est|ovest|destra|sinistra|alta|bassa|alto|basso|north|south|east|west|upper|lower|[ivx]+|\d+[a-z]?)'
    for o in cur:
        if id(o) in matched: continue
        n0 = norm(o['name'])
        pat = re.compile(re.escape(n0) + r' ' + SUF + r'$')
        parts = [s for q, ss in matched.values() if q['sub_area'] == o['sub_area'] and pat.match(norm(q['name'])) for s in ss]
        parts += [s for s in keep if 'off' not in s and s['osm_n'] and pat.match(norm(s['osm_n']))]
        if parts:
            matched[id(o)] = (o, parts)
            log.append(('run', 'group', f"{o['name']} ({o['sub_area']}): drawn as its parts " + ', '.join(sorted({p['osm_n'] or p['n'] for p in parts}))))
    missing = [o for o in cur if id(o) not in matched]
    for o in missing:
        log.append(('run', 'missing-from-osm', f"{o['sub_area']} {o.get('no') or ''} {o['name']} ({o.get('colour')}): on the official list, not in OSM"))
    runs = []
    for s in keep:
        r = dict(n=s['n'], no=s['no'], k=s['k'], a=s['a'], L=round(plen(s['P'])), osm=s['id'])
        if s.get('live'): r['id'] = s['live']
        r['p'] = [v for q in s['P'] for v in (round(q[0]), round(-q[1]))]
        runs.append(r)
    return runs, dict(segments=len(segs), kept=len(keep), matched=len(matched), official=len(cur), missing=missing, removed=removed,
                      osm_not_official=sorted({s['n'] for s in keep if s['n'] and 'off' not in s}))
