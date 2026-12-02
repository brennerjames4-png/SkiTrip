"""Terrain sources for run facts (run_facts.py): the best open DTM per area, fetched only around the runs and cached in
source/.cache/<source id>/. Every source samples heights (metres) at lat/lon points and returns NaN where it has no data,
so run_facts.py can fall back to Copernicus GLO-30 (dem.py) run by run.

  ign-rgealti   France: IGN RGE ALTI (1 m / 5 m DTM) through the Géoplateforme WMS-R, read at 2 m as float GeoTIFF tiles.
                Licence Ouverte / Open Licence 2.0 (Etalab). No key, no account.
  lombardia-dtm5  Lombardy: Regione Lombardia DTM 5x5 (ed. 2015) through the region's ArcGIS ImageServer
                (BaseMap/DTM5_RL_img, exportImage as float GeoTIFF). CC BY 4.0 (the dataset's RNDT record, see
                livigno/NOTES.md).
  pat-lidar2009 Trentino: Provincia autonoma di Trento LiDAR 2006/2009 DTM 2 m tiles (siatservices.provincia.tn.it,
                CC BY 3.0 IT). Fixed tiles: an index of their bounds is built once from the tile headers.
  glo30         Copernicus GLO-30 (30 m surface model), the fallback everywhere.

Nothing is sent but the tile requests themselves."""
import json, math, re, time, urllib.request
import numpy as np
from scipy.ndimage import map_coordinates
from . import CACHE
from .fetch import UA

UA_HDR = {'User-Agent': UA}


def _get(url, dest, tries=3):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + '.part')
    err = None
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA_HDR), timeout=180) as r, open(tmp, 'wb') as f:
                ct = r.headers.get('Content-Type', '')
                b = r.read()
                if 'xml' in ct or 'html' in ct or 'json' in ct: raise ValueError(f'{ct}: {b[:200]!r}')
                f.write(b)
            tmp.rename(dest); return dest
        except Exception as e:
            err = e; time.sleep(3 * (k + 1))
    raise RuntimeError(f'{url}: {err}')


def to_crs(epsg, lat, lon):
    from rasterio.crs import CRS
    from rasterio.warp import transform
    x, y = transform(CRS.from_epsg(4326), CRS.from_epsg(epsg), list(map(float, lon)), list(map(float, lat)))
    return np.array(x), np.array(y)


def _read(path):
    import rasterio
    with rasterio.open(path) as ds:
        a = ds.read(1).astype(np.float64); t = ds.transform; nd = ds.nodata
    a[(a < -1000) | (a > 9000)] = np.nan
    if nd is not None: a[a == nd] = np.nan
    return a, t


class GridTiles:
    """A WMS / ImageServer that serves any bbox: the plane is cut into fixed square tiles (tile_m) fetched with a margin of
    a few pixels, so bilinear sampling never needs a neighbour tile."""
    def __init__(self, sid, epsg, res, tile_m, url_fn):
        self.id, self.epsg, self.res, self.tile_m, self.url_fn = sid, epsg, res, tile_m, url_fn
        self.dir = CACHE / sid; self.mem = {}; self.fetched = 0

    def _tile(self, i, j):
        k = (i, j)
        if k in self.mem: return self.mem[k]
        m = 4 * self.res
        x0, y0 = i * self.tile_m - m, j * self.tile_m - m
        x1, y1 = x0 + self.tile_m + 2 * m, y0 + self.tile_m + 2 * m
        p = self.dir / f'{i}_{j}.tif'
        if not (p.exists() and p.stat().st_size > 0):
            n = int(round((x1 - x0) / self.res))
            _get(self.url_fn(x0, y0, x1, y1, n), p); self.fetched += 1
        self.mem[k] = _read(p)
        return self.mem[k]

    def sample(self, lat, lon):
        x, y = to_crs(self.epsg, lat, lon)
        out = np.full(len(x), np.nan)
        ti = np.floor(x / self.tile_m).astype(int); tj = np.floor(y / self.tile_m).astype(int)
        for i, j in set(zip(ti.tolist(), tj.tolist())):
            sel = (ti == i) & (tj == j)
            a, t = self._tile(i, j)
            c = (x[sel] - t.c) / t.a - 0.5; r = (y[sel] - t.f) / t.e - 0.5
            out[sel] = map_coordinates(a, [r, c], order=1, mode='nearest', cval=np.nan)
        return out


def ign_rgealti():
    def url(x0, y0, x1, y1, n):
        return ('https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap'
                '&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES=&CRS=EPSG:2154'
                f'&BBOX={x0},{y0},{x1},{y1}&WIDTH={n}&HEIGHT={n}&FORMAT=image/geotiff')
    s = GridTiles('ign-rgealti', 2154, 2.0, 2000.0, url)
    s.meta = dict(id='ign-rgealti', name='IGN RGE ALTI (DTM)', res='1 m product, read at 2 m', approx=False,
                  licence='Licence Ouverte / Open Licence 2.0 (Etalab)',
                  licence_url='https://www.etalab.gouv.fr/licence-ouverte-open-licence/',
                  attribution='Altitudes: IGN – RGE ALTI® (Géoplateforme, read Dec 2026), Licence Ouverte 2.0',
                  via='Géoplateforme WMS-R data.geopf.fr, layer ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES (float GeoTIFF, EPSG:2154)')
    return s


def lombardia_dtm5():
    def url(x0, y0, x1, y1, n):
        return ('https://www.cartografia.servizirl.it/arcgis2/rest/services/BaseMap/DTM5_RL_img/ImageServer/exportImage'
                f'?bbox={x0},{y0},{x1},{y1}&bboxSR=32632&imageSR=32632&size={n},{n}&format=tiff&pixelType=F32'
                '&noData=-9999&interpolation=RSP_BilinearInterpolation&f=image')
    s = GridTiles('lombardia-dtm5', 32632, 5.0, 5000.0, url)
    s.meta = dict(id='lombardia-dtm5', name='Regione Lombardia DTM 5x5 (ed. 2015)', res='5 m', approx=False,
                  licence='CC BY 4.0',
                  licence_url='https://creativecommons.org/licenses/by/4.0/',
                  record='https://data.europa.eu/data/datasets/r_lombar-dfc98d60-5f02-4a2b-8113-5ad24cc53a9c',
                  attribution='DTM 5x5 (ed. 2015): Regione Lombardia – Geoportale della Lombardia, CC BY 4.0 (gradients computed from it)',
                  via='ArcGIS ImageServer cartografia.servizirl.it BaseMap/DTM5_RL_img, exportImage (float GeoTIFF, EPSG:32632)')
    return s


class PatLidar:
    """Provincia autonoma di Trento LiDAR 2006/2009 DTM, 2 m tiles of 1010 x 1010 px (about 2 km) in UTM 32N. The folder has
    no tile index, so the bounds of every tile are read once from its header (HTTP range reads) and kept in index.json."""
    def __init__(self, folder='lidar_2009_pat_dtm_2mX2m'):
        self.BASE = f'https://siatservices.provincia.tn.it/idt/raster/{folder}/'
        self.id = 'pat-lidar2009'; self.epsg = 25832; self.dir = CACHE / self.id / folder; self.mem = {}; self.fetched = 0
        self.meta = dict(id='pat-lidar2009', name='Provincia autonoma di Trento LiDAR DTM (2006/2009 flights)', res='2 m', approx=False,
                         licence='CC BY 3.0 IT', licence_url='https://creativecommons.org/licenses/by/3.0/it/',
                         attribution='DTM: Provincia autonoma di Trento – Ufficio Sistemi Informativi – Servizio autorizzazioni e valutazioni ambientali, rilievo lidar 2009 – PAT (CC BY 3.0 IT)',
                         via='siatservices.provincia.tn.it/idt/raster/lidar_2009_pat_dtm_2mX2m/ (GeoTIFF tiles)')
        self.index = self._index()

    def _index(self):
        p = self.dir / 'index.json'
        if p.exists(): return json.loads(p.read_text())
        import rasterio
        from concurrent.futures import ThreadPoolExecutor
        html = urllib.request.urlopen(urllib.request.Request(self.BASE, headers=UA_HDR), timeout=60).read().decode()
        names = sorted(set(re.findall(r'href="(dtm[^"]+\.tif)"', html)))
        def head(nm):
            for k in range(3):
                try:
                    with rasterio.Env(GDAL_HTTP_USERAGENT=UA, GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
                        with rasterio.open('/vsicurl/' + self.BASE + nm) as ds:
                            b = ds.bounds; return nm, [b.left, b.bottom, b.right, b.top]
                except Exception: time.sleep(2)
            return nm, None
        with ThreadPoolExecutor(6) as ex: res = list(ex.map(head, names))
        idx = {nm: b for nm, b in res if b}
        self.dir.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(idx))
        return idx

    def _tile(self, nm):
        if nm not in self.mem:
            p = self.dir / nm
            if not (p.exists() and p.stat().st_size > 0): _get(self.BASE + nm, p); self.fetched += 1
            self.mem[nm] = _read(p)
        return self.mem[nm]

    def sample(self, lat, lon):
        x, y = to_crs(self.epsg, lat, lon)
        out = np.full(len(x), np.nan)
        # tiles touch with a few pixels of overlap; "-1"/"-2" files are extra pieces next to their sheet (checked: their
        # extents differ), so the first tile that has the point is used
        names = sorted(self.index)
        for nm in names:
            l, b, r, t = self.index[nm]
            sel = np.isnan(out) & (x > l + 4) & (x < r - 4) & (y > b + 4) & (y < t - 4)
            if not sel.any(): continue
            a, tr = self._tile(nm)
            c = (x[sel] - tr.c) / tr.a - 0.5; rr = (y[sel] - tr.f) / tr.e - 0.5
            out[sel] = map_coordinates(a, [rr, c], order=1, mode='nearest')
        return out


class PatBoth:
    """Trento: the 1 m tiles (valley floors and built-up areas) first, the 2 m tiles (the rest that was flown) where the 1 m
    ones have no data."""
    def __init__(self):
        self.parts = [PatLidar('lidar_2009_pat_dtm_1mX1m'), PatLidar('lidar_2009_pat_dtm_2mX2m')]
        self.id = 'pat-lidar2009'; self.meta = dict(self.parts[1].meta, res='1 m (valleys) / 2 m (slopes)',
                                                     via='siatservices.provincia.tn.it/idt/raster/lidar_2009_pat_dtm_1mX1m/ and _2mX2m/ (GeoTIFF tiles)')

    @property
    def fetched(self): return sum(p.fetched for p in self.parts)

    def sample(self, lat, lon):
        lat = np.asarray(lat); lon = np.asarray(lon)
        out = self.parts[0].sample(lat, lon); m = np.isnan(out)
        if m.any(): out[m] = self.parts[1].sample(lat[m], lon[m])
        return out


class Glo30:
    def __init__(self, bbox):
        from .dem import DEM, ATTRIBUTION
        self.id = 'glo30'; self.dem = DEM(bbox['s'], bbox['w'], bbox['n'], bbox['e']); self.fetched = 0
        self.meta = dict(id='glo30', name='Copernicus GLO-30', res='30 m (surface model: includes trees)', approx=True,
                         licence='Copernicus DEM licence (free, attribution)', attribution=ATTRIBUTION,
                         via='copernicus-dem-30m.s3.amazonaws.com (AWS open data)')

    def sample(self, lat, lon):
        return self.dem.sample(np.asarray(lat), np.asarray(lon)).astype(np.float64)


# best source per area (PLAN §12); areas not listed (or whose source fails) use GLO-30 only
BEST = {'les-3-vallees': ign_rgealti, 'tignes-val-disere': ign_rgealti, 'livigno': lombardia_dtm5,
        'campiglio-dolomiti': PatBoth}
