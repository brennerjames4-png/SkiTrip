"""Forests from ESA WorldCover 2021 v200 (10 m, class 10 = tree cover), read as windows straight from the AWS COGs (no
sign-in) and cached as .npy. Output: tree-cover fraction per terrain-grid node (Uint8, 0-255), same grid and row order as
hm.txt. No altitude rule: the forest is where the satellite map says it is."""
import math, hashlib
import numpy as np
from scipy.ndimage import uniform_filter, map_coordinates
from . import CACHE

URL = '/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{t}_Map.tif'
ATTRIBUTION = '© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium'
RES = 1 / 12000          # 0.3 arc-second


def tile(lat, lon):
    la, lo = math.floor(lat / 3) * 3, math.floor(lon / 3) * 3
    return f"{'N' if la >= 0 else 'S'}{abs(la):02d}{'E' if lo >= 0 else 'W'}{abs(lo):03d}"


def tree_mask(s, w, n, e):
    """boolean tree-cover mask over the box (row 0 north), plus its north-west corner"""
    key = hashlib.sha1(f'{s:.4f},{w:.4f},{n:.4f},{e:.4f}'.encode()).hexdigest()[:10]
    p = CACHE / 'worldcover' / f'trees-{key}.npy'
    lat_n, lon_w = math.ceil(n / RES) * RES, math.floor(w / RES) * RES
    if p.exists():
        return np.load(p), lat_n, lon_w
    import rasterio
    from rasterio.windows import from_bounds
    rows = int(round((lat_n - math.floor(s / RES) * RES) / RES)); cols = int(round((math.ceil(e / RES) * RES - lon_w) / RES))
    M = np.zeros((rows, cols), bool)
    tiles = {tile(la, lo) for la in (s, n) for lo in (w, e)}
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', AWS_NO_SIGN_REQUEST='YES'):
        for t in sorted(tiles):
            with rasterio.open(URL.format(t=t)) as ds:
                b = ds.bounds
                ts, tw, tn, te = max(s, b.bottom), max(w, b.left), min(n, b.top), min(e, b.right)
                if ts >= tn or tw >= te: continue
                win = from_bounds(tw, ts, te, tn, ds.transform).round_offsets().round_lengths()
                a = ds.read(1, window=win) == 10
                tr = ds.window_transform(win)
                r0 = int(round((lat_n - tr.f) / RES)); c0 = int(round((tr.c - lon_w) / RES))
                ra, ca = max(0, -r0), max(0, -c0); r0, c0 = max(0, r0), max(0, c0)
                rr, cc = min(a.shape[0] - ra, rows - r0), min(a.shape[1] - ca, cols - c0)
                M[r0:r0 + rr, c0:c0 + cc] |= a[ra:ra + rr, ca:ca + cc]
    p.parent.mkdir(parents=True, exist_ok=True)
    np.save(p, M)
    return M, lat_n, lon_w


def forest_grid(fr, bbox):
    """tree-cover fraction (0-1) at each grid node, averaged over one grid cell"""
    M, lat_n, lon_w = tree_mask(bbox['s'] - .005, bbox['w'] - .005, bbox['n'] + .005, bbox['e'] + .005)
    ky = max(1, int(round(fr.step / (RES * fr.ky)))); kx = max(1, int(round(fr.step / (RES * fr.kx))))
    F = uniform_filter(M.astype(np.float32), (ky, kx))
    lat, lon = fr.grid_ll()
    r = (lat_n - lat.ravel()) / RES - 0.5; c = (lon.ravel() - lon_w) / RES - 0.5
    return map_coordinates(F, [r, c], order=1, mode='nearest').reshape(fr.ny, fr.nx)
