"""Slope grid for the Advanced Plus map overlay: slope angle band and aspect per cell, from the area's real terrain (the
same best open DTM per area as run_facts.py, GLO-30 where there is nothing better).

    python3 source/pipeline/slope_grid.py <slug> [--glo30] [--cell M] [--buffer M] [--out PATH]

Reads source/regions/<slug>/region.json and data.json (runs and lifts only, to know where the ski area is). Never reads
hm.txt: Campiglio's rendered terrain is reconstructed and fitted to run colours, so angles from it would be made up.
Writes source/regions/<slug>/slope.json (shipped under the catalogue's "extra" list, see assemble.py EXTRA_FILES).

Grid: square cells of CELL m in the app's map coordinates (x east, z south, metres from region.json origin with its kx/ky),
covering every cell within BUFFER m of a run or lift; other cells are "no data". Rows run north to south (z0 is the
northern edge, z grows south), columns west to east, like hm.txt.

Method per cell: heights are read from the DTM on a FINE m lattice (bilinear), lightly smoothed (Gaussian, SMOOTH m), and
the gradient (central differences) is averaged over the cell, so the angle is that of the plane through the cell's
~CELL m of slope (a few-metre window is too noisy; the average also takes out single trees and rocks in the data).
Where the best source has no data the GLO-30 heights fill in, shifted by the median offset between the two in that block.

Cell code (one byte):  255 = no data;  else band * 9 + aspect
  band   0 <30°, 1 30–35°, 2 35–40°, 3 >=40°   (BANDS)
  aspect 0..7 = N NE E SE S SW W NW (the direction the slope faces, downhill), 8 = flat (under FLAT_DEG: no aspect)
Stored row-major, run-length coded: pairs of bytes (count - 1, code), so a row of 40 equal cells costs 2 bytes; base64.

Heights: one Uint16 (metres, 0 = none) per block of HBLOCK x HBLOCK cells: the mean real-terrain height of the block's
cells, for the "flagged elevations" (bulletin bands are given to 100 m; the app interpolates between block centres).

Header fields: see `out` below (format, slug, cell, x0, z0, nx, nz, bands, aspects, codes, enc, src, approx, h...)."""
import sys, json, base64, math, pathlib, argparse, datetime
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from regionkit import SRC
from regionkit import terrain_src

CELL = 25.0              # m, cell size (GLO-30: GLO30_CELL)
GLO30_CELL = 30.0        # GLO-30's native spacing: finer cells would only repeat it
BUFFER = 800.0           # m around runs and lifts
FINE = 5.0               # m, the lattice heights are read on (GLO-30: 10)
SMOOTH = 10.0            # m, Gaussian sigma on the lattice (GLO-30: 15)
BANDS = [30, 35, 40]     # degrees: band 0 below 30, 1 30-35, 2 35-40, 3 40 and over
FLAT_DEG = 5.0           # below this a cell has no aspect (code 8): flat ground faces nowhere
HBLOCK = 4               # cells per height block side (100 m at 25 m cells)
CHUNK = 80               # cells per processing chunk side
NODATA = 255
COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']


def encode_rle(codes):
    """bytes -> (count-1, value) pairs, runs capped at 256"""
    a = np.asarray(codes, np.uint8).ravel()
    if not len(a): return b''
    br = np.flatnonzero(np.diff(a)) + 1
    starts = np.r_[0, br]; lens = np.diff(np.r_[starts, len(a)])
    out = bytearray()
    for s, n in zip(starts.tolist(), lens.tolist()):
        v = int(a[s])
        while n > 0:
            k = min(n, 256); out += bytes((k - 1, v)); n -= k
    return bytes(out)


def decode_rle(b, n):
    b = np.frombuffer(b, np.uint8)
    out = np.repeat(b[1::2], b[0::2].astype(np.int64) + 1)
    assert len(out) == n, f'RLE gives {len(out)} cells, header says {n}'
    return out


def polylines(data):
    for o in data['runs'] + data['lifts']:
        p = o.get('p') or []
        if p and isinstance(p[0], (int, float)): yield np.array(p, float).reshape(-1, 2)
        elif p: yield np.array([q[:2] for q in p], float)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('slug'); ap.add_argument('--glo30', action='store_true', help='GLO-30 only (skip the best source)')
    ap.add_argument('--cell', type=float); ap.add_argument('--buffer', type=float, default=BUFFER)
    ap.add_argument('--out', help='write here instead of the area folder')
    a = ap.parse_args()
    d = SRC / 'regions' / a.slug
    if not (d / 'region.json').is_file(): raise SystemExit(f'no area {a.slug}')
    reg = json.loads((d / 'region.json').read_text()); data = json.loads((d / 'data.json').read_text())
    o = reg['origin']; lat0, lon0 = o['lat'], o['lon']
    KX = reg.get('kx') or 111320 * math.cos(math.radians(lat0)); KY = reg.get('ky') or 111190
    ll = lambda x, z: (lat0 - z / KY, lon0 + x / KX)

    glo = terrain_src.Glo30(reg['bbox'])
    best = None
    if not a.glo30 and a.slug in terrain_src.BEST:
        best = terrain_src.BEST[a.slug]()
    src = best or glo
    cell = a.cell or (GLO30_CELL if best is None else CELL)
    fine = FINE if best is not None else 10.0
    smooth = SMOOTH if best is not None else 15.0
    per = int(round(cell / fine)); assert abs(per * fine - cell) < 1e-6, 'cell must be a whole number of fine steps'

    # ---- the grid: every cell within BUFFER of a run or lift, inside the app's terrain box ----
    P = np.concatenate(list(polylines(data)))
    g = data['grid']; tx0, tx1, tz0, tz1 = g['x0'], g['x1'], -g['y1'], -g['y0']     # terrain box in x / z
    x0 = max(tx0, math.floor((P[:, 0].min() - a.buffer) / cell) * cell)
    z0 = max(tz0, math.floor((P[:, 1].min() - a.buffer) / cell) * cell)
    x1 = min(tx1, math.ceil((P[:, 0].max() + a.buffer) / cell) * cell)
    z1 = min(tz1, math.ceil((P[:, 1].max() + a.buffer) / cell) * cell)
    x0 = math.ceil(x0 / cell) * cell; z0 = math.ceil(z0 / cell) * cell        # stay inside the terrain box
    nx = int((x1 - x0) // cell); nz = int((z1 - z0) // cell)
    occ = np.zeros((nz, nx), bool)
    for L in polylines(data):
        for (ax, az), (bx, bz) in zip(L[:-1], L[1:]):
            n = max(1, int(math.hypot(bx - ax, bz - az) / (cell / 3)))
            t = np.linspace(0, 1, n + 1)
            i = ((ax + (bx - ax) * t - x0) // cell).astype(int); j = ((az + (bz - az) * t - z0) // cell).astype(int)
            k = (i >= 0) & (i < nx) & (j >= 0) & (j < nz); occ[j[k], i[k]] = True
    mask = distance_transform_edt(~occ, sampling=cell) <= a.buffer
    print(f'{a.slug}: grid {nx} x {nz} cells of {cell:g} m, {mask.sum()} within {a.buffer:g} m of a run or lift; source {src.id}',
          file=sys.stderr)

    # ---- per chunk: lattice heights, smoothing, gradient averaged per cell ----
    codes = np.full((nz, nx), NODATA, np.uint8)
    slope = np.full((nz, nx), np.nan, np.float32); aspd = np.full((nz, nx), np.nan, np.float32)
    hcell = np.full((nz, nx), np.nan, np.float32)
    marg = int(math.ceil(4 * smooth / fine)) + 2         # lattice steps of margin around a chunk
    filled = total = 0
    for cj in range(0, nz, CHUNK):
        for ci in range(0, nx, CHUNK):
            m = mask[cj:cj + CHUNK, ci:ci + CHUNK]
            if not m.any(): continue
            h_, w_ = m.shape
            # lattice: centres of fine pixels, per cells per side, plus the margin
            ii = np.arange(-marg, w_ * per + marg); jj = np.arange(-marg, h_ * per + marg)
            xs = x0 + ci * cell + (ii + .5) * fine; zs = z0 + cj * cell + (jj + .5) * fine
            X, Z = np.meshgrid(xs, zs)
            la, lo = ll(X.ravel(), Z.ravel())
            H = src.sample(la, lo).reshape(X.shape) if src is not glo else glo.sample(la, lo).reshape(X.shape)
            bad = ~np.isfinite(H)
            if bad.any():
                Hg = glo.sample(la, lo).reshape(X.shape)
                off = np.nanmedian(H[~bad] - Hg[~bad]) if (~bad).sum() > 100 else 0.0
                inner = bad[marg:-marg, marg:-marg].reshape(h_, per, w_, per).any(axis=(1, 3)) & m
                filled += int(inner.sum())
                H = np.where(bad, Hg + off, H)
            total += int(m.sum())
            Hs = gaussian_filter(H, smooth / fine, mode='nearest')
            dzdz, dzdx = np.gradient(Hs, fine)               # rows go south (+z), columns east (+x)
            dzdx = dzdx[marg:-marg, marg:-marg].reshape(h_, per, w_, per).mean(axis=(1, 3))
            dzdz = dzdz[marg:-marg, marg:-marg].reshape(h_, per, w_, per).mean(axis=(1, 3))
            hm = Hs[marg:-marg, marg:-marg].reshape(h_, per, w_, per).mean(axis=(1, 3))
            s = np.degrees(np.arctan(np.hypot(dzdx, dzdz)))
            # downhill direction: -gradient. East component -dzdx, north component +dzdz (north is -z)
            asp = (np.degrees(np.arctan2(-dzdx, dzdz)) + 360) % 360
            band = np.digitize(s, BANDS)                      # 0..3
            oc = np.where(s < FLAT_DEG, 8, ((asp + 22.5) // 45).astype(int) % 8)
            c = (band * 9 + oc).astype(np.uint8)
            sl = (slice(cj, cj + h_), slice(ci, ci + w_))
            codes[sl] = np.where(m, c, NODATA); slope[sl] = np.where(m, s, np.nan); aspd[sl] = np.where(m, asp, np.nan)
            hcell[sl] = np.where(m, hm, np.nan)
            for part in getattr(src, 'parts', [src]):                       # keep memory bounded on big areas
                if hasattr(part, 'mem') and len(part.mem) > 24: part.mem.clear()
    print(f'  {getattr(src, "fetched", 0)} tiles fetched; {filled} cells partly filled from GLO-30', file=sys.stderr)

    # ---- heights per block ----
    hb_x, hb_z = -(-nx // HBLOCK), -(-nz // HBLOCK)
    pad = np.full((hb_z * HBLOCK, hb_x * HBLOCK), np.nan, np.float32); pad[:nz, :nx] = hcell
    q = pad.reshape(hb_z, HBLOCK, hb_x, HBLOCK); cnt = np.isfinite(q).sum(axis=(1, 3))
    blk = np.where(cnt > 0, np.nansum(q, axis=(1, 3)) / np.maximum(cnt, 1), np.nan)
    hq = np.where(np.isfinite(blk), np.clip(np.round(blk), 1, 65535), 0).astype('<u2')

    rle = encode_rle(codes)
    assert np.array_equal(decode_rle(rle, nx * nz), codes.ravel())
    meta = dict(src.meta)
    srcs = {src.id: meta}
    if filled: srcs['glo30'] = glo.meta
    used = codes[codes != NODATA]
    out = {'format': 1, 'slug': a.slug, 'made': datetime.date.today().isoformat(),
           'cell': cell, 'x0': round(x0, 2), 'z0': round(z0, 2), 'nx': nx, 'nz': nz,
           'bands': BANDS, 'aspects': COMPASS, 'flatDeg': FLAT_DEG,
           'codes': 'band*9+aspect; band 0 <30, 1 30-35, 2 35-40, 3 >=40 degrees; aspect 0-7 N..NW (downhill), 8 flat; 255 no data',
           'enc': 'rle1', 'cells': base64.b64encode(rle).decode(),
           'h': {'block': HBLOCK, 'nx': hb_x, 'nz': hb_z, 'unit': 'm', 'none': 0, 'enc': 'u16le',
                 'data': base64.b64encode(hq.tobytes()).decode()},
           'src': src.id, 'approx': bool(meta.get('approx')), 'sources': srcs,
           'method': {'buffer_m': a.buffer, 'fine_m': fine, 'smooth_m': smooth,
                      'angle': f'Gaussian sigma {smooth:g} m on a {fine:g} m lattice, gradient averaged over the {cell:g} m cell',
                      'filled_from_glo30': filled},
           'stats': {'cells': int(len(used)), 'band': [int(((used // 9) == b).sum()) for b in range(4)]}}
    dest = pathlib.Path(a.out) if a.out else d / 'slope.json'
    dest.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    raw = nx * nz
    print(f'wrote {dest} ({dest.stat().st_size // 1024} KB; {raw} cells, RLE {len(rle)} bytes = {len(rle) / raw:.2f} per cell); '
          f'bands {out["stats"]["band"]}', file=sys.stderr)
    np.savez_compressed(SRC / '.cache' / f'slope_{a.slug}.npz', slope=slope, asp=aspd, h=hcell, x0=x0, z0=z0, cell=cell)


if __name__ == '__main__':
    main()
