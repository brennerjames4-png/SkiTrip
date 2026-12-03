"""Run facts: real-terrain numbers for every run of one ski area.

    python3 source/pipeline/run_facts.py <slug> [--glo30] [--check]

Reads source/regions/<slug>/: region.json, data.json (the runs, as the app draws them) and hm.txt (the app's terrain, used
only for sun and shade so the file agrees with the map). Writes source/regions/<slug>/run_facts.json and, with --check (or
always, when research/gradients.json exists), prints the spot-check against published gradients as a Markdown table.

Per run (data.json runs[i], same order; `n` repeats the name so the app can tell a stale file):
  avg      % : total descent ÷ horizontal length (the tan of the mean slope, not the sine), from the smoothed profile;
             on a line that only goes down this is simply drop ÷ length
  max      % : steepest 20 m (horizontal) window (absolute height change, so a line that climbs back out of a deep
             hollow still counts its slopes)
  pitch50  % : steepest 50 m window, the same way
  asp      [compass label, degrees]: the direction the slope faces (downhill fall line of the terrain), length-weighted
  zTop, zBot : metres, highest and lowest point of the run (its start and end unless the line climbs on the way)
  len      m : horizontal length of the line
  sun      {"01-15": [10 values], "03-15": [...]}: % of the run in sun for each hour 08..17 local time (mean of hh:00,
             hh:20 and hh:40), with terrain shadows, from the app's own sunPos / lit / terrain (hm.txt)
  fit      [level, reason]: beginner / intermediate / advanced / advanced_plus (bands below, on pitch50; colour can only make it harder)
  src      terrain source id (see "src" at the top level; glo30 = approximate)

Method: the line is resampled every 5 m, heights are read bilinearly from the source DTM, then lightly smoothed (Gaussian,
SMOOTH_M along the line) to take out DTM noise and the odd sideways wobble of the mapped line across a piste edge."""
import sys, json, base64, math, pathlib, argparse, datetime, re, unicodedata
import numpy as np
from scipy.ndimage import gaussian_filter1d
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from regionkit import SRC
from regionkit import terrain_src

# ---- level bands (owner decision 3 Dec 2026: judge level on the steepest 50 m; the same rule as DayPlan.levelFit in
# source/app/dayplan.js, which the Day Planner uses; tests/dayplan checks the two agree on every run) ----
#   beginner      pitch50 <= BEGINNER_PITCH50 and a green / blue / ski path (never red, black or ski route)
#   intermediate  pitch50 <= INTERMEDIATE_PITCH50 and not black or ski route
#   advanced      any other on-piste run;  advanced_plus: resort-marked ski routes (U)
BEGINNER_PITCH50 = 22    # % steepest 50 m
INTERMEDIATE_PITCH50 = 35  # % steepest 50 m
# GLO-30 smooths short pitches (30 m cells) so its pitches read low: on GLO-30 runs a beginner fit needs this much margin
GLO30_MARGIN = 5         # points taken off the beginner limit for glo30 runs (the safe direction; not the intermediate one)
# kept for the colour-disagreement report only (steepest 20 m), no longer part of the level fit
REPORT_BEGINNER_MAX = 25
REPORT_INTERMEDIATE_MAX = 40
# colour floor: a run is never easier than its colour says
COLOUR_FLOOR = {'G': 'beginner', 'B': 'beginner', 'S': 'beginner', 'R': 'intermediate', 'P': 'intermediate',
                'K': 'advanced', 'U': 'advanced_plus'}
LEVELS = ['beginner', 'intermediate', 'advanced', 'advanced_plus']
BANDS = {'window_m': 50, 'beginner_pitch50': BEGINNER_PITCH50, 'intermediate_pitch50': INTERMEDIATE_PITCH50, 'glo30_margin': GLO30_MARGIN,
         'glo30_margin_applies_to': ['beginner'], 'colour': 'beginner only green/blue/ski path; intermediate never black or ski route; ski routes advanced_plus'}
COLOUR_NAME = {'G': 'green', 'B': 'blue', 'S': 'ski path', 'R': 'red', 'P': 'snowpark', 'K': 'black', 'U': 'ski route'}
# ---- sampling ----
STEP = 5.0               # m between samples along a run
SMOOTH_M = 7.5           # Gaussian sigma along the line, m
FILL_HOLLOWS = True
# Hollows the line crosses are bridged only when they look like a gully crossing or a bank, not a real dip of the piste:
# up to FILL_ANY_DEPTH m deep always, up to FILL_GULLY_DEPTH m deep when no longer than FILL_GULLY_LEN m. A deeper or
# longer hollow is real (a snowpark or a run that goes down and climbs back out): the line is kept as it is, so it is not
# flattened to 0% (Verifier S1).
FILL_ANY_DEPTH = 10.0
FILL_GULLY_DEPTH = 40.0
FILL_GULLY_LEN = 150.0
CORRIDOR_M = 10.0        # heights are the median across the line over ±CORRIDOR_M (5 m steps): a mapped line that runs along a
                         # piste edge or a bank would otherwise pick up the bank's steepness
WIN_MAX, WIN_PITCH = 20, 50
ASPECT_D = {'glo30': 30.0}   # half-spacing (m) of the cross-slope difference used for aspect; default below
ASPECT_D_DEFAULT = 10.0
SUN_DATES = ['01-15', '03-15']
SUN_HOURS = list(range(8, 18))
SUN_MINUTES = [0, 20, 40]
SUN_SEASON_YEAR = {'01': 2027, '03': 2027}   # the 2026/27 season; a year either way moves the sun by a few seconds of arc
SUN_SPACING = 20.0       # m between the points tested for shade (the app tests every 5th rendered point, about 100 m)


def area_paths(slug):
    d = SRC / 'regions' / slug
    if not (d / 'region.json').is_file(): raise SystemExit(f'no area {slug}')
    return d


class AppTerrain:
    """hm.txt exactly as the app decodes it (phones: no upsampling), with the app's triangle interpolation (hAt)."""
    def __init__(self, reg, data, hm_text):
        g = data['grid']; self.g = g
        q = np.frombuffer(base64.b64decode(hm_text.strip()), dtype='<u2').astype(np.float64)
        self.H = (q / 10 + reg['hBase']).reshape(g['ny'], g['nx'])
        self.NX, self.NY = g['nx'], g['ny']
        self.DX = (g['x1'] - g['x0']) / (self.NX - 1); self.DZ = (g['y1'] - g['y0']) / (self.NY - 1)
        self.top = float(self.H.max())

    def at(self, x, z):
        g = self.g
        gx = np.clip((x - g['x0']) / self.DX, 0, self.NX - 1.0001); gy = np.clip((g['y1'] + z) / self.DZ, 0, self.NY - 1.0001)
        i = gx.astype(int); j = gy.astype(int); fx = gx - i; fy = gy - j
        H = self.H
        a = H[j, i]; b = H[j, i + 1]; c = H[j + 1, i]; d = H[j + 1, i + 1]
        lo = fx + fy <= 1
        return np.where(lo, a + (b - a) * fx + (c - a) * fy, d + (c - d) * (1 - fx) + (b - d) * (1 - fy))

    def inside(self, x, z):
        g = self.g
        return (x > g['x0'] + 30) & (x < g['x1'] - 30) & (-z > g['y0'] + 30) & (-z < g['y1'] - 30)


def sun_pos(ms, lat, lon):
    """port of the app's sunPos(ms): altitude and azimuth (radians, azimuth from north, clockwise)"""
    rad = math.pi / 180
    d = ms / 864e5 - 10957.5
    g = (357.529 + .98560028 * d) * rad; q = 280.459 + .98564736 * d
    L = (q + 1.915 * math.sin(g) + .02 * math.sin(2 * g)) * rad; e = (23.439 - 3.6e-7 * d) * rad
    ra = math.atan2(math.cos(e) * math.sin(L), math.cos(L)); dec = math.asin(math.sin(e) * math.sin(L))
    gm = ((18.697374558 + 24.06570982441908 * d) % 24 + 24) % 24
    ha = (gm * 15 + lon) * rad - ra; la = lat * rad
    alt = math.asin(math.sin(la) * math.sin(dec) + math.cos(la) * math.cos(dec) * math.cos(ha))
    az = math.atan2(-math.sin(ha), math.tan(dec) * math.cos(la) - math.sin(la) * math.cos(ha))
    return alt, (az + 2 * math.pi) % (2 * math.pi)


def lit_many(T, x, z, y, alt, az):
    """vectorised port of the app's lit(x, z, y, d): march toward the sun (25 m first, then 20 / 45 / 90 m steps) and
    test the terrain. The app stops at a fixed 3,300 m ceiling; here the ceiling is the area's highest point, which is
    the same for areas below 3,300 m and correct for the higher French ones."""
    n = len(x)
    if math.sin(alt) <= .005: return np.zeros(n, bool)
    ux, uz = math.sin(az), -math.cos(az); tn = math.tan(alt)
    out = np.ones(n, bool); act = np.arange(n); s = 25.0
    while s < 20000 and len(act):
        px = x[act] + ux * s; pz = z[act] + uz * s; ry = y[act] + tn * s
        go = T.inside(px, pz) & (ry <= T.top)
        act = act[go]; px, pz, ry = px[go], pz[go], ry[go]
        if not len(act): break
        hit = T.at(px, pz) > ry
        out[act[hit]] = False; act = act[~hit]
        s += 20 if s < 400 else 45 if s < 2000 else 90
    return out


def local_ms(tz, y, mo, d, h, mi):
    from zoneinfo import ZoneInfo
    return datetime.datetime(y, mo, d, h, mi, tzinfo=ZoneInfo(tz)).timestamp() * 1000


def resample(P, step):
    """points every `step` m along polyline P (n x 2), both ends kept; returns points and cumulative distance"""
    seg = np.hypot(*np.diff(P, axis=0).T); keep = np.r_[True, seg > 1e-6]; P = P[keep]
    if len(P) < 2: return P, np.zeros(len(P))
    c = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    L = c[-1]; n = max(2, int(math.floor(L / step)) + 1)
    s = np.linspace(0, L, n) if L / step < 1 else np.r_[np.arange(0, L, step), L]
    if len(s) > 2 and s[-1] - s[-2] < 1e-6: s = s[:-1]
    return np.c_[np.interp(s, c, P[:, 0]), np.interp(s, c, P[:, 1])], s


def steepest(h, s, win):
    """steepest gradient (%) over windows of `win` m horizontal (the whole run if shorter). The height change is taken
    either way: on a line that only goes down (nearly every run, after fill_hollows) that is the same as downhill only."""
    if s[-1] <= win: return max(0.0, (h.max() - h.min()) / max(s[-1], 1) * 100)
    j = np.searchsorted(s, s + win)            # first sample at least `win` further on
    ok = j < len(s)
    i = np.nonzero(ok)[0]; j = j[ok]
    return float(max(0.0, (np.abs(h[i] - h[j]) / (s[j] - s[i])).max() * 100))


def descent(h):
    """total height lost along the line, m (= drop when the line only goes down)"""
    return float(np.clip(-np.diff(h), 0, None).sum()) if len(h) > 1 else 0.0


def fill_hollows(h, s):
    """Bridge the hollows the line crosses (a stream bed, a road cut, the far side of a bank), the way a groomed piste
    does: a point is raised to the highest point still ahead of it. Without this a line that dips 20 m into a gully and
    climbs out reads as an 80-90% pitch. Only shallow or short hollows are bridged (FILL_*); a deep, long one is a real
    dip and stays."""
    f = np.maximum.accumulate(h[::-1])[::-1]
    d = f - h; hol = d > 0.01
    if not hol.any(): return h
    out = h.copy()
    e = np.flatnonzero(np.diff(np.r_[0, hol.astype(np.int8), 0]))
    for a, b in zip(e[::2], e[1::2]):                      # hollow = samples a..b-1
        depth = d[a:b].max(); length = s[min(b, len(s) - 1)] - s[max(a - 1, 0)]
        if depth <= FILL_ANY_DEPTH or (depth <= FILL_GULLY_DEPTH and length <= FILL_GULLY_LEN):
            out[a:b] = f[a:b]
    return out


COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']


def fit_of(colour, mx, p50, src):
    """[level, reason] from the steepest 50 m and the colour (mx, the steepest 20 m, is shown on the card but no longer
    decides the level). Colour only ever makes a run harder."""
    if colour == 'U': return 'advanced_plus', 'marked ski route: not groomed or patrolled like a piste'
    m = GLO30_MARGIN if src == 'glo30' else 0
    bp, ip = BEGINNER_PITCH50 - m, INTERMEDIATE_PITCH50
    if p50 <= bp:
        t, tr = 'beginner', f'gentle: steepest 50 m {p50:.0f}%'
    elif p50 <= ip:
        t, tr = 'intermediate', f'a 50 m pitch of {p50:.0f}%, over the {bp}% beginner limit'
    else:
        t, tr = 'advanced', f'a 50 m pitch of {p50:.0f}%, over the {ip}% intermediate limit'
    f = COLOUR_FLOOR.get(colour, 'beginner')
    if LEVELS.index(f) > LEVELS.index(t):
        return f, f'{COLOUR_NAME.get(colour, colour)} run (terrain alone: {tr})'
    return t, tr


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('slug'); ap.add_argument('--glo30', action='store_true', help='GLO-30 only (skip the best source)')
    ap.add_argument('--check', action='store_true'); ap.add_argument('--no-sun', action='store_true')
    ap.add_argument('--out', help='write here instead of the area folder')
    ap.add_argument('--smooth', type=float); ap.add_argument('--corridor', type=float)
    a = ap.parse_args()
    global SMOOTH_M, CORRIDOR_M
    if a.smooth is not None: SMOOTH_M = a.smooth
    if a.corridor is not None: CORRIDOR_M = a.corridor
    d = area_paths(a.slug)
    reg = json.loads((d / 'region.json').read_text()); data = json.loads((d / 'data.json').read_text())
    T = AppTerrain(reg, data, (d / 'hm.txt').read_text())
    o = reg['origin']; lat0, lon0 = o['lat'], o['lon']
    KX = reg.get('kx') or 111320 * math.cos(math.radians(lat0)); KY = reg.get('ky') or 111190
    ll = lambda x, z: (lat0 - z / KY, lon0 + x / KX)

    glo = terrain_src.Glo30(reg['bbox'])
    best = None
    if not a.glo30 and a.slug in terrain_src.BEST:
        try: best = terrain_src.BEST[a.slug]()
        except Exception as e: print(f'best source failed, GLO-30 only: {e}', file=sys.stderr)

    runs = data['runs']
    # every run's samples in one go per source
    pts, own = [], []
    for i, r in enumerate(runs):
        P = np.array(r['p'], float).reshape(-1, 2)
        q, s = resample(P, STEP)
        pts.append((q, s)); own.append(np.full(len(q), i))
    Q = np.concatenate([q for q, _ in pts]); OWN = np.concatenate(own)
    lat, lon = ll(Q[:, 0], Q[:, 1])

    # unit normal to the line at every sample (for the corridor)
    NRM = []
    for q, s in pts:
        if len(q) < 2: NRM.append(np.tile([1.0, 0.0], (len(q), 1))); continue
        t = np.gradient(q, axis=0); t /= np.maximum(np.hypot(*t.T), 1e-9)[:, None]
        NRM.append(np.c_[-t[:, 1], t[:, 0]])
    NRM = np.concatenate(NRM)
    offs = np.arange(-CORRIDOR_M, CORRIDOR_M + .1, 5.0) if CORRIDOR_M > 0 else np.array([0.0])

    def heights(src, d_asp):
        """corridor-median heights along the line, plus the four cross points for aspect (east/west/north/south at d_asp m)"""
        dx, dy = d_asp / KX, d_asp / KY
        cx = [Q[:, 0] + o * NRM[:, 0] for o in offs]; cz = [Q[:, 1] + o * NRM[:, 1] for o in offs]
        cla, clo = ll(np.concatenate(cx), np.concatenate(cz))
        la = np.concatenate([lat, lat, lat + dy, lat - dy, cla]); lo = np.concatenate([lon + dx, lon - dx, lon, lon, clo])
        h = src.sample(la, lo).reshape(4 + len(offs), -1)
        C = h[4:]
        mid = np.where(np.isfinite(C).all(axis=0), np.median(C, axis=0), np.nan)
        return np.vstack([mid[None], h[:4]])

    used = {}
    Hg = heights(glo, ASPECT_D.get('glo30', ASPECT_D_DEFAULT))
    Hb = None
    if best is not None:
        try:
            Hb = heights(best, ASPECT_D.get(best.id, ASPECT_D_DEFAULT))
            print(f'{best.id}: {best.fetched} tiles fetched', file=sys.stderr)
        except Exception as e:
            print(f'best source failed while sampling, GLO-30 only: {e}', file=sys.stderr); best = None

    # sun: points every SUN_SPACING m on the app's terrain (+3 m, like the app)
    sunpts = []
    for i, (q, s) in enumerate(pts):
        k = np.unique(np.r_[np.arange(0, len(q), max(1, int(round(SUN_SPACING / STEP)))), len(q) - 1]) if len(q) else np.array([], int)
        sunpts.append(q[k])
    SP = np.concatenate([p for p in sunpts]) if sunpts else np.zeros((0, 2))
    SOWN = np.concatenate([np.full(len(p), i) for i, p in enumerate(sunpts)])
    SY = T.at(SP[:, 0], SP[:, 1]) + 3
    sun = {}
    if not a.no_sun:
        cnt = np.bincount(SOWN, minlength=len(runs)).astype(float)
        for ds in SUN_DATES:
            mo, dd = map(int, ds.split('-')); yr = SUN_SEASON_YEAR[ds[:2]]
            rows = []
            for h in SUN_HOURS:
                acc = np.zeros(len(runs))
                for mi in SUN_MINUTES:
                    alt, az = sun_pos(local_ms(reg['tz'], yr, mo, dd, h, mi), lat0, lon0)
                    L = lit_many(T, SP[:, 0], SP[:, 1], SY, alt, az)
                    acc += np.bincount(SOWN, weights=L.astype(float), minlength=len(runs))
                rows.append(acc / len(SUN_MINUTES) / np.maximum(cnt, 1))
            sun[ds] = np.array(rows).T       # runs x hours
            print(f'sun {ds} done', file=sys.stderr)

    facts, ups, profiles = [], [], []
    off = 0
    for i, r in enumerate(runs):
        q, s = pts[i]; n = len(q); sl = slice(off, off + n); off += n
        src = 'glo30'; H = Hg[:, sl]
        if Hb is not None:
            hb = Hb[:, sl]
            if np.isfinite(hb).all(axis=0).mean() >= 0.95:
                src = best.id; H = np.where(np.isfinite(hb), hb, Hg[:, sl])
        used[src] = used.get(src, 0) + 1
        h = gaussian_filter1d(H[0], SMOOTH_M / STEP, mode='nearest') if n > 2 else H[0]
        if n >= 2 and h[0] < h[-1] - 2:          # drawn uphill: read it downhill
            ups.append(r.get('n') or i); h = h[::-1]; s = s[-1] - s[::-1]
        if FILL_HOLLOWS and n >= 2: h = fill_hollows(h, s)
        profiles.append((h, s))
        L = float(s[-1]) if n else 0.0
        avg = descent(h) / max(L, 1) * 100
        mx = steepest(h, s, WIN_MAX) if n >= 2 else 0.0
        p50 = steepest(h, s, WIN_PITCH) if n >= 2 else 0.0
        p50 = max(p50, avg)          # a window never reads gentler than the whole run (short runs: windows don't tile it)
        mx = max(mx, p50)
        da = ASPECT_D.get(src, ASPECT_D_DEFAULT)
        gx = (H[1] - H[2]) / (2 * da); gy = (H[3] - H[4]) / (2 * da)      # dh/deast, dh/dnorth
        sl_ = np.hypot(gx, gy); w = np.where(sl_ > 0.03, 1.0, 0.0)          # flat bits don't vote
        ex = (-gx / np.maximum(sl_, 1e-9) * w).sum(); ny_ = (-gy / np.maximum(sl_, 1e-9) * w).sum()
        if w.sum() == 0: ex, ny_ = -gx.sum(), -gy.sum()
        deg = (math.degrees(math.atan2(ex, ny_)) + 360) % 360
        asp = [COMPASS[int((deg + 22.5) // 45) % 8], int(round(deg)) % 360]
        lvl, why = fit_of(r["k"], round(mx, 1), round(p50, 1), src)   # the fit follows the numbers shown
        f = {'n': r.get('n') or '', 'avg': round(avg, 1), 'max': round(mx, 1), 'pitch50': round(p50, 1), 'asp': asp,
             'zTop': int(round(h.max())), 'zBot': int(round(h.min())), 'len': int(round(L)),
             'fit': [lvl, why], 'src': src}
        if sun: f['sun'] = {ds: [int(round(v * 100)) for v in sun[ds][i]] for ds in SUN_DATES}
        facts.append(f)

    srcs = {'glo30': glo.meta}
    if best is not None: srcs[best.id] = best.meta
    out = {'format': 1, 'slug': a.slug, 'runs': len(runs), 'made': datetime.date.today().isoformat(),
           'method': {'step_m': STEP, 'smooth_m': SMOOTH_M, 'avg': 'total descent / horizontal length (tan)',
                      'hollows': f'bridged when <= {FILL_ANY_DEPTH:g} m deep, or <= {FILL_GULLY_DEPTH:g} m deep and <= {FILL_GULLY_LEN:g} m long', 'max_window_m': WIN_MAX,
                      'pitch_window_m': WIN_PITCH, 'sun': 'share of the run in sun, hours 08-17 local (mean of hh:00, hh:20, hh:40), app terrain shadows',
                      'bands': BANDS},
           'src': {k: v for k, v in srcs.items() if k in used}, 'facts': facts}
    dest = pathlib.Path(a.out) if a.out else d / 'run_facts.json'
    dest.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print(f'wrote {dest} ({dest.stat().st_size // 1024} KB): {len(runs)} runs, sources {used}; drawn uphill: {len(ups)}', file=sys.stderr)
    if ups: print('  uphill:', ups[:20], file=sys.stderr)
    if a.check or (d / 'research/gradients.json').exists():
        global SHOW
        if a.check: SHOW = 10 ** 6
        print(check(a.slug, data, out, profiles))


# ---------- spot-check against research/gradients.json ----------
def norm(s):
    return unicodedata.normalize('NFD', str(s or '')).encode('ascii', 'ignore').decode().lower().strip()


def named_runs(data, facts):
    """group segments the way the app's run card does (same name, number and sub-area), with the app-style aggregate:
    total drop over total length, steepest of the segments"""
    g = {}
    for i, r in enumerate(data['runs']):
        if not r.get('n'): continue
        g.setdefault((norm(r['n']), str(r.get('no') or ''), norm(r['a'])), []).append(i)
    out = {}
    for k, ix in g.items():
        F = [facts[i] for i in ix]
        L = sum(f['len'] for f in F); drop = sum(max(0, f['zTop'] - f['zBot']) for f in F)
        out[k] = dict(ix=ix, len=L, avg=drop / max(L, 1) * 100, max=max(f['max'] for f in F), pitch50=max(f['pitch50'] for f in F),
                      zTop=max(f['zTop'] for f in F), zBot=min(f['zBot'] for f in F), src=sorted({f['src'] for f in F}),
                      k=data['runs'][ix[0]]['k'], fit=max((f['fit'][0] for f in F), key=LEVELS.index))
    return out


TOL = 5
RANGE_RE = re.compile(r'(\d{4}) ?(?:m )?(?:to|→|–|-) ?(\d{4})')


def part_stats(profiles, ix, top=None, bot=None):
    """avg (tan), steepest 20 m and steepest 100 m over the named run's segments, optionally only between two altitudes
    (a race course covers part of a run). Returns None when no segment reaches into the range."""
    L = drop = 0.0; m20 = m100 = 0.0; zt, zb = -1e9, 1e9
    for i in ix:
        h, s = profiles[i]
        if len(h) < 2: continue
        if top is not None:
            ins = np.nonzero((h <= top + 5) & (h >= bot - 5))[0]
            if len(ins) < 2: continue
            a, b = ins[0], ins[-1]; h, s = h[a:b + 1], s[a:b + 1] - s[a]
        if len(h) < 2: continue
        L += s[-1]; drop += descent(h); zt = max(zt, h.max()); zb = min(zb, h.min())
        m20 = max(m20, steepest(h, s, WIN_MAX)); m100 = max(m100, steepest(h, s, 100))
    if L < 20: return None
    return dict(avg=drop / L * 100, max=m20, p100=m100, len=L, zt=zt, zb=zb)


def check(slug, data, out, profiles):
    p = SRC / 'regions' / slug / 'research/gradients.json'
    if not p.exists(): return f'(no research/gradients.json for {slug})'
    rows = json.loads(p.read_text()); NR = named_runs(data, out['facts'])
    lines = ['| Run (app sub-area) | Colour | Published avg / max % | Compared over | Ours avg / max 20 m / max 100 m % | Diff avg | Diff max (20 m / 100 m) | Result | Terrain; note |',
             '|---|---|---|---|---|---|---|---|---|']
    npass = nchk = 0
    fmt = lambda v: '–' if v is None else f'{v:.0f}' if abs(v - round(v)) < .05 else f'{v:.1f}'
    sgn = lambda v: '–' if v is None else f'{v:+.1f}'
    for g in rows:
        m = g.get('match')
        if not m: continue
        pa, pm = g.get('avg_pct'), g.get('max_pct')
        if pa is None and pm is None: continue
        key = (norm(m['name']), str(m.get('no') or ''), norm(m['sub_area']))
        nr = NR.get(key)
        if nr is None:
            cand = [k for k in NR if k[0] == key[0] and k[2] == key[2]]
            nr = NR[cand[0]] if len(cand) == 1 else None
        name = f"{m['name']}{(' ' + str(m['no'])) if m.get('no') else ''} ({m['sub_area']})"
        if nr is None:
            lines.append(f"| {name} | {g.get('colour')} | {fmt(pa)} / {fmt(pm)} | | not found in data.json | | | skip | |"); continue
        note = g.get('note') or ''
        race = bool(re.search(r'homolog|FFS|World Cup|Wikipedia|course', note, re.I))
        rng = RANGE_RE.search(note) if race else None
        over = 'whole app run'
        st = None
        if rng:
            top, bot = sorted(map(float, rng.groups()), reverse=True)
            st = part_stats(profiles, nr['ix'], top, bot)
            if st: over = f'{top:.0f}–{bot:.0f} m (course)'
        if st is None: st = part_stats(profiles, nr['ix'])
        if st is None:
            lines.append(f"| {name} | {g.get('colour')} | {fmt(pa)} / {fmt(pm)} | | too short | | | skip | |"); continue
        # the published average may be drop / slope length (≈ sine): compare our tan and our sine and take the closer
        sin_avg = st['avg'] / math.sqrt(1 + (st['avg'] / 100) ** 2)
        da = None if pa is None else min(st['avg'] - pa, sin_avg - pa, key=abs)
        dm = None if pm is None else st['max'] - pm
        dm100 = None if pm is None else st['p100'] - pm
        # pass/fail is on the average where one is published (the one figure every source defines the same way, give or
        # take sine vs tan); a max-only row is judged on our 20 m max
        if da is not None: ok = abs(da) <= TOL
        else: ok = abs(dm) <= TOL
        res = 'pass' if ok else 'fail'
        if g.get('published', True) is False: res = 'derived, ' + res
        else: nchk += 1; npass += ok
        tag = 'race course' if race else ''
        if g.get('published', True) is False: tag = 'avg derived from official length / drop'
        lines.append(f"| {name} | {g.get('colour')} | {fmt(pa)} / {fmt(pm)} | {over} | {st['avg']:.1f} / {st['max']:.0f} / {st['p100']:.0f} | "
                     f"{sgn(da)} | {sgn(dm)} / {sgn(dm100)} | {res} | {', '.join(nr['src'])}{'; ' + tag if tag else ''} |")
    head = (f'Spot-check ({slug}): **{npass} of {nchk}** published figures within ±{TOL} points. Judged on the average where one '
            f'is published (ours as tan or sine, whichever is closer, since sources differ); max-only rows on our 20 m max. '
            f'Race-course rows are compared over the course\'s stated altitudes only.\n\n')
    return head + '\n'.join(lines) + '\n\n' + derived(slug, data, out, profiles) + disagreements(data, out)


def derived(slug, data, out, profiles):
    """second check where the lift company publishes length and top/bottom (research/runs_official.json): official
    drop ÷ official length against ours, and the top and bottom altitudes against ours. Not a published gradient."""
    p = SRC / 'regions' / slug / 'research/runs_official.json'
    if not p.exists(): return ''
    R = json.loads(p.read_text()); R = R.get('runs', R) if isinstance(R, dict) else R
    NR = named_runs(data, out['facts'])
    byname = {}
    for k in NR: byname.setdefault(k[0], []).append(k)
    lines = []; n = ok = 0
    for r in R:
        L = r.get('length_m'); top, bot = r.get('top_m'), r.get('bottom_m'); drop = r.get('drop_m')
        if drop is None and top is not None and bot is not None: drop = top - bot
        if not L or not drop: continue
        ks = byname.get(norm(r.get('name')), [])
        if len(ks) > 1: ks = [k for k in ks if k[2] == norm(r.get('sub_area'))] or ks
        if len(ks) != 1: continue
        st = part_stats(profiles, NR[ks[0]]['ix'])
        if st is None: continue
        pub = drop / L * 100
        sin_avg = st['avg'] / math.sqrt(1 + (st['avg'] / 100) ** 2)
        d = min(st['avg'] - pub, sin_avg - pub, key=abs)
        good = abs(d) <= TOL; n += 1; ok += good
        alt = f"{top}–{bot} / {st['zt']:.0f}–{st['zb']:.0f}" if top is not None else '–'
        lines.append(f"| {r.get('name')} ({r.get('sub_area')}) | {r.get('colour')} | {L} m, {drop} m | {pub:.1f} | {st['len']:.0f} m | {st['avg']:.1f} | {d:+.1f} | {alt} | {'pass' if good else 'fail'} |")
    if not lines: return ''
    return (f'Derived check ({slug}): **{ok} of {n}** runs whose official drop ÷ official length is within ±{TOL} points of ours '
            f'(official figures from research/runs_official.json; not a published gradient, and the official line can be longer '
            f'or shorter than the app\'s).\n\n| Run | Colour | Official length, drop | Official avg % | Our length | Our avg % | Diff | '
            f'Official top–bottom / ours (m) | Result |\n|---|---|---|---|---|---|---|---|---|\n' + '\n'.join(lines) + '\n\n')


SHOW = 30


def disagreements(data, out):
    """named runs whose steepness disagrees with their colour (PLAN §4 step 4)"""
    NR = named_runs(data, out['facts'])
    steep, easy = [], []
    for (n, no, a), v in sorted(NR.items(), key=lambda kv: -kv[1]['max']):
        r = data['runs'][v['ix'][0]]; nm = f"{r['n']}{(' ' + str(r['no'])) if r.get('no') else ''} ({r['a']})"
        if r['k'] in 'GBS' and (v['max'] > REPORT_BEGINNER_MAX + 5 or v['pitch50'] > BEGINNER_PITCH50 + 5):
            steep.append(f"| {nm} | {COLOUR_NAME[r['k']]} | {v['avg']:.0f} | {v['max']:.0f} | {v['pitch50']:.0f} | {', '.join(v['src'])} |")
        elif r['k'] == 'R' and v['max'] > REPORT_INTERMEDIATE_MAX + 5:
            steep.append(f"| {nm} | red | {v['avg']:.0f} | {v['max']:.0f} | {v['pitch50']:.0f} | {', '.join(v['src'])} |")
        elif r['k'] == 'K' and v['max'] < 30 and v['len'] > 200:
            easy.append(f"| {nm} | black | {v['avg']:.0f} | {v['max']:.0f} | {v['pitch50']:.0f} | {', '.join(v['src'])} |")
    h = '| Run | Colour | Avg % | Max % (20 m) | Pitch 50 m % | Terrain |\n|---|---|---|---|---|---|\n'
    s = (f'Steeper than the colour suggests (blue/green/path with max > {REPORT_BEGINNER_MAX + 5}% or pitch50 > {BEGINNER_PITCH50 + 5}%; '
         f'red with max > {REPORT_INTERMEDIATE_MAX + 5}%): {len(steep)} named runs' + (f', steepest {SHOW} shown (the full list: run_facts.py --check)' if len(steep) > SHOW else '') + '\n\n')
    s += (h + '\n'.join(steep[:SHOW]) + '\n\n') if steep else ''
    s += f'Gentler than the colour suggests (black, longer than 200 m, max under 30%): {len(easy)}\n\n'
    s += (h + '\n'.join(easy) + '\n') if easy else ''
    return s


if __name__ == '__main__':
    main()
