"""Terrain from Copernicus GLO-30 (AWS open data, no sign-in): 1° COG tiles, mosaicked over the bbox and sampled to the
frame's grid. A light Gaussian (about 0.4 grid steps) stops aliasing when the grid is coarser than 30 m. No profile fitting:
gradients come straight from the DEM. Encoded for the app as base64 Uint16 of (H - hBase) x 10."""
import base64, math
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from . import CACHE
from .fetch import download

URL = 'https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif'
ATTRIBUTION = ('produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 '
               'provided under COPERNICUS by the European Union and ESA; all rights reserved')   # dataspace.copernicus.eu COP-DEM page, notice for modified data


def tile_name(lat, lon):
    ns = 'N' if lat >= 0 else 'S'; ew = 'E' if lon >= 0 else 'W'
    return f'Copernicus_DSM_COG_10_{ns}{abs(lat):02d}_00_{ew}{abs(lon):03d}_00_DEM'


class DEM:
    """Raw 1-arc-second mosaic over a lat/lon box (with a margin), sampled bilinearly at pixel centres."""
    def __init__(self, s, w, n, e, margin=0.01):
        import rasterio
        from rasterio.windows import from_bounds
        s, w, n, e = s - margin, w - margin, n + margin, e + margin
        self.tiles = []
        res = 1 / 3600
        parts = []                              # (array, top lat, left lon) per tile window, on the tiles' shared pixel grid
        for la in range(math.floor(s), math.floor(n) + 1):
            for lo in range(math.floor(w), math.floor(e) + 1):
                nm = tile_name(la, lo)
                p = download(URL.format(n=nm), CACHE / 'dem' / f'{nm}.tif')
                self.tiles.append(nm)
                with rasterio.open(p) as ds:
                    assert abs(ds.res[0] - res) < 1e-9, f'{nm}: lon spacing {ds.res[0]} (tiles above 50° use a coarser one)'
                    ts, tw, tn, te = max(s, la), max(w, lo), min(n, la + 1), min(e, lo + 1)
                    win = from_bounds(tw, ts, te, tn, ds.transform).round_offsets().round_lengths()
                    t = ds.window_transform(win)
                    parts.append((ds.read(1, window=win).astype(np.float32), t.f, t.c))
        self.lat_n = max(f for _, f, _ in parts); self.lon_w = min(c for _, _, c in parts)
        rows = max(int(round((self.lat_n - f) / res)) + a.shape[0] for a, f, _ in parts)
        cols = max(int(round((c - self.lon_w) / res)) + a.shape[1] for a, _, c in parts)
        A = np.full((rows, cols), np.nan, np.float32)
        for a, f, c in parts:
            r0 = int(round((self.lat_n - f) / res)); c0 = int(round((c - self.lon_w) / res))
            A[r0:r0 + a.shape[0], c0:c0 + a.shape[1]] = a
        if np.isnan(A).any():
            raise RuntimeError(f'DEM mosaic has {int(np.isnan(A).sum())} empty pixels (tile missing or sea)')
        self.A, self.res = A, res

    def sample(self, lat, lon, A=None):
        A = self.A if A is None else A
        r = (self.lat_n - np.asarray(lat)) / self.res - 0.5
        c = (np.asarray(lon) - self.lon_w) / self.res - 0.5
        return map_coordinates(A, [r, c], order=1, mode='nearest')

    def grid(self, fr):
        """heights on the frame's grid (row 0 north)"""
        lat, lon = fr.grid_ll()
        sy = 0.4 * fr.step / (self.res * fr.ky); sx = 0.4 * fr.step / (self.res * fr.kx)
        A = gaussian_filter(self.A, (sy, sx)) if fr.step > 35 else self.A
        return self.sample(lat.ravel(), lon.ravel(), A).reshape(fr.ny, fr.nx).astype(np.float64)


def encode(H, hbase):
    lo, hi = float(H.min()), float(H.max())
    if lo < hbase or hi > hbase + 6553.5:
        raise ValueError(f'terrain {lo:.0f}-{hi:.0f} m does not fit Uint16 x 0.1 m from hBase {hbase} (covers {hbase}-{hbase + 6553} m)')
    q = np.round((H - hbase) * 10).astype('<u2')
    return base64.b64encode(q.tobytes()).decode()
