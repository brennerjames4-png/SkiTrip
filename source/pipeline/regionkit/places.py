"""Huts, town spots, towns, peaks, connecting roads and walk / bus links, in the shapes the app reads."""
import math, re
from .geo import simplify

SPOT_C = {'après': 'apres', 'apres': 'apres', 'bar': 'bar', 'restaurant': 'eat', 'eat': 'eat', 'night': 'night', 'club': 'night'}


def huts(research, fr, ter, log):
    out, rep = [], []
    for h in research['huts']:
        if h.get('map') is False or h.get('lat') is None:
            log.append(('hut', 'not-placed', f"{h['name']}: no fixed position (map: false or no lat/lon), left off the map")); continue
        x, z = fr.app(h['lat'], h['lon'])
        e = h.get('ele_m') or round(ter.at(h['lat'], h['lon']))
        d = dict(n=h['name'], a=h.get('sub_area'), e=e, ap=1 if h.get('apres') else 0, hrs=h.get('hours') or 'Opens with the lifts; call ahead.',
                 ph=h.get('phone') or '', note=h.get('note') or '', x=x, z=z)
        if h.get('website'): d['web'] = h['website']
        out.append(d)
        dem = ter.at(h['lat'], h['lon'])
        rep.append((h['name'], h.get('ele_m'), dem))
        if h.get('ele_m') and abs(dem - h['ele_m']) > 30:
            log.append(('hut', 'altitude', f"{h['name']}: published {h['ele_m']} m, terrain {dem:.0f} m at its position"))
    return out, rep


def spots(research, log):
    out = []
    for s in research['spots']:
        if s.get('lat') is None: log.append(('spot', 'not-placed', s['name'])); continue
        c = SPOT_C.get((s.get('kind') or '').lower())
        if not c: log.append(('spot', 'kind', f"{s['name']}: kind {s.get('kind')} unknown, shown as bar")); c = 'bar'
        d = dict(n=s['name'], t=s.get('village') or '', lat=s['lat'], lon=s['lon'], c=c, hrs=s.get('hours') or '', note=s.get('note') or '')
        if s.get('phone'): d['ph'] = s['phone']
        out.append(d)
    return out


def towns(cfg, fr, ter):
    out = []
    for t in cfg.get('towns', []):
        x, z = fr.app(t['lat'], t['lon'])
        out.append(dict(n=t['n'], x=x, z=z, e=t.get('e') or int(round(ter.at(t['lat'], t['lon']), -0)), k=t.get('k', 'town')))
    return out


def peaks(osm, fr, ter, cfg):
    cand = []
    for n in osm.nodes.values():
        t = n['tags']
        if t.get('natural') != 'peak' or not t.get('name') or not fr.inside(n['lat'], n['lon'], 300): continue
        try: e = float(re.sub(r'[^0-9.]', '', t.get('ele', '')) or 'nan')
        except ValueError: e = float('nan')
        if math.isnan(e): e = ter.at(n['lat'], n['lon'])
        cand.append((e, t['name'], n['lat'], n['lon']))
    cand.sort(reverse=True)
    out, xy = [], []
    for e, nm, la, lo in cand:
        p = fr.xy(la, lo)
        if any(math.dist(p, q) < cfg.get('peakSpacingM', 1500) for q in xy): continue
        xy.append(p); x, z = fr.app(la, lo); out.append(dict(n=nm, x=x, z=z, e=int(round(e))))
        if len(out) >= cfg.get('maxPeaks', 14): break
    return out


def roads(osm, fr, cfg):
    """major roads (trunk..tertiary) chained by name/ref and simplified to ~8 m, [lat, lon] points"""
    cls = set(cfg.get('roadClasses', ['trunk', 'primary', 'secondary', 'tertiary']))
    ways = [w for w in osm.ways.values() if w['tags'].get('highway') in cls and not (w['tags'].get('tunnel') not in (None, 'no'))]
    groups = {}
    for w in ways:
        t = w['tags']; key = ' · '.join(x for x in (t.get('ref'), t.get('name')) if x) or 'Road'
        groups.setdefault(key, []).append([n for n in w['nodes'] if n in osm.nodes])
    out = []
    for key, chains in groups.items():
        chains = [c for c in chains if len(c) > 1]
        merged = True
        while merged:                       # join ways that share an end node
            merged = False
            for i in range(len(chains)):
                for j in range(len(chains)):
                    if i == j: continue
                    a, b = chains[i], chains[j]
                    if a[-1] == b[0]: chains[i] = a + b[1:]
                    elif a[-1] == b[-1]: chains[i] = a + b[::-1][1:]
                    elif a[0] == b[-1]: chains[i] = b + a[1:]
                    elif a[0] == b[0]: chains[i] = b[::-1] + a[1:]
                    else: continue
                    chains.pop(j); merged = True; break
                if merged: break
        for c in chains:
            P = [(osm.nodes[n]['lat'], osm.nodes[n]['lon']) for n in c]
            P = [p for p in P if fr.inside(*p, 20)]
            if len(P) < 2: continue
            P = simplify(P, 8 / fr.ky)
            L = sum(math.dist(fr.xy(*a), fr.xy(*b)) for a, b in zip(P, P[1:]))
            if L < cfg.get('minRoadM', 300): continue
            out.append(dict(n=key, p=[[round(a, 5), round(b, 5)] for a, b in P]))
    out.sort(key=lambda r: r['n'])
    return out


def _hm(s):
    m = re.match(r'\s*(\d{1,2})[:.](\d\d)', str(s))        # "06:35*" (marked runs) reads as 06:35
    return int(m.group(1)) * 60 + int(m.group(2))


def links(transport, lifts, cfg, log):
    """walk and bus links between lift bottom stations (roads.json links); suspended lines go to suspendedLinks"""
    from .pistes import norm
    by_no = {str(L['no']).lower(): L for L in lifts if L.get('no')}
    by_id = {str(L['id']): L for L in lifts if L.get('id')}
    by_nm = {norm(L['n']): L for L in lifts}
    def find_lift(tok):
        """a lift_access entry names a lift by number, live id or name (short forms: unique name prefix)"""
        t = str(tok).strip()
        if t.lower() in by_no: return by_no[t.lower()]
        if t in by_id: return by_id[t]
        k = norm(t)
        if k in by_nm: return by_nm[k]
        c = [L for n, L in by_nm.items() if k and (n.startswith(k) or n.replace(' ', '').startswith(k.replace(' ', '')))]
        return c[0] if len(c) == 1 else None
    groups = []                                           # (lift names, stop keys, line labels)
    for a in transport.get('lift_access', []):
        L = None
        for k in ('id', 'live_id', 'intermaps_id', 'lumiplan_id'):
            if a.get(k) and str(a[k]) in by_id: L = [by_id[str(a[k])]]; break
        if not L:
            one = find_lift(a.get('lift') or '')
            L = [one] if one else [x for x in (find_lift(t) for t in re.split(r'\s*[/,]\s*', str(a.get('lift') or ''))) if x]
        names = list(dict.fromkeys(x['n'] for x in L))
        if not names: log.append(('transport', 'lift', f"lift_access {a.get('lift')}: no such lift on the map")); continue
        if a.get('stop') is None: log.append(('transport', 'lift', f"lift_access {a.get('lift')}: no stop given"))   # was a crash (None.split)
        stops = {norm(x) for x in (a.get('stop') or '').split(';') if x.strip()}
        lines = [l.strip() for l in str(a.get('lines') or '').split(',') if l.strip()]
        groups.append(dict(lifts=names, stops=stops, lines=lines))
    def line_ids(lbl):
        """a label is a line's ref ("760", "Dorfbus") or its id or id prefix ("blu", "trepalle")"""
        lo = lbl.lower()
        return [l for l in transport['lines'] if str(l.get('ref') or '').lower() == lo or l['id'] == lbl
                or l['id'].startswith(lbl + '-') or (not l.get('ref') and l['id'].startswith(lbl))]
    def skeys(st):
        return {norm(st.get(k)) for k in ('name', 'osm_name', 'name_ascii') if st.get(k)}
    def ride(line, sa, sb):
        T = [(skeys(s), s.get('first')) for s in line['stops']]
        best = None
        for i, (na, ta) in enumerate(T):
            if not (na & sa) or not ta: continue
            for j, (nb, tb) in enumerate(T):
                if j <= i or not (nb & sb) or not tb: continue
                d = _hm(tb) - _hm(ta)
                if d < 0: d += 24 * 60
                if best is None or d < best: best = d
        return best
    out, sus, lifts_xy = [], [], {L['n']: (L['p'][0], L['p'][1]) for L in lifts}
    for i, A in enumerate(groups):
        for B in groups[i + 1:]:
            best = None
            for lbl in sorted(set(A['lines']) & set(B['lines'])):      # sorted, so equal times always pick the same line
                for line in line_ids(lbl):
                    if line.get('status') == 'suspended': continue
                    r = ride(line, A['stops'], B['stops'])
                    r2 = ride(line, B['stops'], A['stops'])
                    rr = min(x for x in (r, r2) if x is not None) if (r is not None or r2 is not None) else None
                    if rr is None: continue
                    wait = (line.get('every_min') or cfg.get('busWaitDefaultMin', 40)) / 2
                    t = (rr + wait) * 60
                    if best is None or (round(t), line['name']) < best: best = (round(t), line['name'])
            if best:
                out.append(dict(a=A['lifts'][0], b=B['lifts'][0], kind='bus', t=best[0], line=best[1]))
            pa, pb = lifts_xy[A['lifts'][0]], lifts_xy[B['lifts'][0]]
            d = math.dist(pa, pb)
            if 150 < d <= cfg.get('walkLinkM', 1200):
                out.append(dict(a=A['lifts'][0], b=B['lifts'][0], kind='walk'))
    # suspended shuttles (e.g. Livigno Skilink): kept for the record, not routed
    for line in transport['lines']:
        if line.get('status') != 'suspended': continue
        names = set().union(*[skeys(s) for s in line['stops']]) if line['stops'] else set()
        gs = [g for g in groups if g['stops'] & names]
        for i, A in enumerate(gs):
            for B in gs[i + 1:]:
                sus.append(dict(a=A['lifts'][0], b=B['lifts'][0], kind='bus', line=line['name'], status='suspended'))
    return out, sus
