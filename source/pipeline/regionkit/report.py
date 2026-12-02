"""Validation report written into the region's NOTES.md (between build_region markers, so hand-written notes stay)."""
import math, re, unicodedata, heapq
from collections import Counter

START, END = '<!-- build_region:start -->', '<!-- build_region:end -->'


def _key(r, area_of):
    n = unicodedata.normalize('NFD', str(r['n'] or '')); n = re.sub(r'[̀-ͯ]', '', n).lower().strip()
    return (f"{area_of(r['a'])}|{r['no']}#" if r.get('no') else f"{r['a']}#") + n


def run_model(runs, ter, area_of):
    """the app's runLen (template.html) and runStats vert per run key, on the terrain grid"""
    pts3 = lambda r: [(r['p'][i], ter.at_xy(r['p'][i], -r['p'][i + 1]), r['p'][i + 1]) for i in range(0, len(r['p']), 2)]
    groups = {}
    for r in runs:
        if r['n']: groups.setdefault(_key(r, area_of), []).append(r)
    out = {}
    for key, set_ in groups.items():
        P, piece, starts, ends, adj = [], [], [], [], []
        for k, q in enumerate(set_):
            b = len(P); sp = pts3(q)
            for i, p in enumerate(sp):
                P.append(p); piece.append(k); adj.append([])
                if i: d = math.dist(p, sp[i - 1]); adj[b + i].append((b + i - 1, d)); adj[b + i - 1].append((b + i, d))
            starts.append(b); ends.append(b + len(sp) - 1)
        for i in range(len(P)):
            for j in range(i + 1, len(P)):
                if piece[i] != piece[j] and math.hypot(P[i][0] - P[j][0], P[i][2] - P[j][2]) < 30:
                    d = math.dist(P[i], P[j]); adj[i].append((j, d)); adj[j].append((i, d))
        comp = [-1] * len(P); comps = []
        for i in range(len(P)):
            if comp[i] >= 0: continue
            c = {i}; st = [i]; comp[i] = len(comps)
            while st:
                u = st.pop()
                for v, _ in adj[u]:
                    if comp[v] < 0: comp[v] = len(comps); c.add(v); st.append(v)
            comps.append(c)
        segs = []
        for c in comps:
            ks = [k for k in range(len(set_)) if starts[k] in c]
            if not ks: continue
            top, bot, longest = starts[ks[0]], ends[ks[0]], 0
            for k in ks:
                if P[starts[k]][1] > P[top][1]: top = starts[k]
                if P[ends[k]][1] < P[bot][1]: bot = ends[k]
                longest = max(longest, sum(math.dist(P[i], P[i + 1]) for i in range(starts[k], ends[k])))
            dist = {top: 0}; q = [(0, top)]; L = 0; done = set()
            while q:
                d, u = heapq.heappop(q)
                if u in done: continue
                done.add(u)
                if u == bot: L = d; break
                for v, w in adj[u]:
                    if d + w < dist.get(v, 1e18): dist[v] = d + w; heapq.heappush(q, (d + w, v))
            segs.append(dict(len=max(L, longest), top=top, bot=bot))
        segs = [s for s in segs if s['len'] > 0]; segs.sort(key=lambda s: -P[s['top']][1])
        L = 0
        for k, g in enumerate(segs):
            L += g['len']
            if k + 1 < len(segs):
                n = segs[k + 1]; gap = math.dist(P[g['bot']], P[n['top']])
                if gap < 350 and P[n['top']][1] <= P[g['bot']][1] + 15: L += gap
        tops = [pts3(q)[0][1] for q in set_]; bots = [pts3(q)[-1][1] for q in set_]
        plan = sum(math.hypot(P[i][0] - P[i + 1][0], P[i][2] - P[i + 1][2]) for k in range(len(set_)) for i in range(starts[k], ends[k]))
        out[key] = dict(len=L, vert=max(tops) - min(bots), top=max(tops), bot=min(bots), plan=plan, pieces=len(set_), name=set_[0]['n'], a=set_[0]['a'], no=set_[0].get('no'))
    return out


def pct(a, b):
    return (a - b) / b * 100 if b else float('nan')


def write_notes(path, title, sections):
    body = '\n\n'.join(sections)
    txt = path.read_text() if path.exists() else f'# {title}: region notes\n\n'
    block = f'{START}\n{body}\n{END}'
    if START in txt and END in txt:
        txt = txt[:txt.index(START)] + block + txt[txt.index(END) + len(END):]
    else:
        txt = txt.rstrip() + '\n\n' + block + '\n'
    path.write_text(txt)


def table(head, rows):
    out = ['| ' + ' | '.join(head) + ' |', '|' + '---|' * len(head)]
    out += ['| ' + ' | '.join('' if c is None else str(c) for c in r) + ' |' for r in rows]   # a missing value (no lift number) stays empty
    return '\n'.join(out)


def log_section(log):
    c = Counter((a, b) for a, b, _ in log)
    rows = []
    for (a, b), n in sorted(c.items()):
        rows.append(f'- **{a} / {b}** ({n})')
        rows += [f'  - {m}' for x, y, m in log if (x, y) == (a, b)]
    return '\n'.join(rows)
