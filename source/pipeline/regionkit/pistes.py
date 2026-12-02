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
SPEED = {'g': 5.0, 'c': 4.0, 's': 3.0}          # m/s, only for lifts with no published ride time
COLOUR_K = {'green': 'G', 'blue': 'B', 'red': 'R', 'black': 'K', 'ski route': 'U', 'skiroute': 'U', 'park': 'P'}


def norm(s):
    s = unicodedata.normalize('NFKD', str(s or '')).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\(\s*\w+\s*\)', ' ', s)            # "Teola Pianoni Bassi (1)" -> drop the lift number
    s = re.sub(r'[^a-z0-9]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def osm_kind(t, scheme):
    """OSM piste tags -> app kind (None = leave out). scheme = region.difficulty (it, at, fr, ch)."""
    if t.get('piste:type') == 'snow_park': return 'P'
    d = t.get('piste:difficulty'); g = t.get('piste:grooming', '')
    if d == 'freeride' or g == 'backcountry':
        return 'U' if scheme in ('at', 'ch') else None
    if d == 'novice': return 'G' if scheme == 'fr' else 'B'
    if d == 'easy': return 'B'
    if d == 'intermediate': return 'R'
    if d in ('advanced', 'expert', 'extreme'): return 'K'
    return 'B'


# ---------------------------------------------------------------- lifts
def build_lifts(osm, fr, ter, official, cfg, patches, log):
    area_of = {str(n): a for a, nums in cfg.get('liftAreas', {}).items() for n in nums}
    force_flip = set(patches.get('forceFlipLifts', []))
    by_id = {o.get('osm_id'): o for o in official if o.get('osm_id')}
    by_no = {str(o.get('num')): o for o in official if o.get('num') is not None}
    by_name = {norm(o['name']): o for o in official}
    used, lifts, rep = set(), [], []
    for w in sorted(osm.ways.values(), key=lambda w: w['id']):
        t = w['tags']; at = t.get('aerialway')
        if not at or at in LIFT_SKIP:
            if at in ('magic_carpet',): log.append(('lift', 'skipped', f"OSM {w['id']} {at} {t.get('name') or ''} (magic carpet: not drawn)"))
            continue
        c = osm.coords(w)
        if len(c) < 2 or not any(fr.inside(*p, 30) for p in c): continue
        o = by_id.get(w['id']) or by_no.get(str(t.get('ref') or '')) or by_name.get(norm(t.get('name')))
        if not o:
            log.append(('lift', 'osm-not-official', f"OSM {w['id']} {at} '{t.get('name')}' not in the official list: left out"))
            continue
        if id(o) in used:
            log.append(('lift', 'duplicate', f"OSM {w['id']} is a second way for official lift {o.get('num')} {o['name']}: left out")); continue
        used.add(id(o))
        ha, hb = ter.at(*c[0]), ter.at(*c[-1])
        zb, zt = o.get('base_m'), o.get('top_m')
        keep = abs(ha - zb) + abs(hb - zt); flip = abs(ha - zt) + abs(hb - zb)
        rev = flip < keep
        if o['name'] in force_flip: rev = not rev; log.append(('lift', 'forced-flip', f"{o['name']}: flipped by patches.json"))
        if rev: c = c[::-1]; ha, hb = hb, ha
        pts = [fr.xy(*p) for p in c]
        L = plen(pts)
        typ = o.get('type_letter') or LIFT_T.get(at, 'c')
        if LIFT_T.get(at) and LIFT_T[at] != typ:
            log.append(('lift', 'type', f"{o['name']}: OSM {at}, official {o.get('type')}: official kept"))
        mins = o.get('ride_min'); est = mins is None
        if est: mins = round(math.hypot(L, zt - zb) / SPEED[typ] / 60 + .5, 1)
        cl = (o.get('closes') or [{}])[0].get('time') or cfg.get('liftCloseDefault', '16:30')
        nm = o['name']; no = str(o.get('num')) if o.get('num') is not None else None
        a = area_of.get(no) or o.get('sub_area')
        lifts.append(dict(n=nm, no=no, t=typ, zb=zb, zt=zt, m=mins, cl=cl, a=a,
                          p=[v for q in pts for v in (round(q[0]), round(-q[1]))]))
        rep.append(dict(no=no, n=nm, t=typ, osm=w['id'], zb=zb, zt=zt, hb=ha, ht=hb, rev=rev, est=est, L=L))
    missing = [o for o in official if id(o) not in used]
    for o in missing:
        log.append(('lift', 'missing-from-osm', f"official lift {o.get('num')} {o['name']} has no OSM line: not drawn"))
    return lifts, rep, missing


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
    remove = patches.get('removeRuns', [])
    # route relations give names / refs to member ways that carry none
    segs = []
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
        ref = str(t.get('piste:ref') or t.get('ref') or '').strip() or None
        segs.append(dict(id=w['id'], n=nm, ref=ref, k=k, P=P, osm_n=nm, osm_k=k))
    # sub-area of each segment: the lift whose top station (else line) is nearest the run's top
    lift_xy = [(L, [(L['p'][i], -L['p'][i + 1]) for i in range(0, len(L['p']), 2)]) for L in lifts]
    def near_area(P):
        top = P[0]
        best = min(lift_xy, key=lambda lp: min(math.dist(top, lp[1][-1]) * .8, poly_dist(top, lp[1])))
        return best[0]['a']
    for s in segs: s['a'] = near_area(s['P'])
    # match to the official table
    matched = {}
    for s in segs:
        o, how = None, None
        if s['ref'] and s['a'] in numbered_areas:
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
            o = (hit or (parks if len(parks) == 1 or 'park' in norm(s['n']) else [None]))[0]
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
            s['no'] = int(no) if no is not None and str(no).isdigit() else None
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
    missing = [o for o in cur if id(o) not in matched]
    for o in missing:
        log.append(('run', 'missing-from-osm', f"{o['sub_area']} {o.get('no') or ''} {o['name']} ({o.get('colour')}): on the official list, not in OSM"))
    runs = [dict(n=s['n'], no=s['no'], k=s['k'], a=s['a'], L=round(plen(s['P'])), osm=s['id'],
                 p=[v for q in s['P'] for v in (round(q[0]), round(-q[1]))]) for s in keep]
    return runs, dict(segments=len(segs), kept=len(keep), matched=len(matched), official=len(cur), missing=missing, removed=removed,
                      osm_not_official=sorted({s['n'] for s in keep if s['n'] and 'off' not in s}))
