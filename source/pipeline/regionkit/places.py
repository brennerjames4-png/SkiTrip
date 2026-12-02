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
    h, m = s.split(':'); return int(h) * 60 + int(m)


def links(transport, lifts, cfg, log):
    """walk and bus links between lift bottom stations (roads.json links); suspended lines go to suspendedLinks"""
    by_no = {L['no']: L for L in lifts if L.get('no')}
    groups = []                                           # (lift names, stop name, lines)
    for a in transport.get('lift_access', []):
        names = [by_no[n]['n'] for n in re.split(r'[/,]\s*', str(a['lift'])) if n in by_no]
        if not names: log.append(('transport', 'lift', f"lift_access {a['lift']}: no such lift on the map")); continue
        stops = [s.strip() for s in a['stop'].split(';')]
        lines = [l.strip() for l in a['lines'].split(',')]
        groups.append(dict(lifts=names, stops=stops, lines=lines))
    def line_ids(lbl):
        return [l for l in transport['lines'] if l['id'] == lbl or l['id'].startswith(lbl + '-') or l['id'].startswith(lbl)]
    def ride(line, sa, sb):
        T = [(s['name'], s.get('first')) for s in line['stops']]
        best = None
        for i, (na, ta) in enumerate(T):
            if na not in sa or not ta: continue
            for j, (nb, tb) in enumerate(T):
                if j <= i or nb not in sb or not tb: continue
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
        names = [s['name'] for s in line['stops']]
        gs = [g for g in groups if set(g['stops']) & set(names)]
        for i, A in enumerate(gs):
            for B in gs[i + 1:]:
                sus.append(dict(a=A['lifts'][0], b=B['lifts'][0], kind='bus', line=line['name'], status='suspended'))
    return out, sus
