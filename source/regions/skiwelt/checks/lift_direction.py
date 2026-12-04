"""Lift direction and vertical check (Area Builder, read-only): every drawn lift in data.json against the official feed
values the converter left out (research/pack/research/lifts_official.json: lat_start/lon_start = the feed's start point,
drop_m = the feed's vertical). No official map is saved locally, so this is the direction check:
  - start: the feed's start point should lie near the drawn bottom station, not the top
  - drop: terrain top minus bottom (the app's heights) against the feed's vertical
The feed's start point is not always the bottom station: on three lifts with a clear rise (70 Muldenbahn, 96 Kaiserexpress,
110 Alpenrosenbahn I) it sits at the top. So it decides nothing on its own; lifts rising 40 m or more are oriented by the
terrain, flatter ones are listed for a check on the official map.
    python3 source/regions/skiwelt/checks/lift_direction.py  > checks/lift_direction.txt"""
import json, math, pathlib
HERE = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((HERE / 'data.json').read_text())
reg = json.loads((HERE / 'region.json').read_text())
P = {str(l['number']): l for l in json.loads((HERE / 'research/pack/research/lifts_official.json').read_text())['lifts']}
lat0, lon0 = reg['origin']['lat'], reg['origin']['lon']; KX = reg.get('kx') or 111320 * math.cos(math.radians(lat0)); KY = 111190
app = lambda la, lo: ((lo - lon0) * KX, -(la - lat0) * KY)
rows, flags = [], 0
for L in sorted(D['lifts'], key=lambda L: (len(str(L['no'])), str(L['no']))):
    o = P.get(str(L['no'])) or {}
    b, t = (L['p'][0], L['p'][1]), (L['p'][-2], L['p'][-1])
    dh = L['zt'] - L['zb']; od = o.get('drop_m')
    if o.get('lat_start') is not None:
        s = app(o['lat_start'], o['lon_start']); db, dt = math.dist(s, b), math.dist(s, t)
        start = 'bottom' if db < dt else 'TOP'
        st = f'{start} ({db:.0f} m from bottom, {dt:.0f} m from top)'
    else: start, st = None, 'no feed start point'
    f = []
    if start == 'TOP' and min(db, dt) < 400:
        f.append('feed start point at the drawn top; ' + ('rise is clear on the terrain, so the feed point is the top station' if abs(dh) >= 40
                 else 'flat lift: direction to check on the official map (OSM and terrain agree on the drawn way)'))
    if start is None or (start == 'bottom' and db > 400) or (start == 'TOP' and min(db, dt) >= 400):
        if abs(dh) < 25: f.append('flat lift, no usable feed start point: direction to check on the official map')
    if od is not None and abs(dh - od) > max(25, .15 * od): f.append(f'vertical off: terrain {dh} m vs feed {od} m')
    flags += bool(f)
    rows.append(f"| {L['no']} | {L['n']} | {L['t']} | {L['zb']}–{L['zt']} ({dh:+d}) | {od if od is not None else '—'} | {st} | {'; '.join(f) or 'ok'} |")
print(f'{len(D["lifts"])} drawn lifts; {flags} flagged.\n')
print('| No | Lift | Type | Terrain bottom–top (rise) | Feed vertical | Feed start point | Result |\n|---|---|---|---|---|---|---|')
print('\n'.join(rows))
