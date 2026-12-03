"""80a Harmstätt measured on the map (Builder check, 3 Dec 2026).   python3 source/regions/skiwelt/checks/harmstaett.py
The feed gives Harmstätt 449 m long with a 700 m drop (impossible; flagged in the research). OSM has no way named Harmstätt;
its 80a line is one way, 'Hartkaiserbahn Talabfahrt' (OSM 155182818, red, ~1.7 km), ending in Ellmau at the Harmstätt
houses (64 m from Hotel Kaiserhof, Harmstätt 8). The feed's other 80a rows are Steilhang 1170 m and Speicherteich 630 m;
1170 + 449 = 1619 m is close to that way's length, so Harmstätt is read as its last 449 m. This measures the drop of the last
449 m of that way (along the line on the terrain) on the app's own 50 m grid (hm.txt). Result in checks/harmstaett.txt."""
import json, math, glob, base64, struct, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit.fetch import OSM
reg = json.loads((HERE / 'region.json').read_text()); D = json.loads((HERE / 'data.json').read_text()); G = D['grid']
raw = base64.b64decode((HERE / 'hm.txt').read_text().strip()); HM = struct.unpack(f'<{len(raw)//2}H', raw)
O = reg['origin']; KX = 111320 * math.cos(math.radians(O['lat'])); KY = 111190
DX = (G['x1'] - G['x0']) / (G['nx'] - 1); DZ = (G['y1'] - G['y0']) / (G['ny'] - 1)
def h(x, z):
    gx = min(max((x - G['x0']) / DX, 0), G['nx'] - 1.0001); gy = min(max((G['y1'] + z) / DZ, 0), G['ny'] - 1.0001)
    i, j = int(gx), int(gy); fx, fy = gx - i, gy - j; k = j * G['nx'] + i; v = lambda q: HM[q] / 10 + reg['hBase']
    return v(k) * (1 - fx) * (1 - fy) + v(k + 1) * fx * (1 - fy) + v(k + G['nx']) * (1 - fx) * fy + v(k + G['nx'] + 1) * fx * fy
osm = OSM(json.loads(open(glob.glob(str(HERE.parent.parent / '.cache/osm/skiwelt-ski-*.json'))[0]).read())['data'])
P = [((lo - O['lon']) * KX, -(la - O['lat']) * KY) for la, lo in osm.coords(osm.ways[155182818])]
if h(*P[0]) < h(*P[-1]): P = P[::-1]
# walk back from the bottom along the line on the terrain (3D length, as the feed's lengths are on the slope)
seg = lambda a, b: math.sqrt(math.dist(a, b) ** 2 + (h(*a) - h(*b)) ** 2)
tot = sum(seg(P[i], P[i + 1]) for i in range(len(P) - 1)); L, i, cut = 0, len(P) - 1, None
while i > 0:
    s = seg(P[i - 1], P[i])
    if L + s >= 449: f = (449 - L) / s; cut = (P[i] [0] + (P[i - 1][0] - P[i][0]) * f, P[i][1] + (P[i - 1][1] - P[i][1]) * f); break
    L += s; i -= 1
bot = P[-1]
out = (f"OSM 155182818 'Hartkaiserbahn Talabfahrt' (80a, red): {tot:.0f} m on the slope, {h(*P[0]):.0f} m to {h(*bot):.0f} m.\n"
       f"Its last 449 m (read as Harmstätt): from {h(*cut):.0f} m to {h(*bot):.0f} m, drop {h(*cut) - h(*bot):.0f} m (feed: 700 m).\n"
       f"The rest above ({tot - 449:.0f} m, {h(*P[0]) - h(*cut):.0f} m drop) against the feed's Steilhang 1170 m.\n")
(HERE / 'checks/harmstaett.txt').write_text(out); print(out)
