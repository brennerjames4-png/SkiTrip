"""Village boxes for build.json from OSM building centres (Builder check; prints the boxes, writes nothing).
    python3 source/regions/skicircus-saalbach/checks/village_boxes.py
One Overpass query for every building centre in the map box (cached in source/.cache/osm/skicircus-saalbach-probe-bld-*).
Per village: the buildings within a radius of an anchor (the OSM place node, or the main lift's valley station where the
village's ski base lies apart from its centre), or inside a hand window for Leogang (one long village along the valley from
Hütten to Rosental); box = 2nd-98th percentile of their lat and lon, padded 60 m. After SkiWelt's boxes (3 Dec 2026)."""
import sys, json, pathlib, math
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / 'pipeline'))
from regionkit.fetch import overpass
reg = json.loads((HERE.parent / 'region.json').read_text()); bb = reg['bbox']
q = f'[out:json][timeout:240][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];way["building"];out center qt;'
d, m = overpass(q, 'skicircus-saalbach-probe-bld')
P = [(e['center']['lat'], e['center']['lon']) for e in d['elements'] if 'center' in e]
KY, KX = 111320.0, 111320.0 * math.cos(math.radians(47.42))
V = [  # name, anchor (lat, lon) and radius m, or window (s, w, n, e); why
    ('Saalbach', (47.3915, 12.6364), 900, None, 'OSM place node 240047212'),
    ('Hinterglemm', (47.3770, 12.5950), 1100, None, 'between OSM place node 240128646 and the valley stations of B1, A3, A9, D1'),
    ('Vorderglemm', (47.3794, 12.6780), 450, None, 'OSM place node 3936220998 (hamlet; I1 Schönleitenbahn valley station)'),
    ('Viehhofen', (47.3663, 12.7358), 700, None, 'OSM place node 240092353'),
    ('Leogang', None, None, (47.428, 12.703, 47.450, 12.775), 'window along the valley: Hütten (L1 Asitzbahn), Steinberg (L3), the centre (L12 Schanteilift) and Rosental'),
    ('Fieberbrunn', (47.4720, 12.5480), 1000, None, 'between OSM place node 240094901 and the F1/F3 valley stations'),
]
def pct(xs, p):
    xs = sorted(xs); i = (len(xs) - 1) * p; a = int(i); b = min(a + 1, len(xs) - 1)
    return xs[a] + (xs[b] - xs[a]) * (i - a)
out = []
for n, a, r, win, why in V:
    if win: S = [p for p in P if win[0] <= p[0] <= win[2] and win[1] <= p[1] <= win[3]]
    else: S = [p for p in P if math.hypot((p[0] - a[0]) * KY, (p[1] - a[1]) * KX) <= r]
    pad_la, pad_lo = 60 / KY, 60 / KX
    box = [round(pct([p[0] for p in S], .02) - pad_la, 4), round(pct([p[1] for p in S], .02) - pad_lo, 4),
           round(pct([p[0] for p in S], .98) + pad_la, 4), round(pct([p[1] for p in S], .98) + pad_lo, 4)]
    out.append({'n': n, 'box': box})
    print(f'{n}: {len(S)} buildings, box {box} ({(box[2]-box[0])*KY:.0f} x {(box[3]-box[1])*KX:.0f} m); {why}')
print(json.dumps(out, ensure_ascii=False))
