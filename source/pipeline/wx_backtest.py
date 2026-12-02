"""Weather backtest (plan §2E, §5.1): how well the weather profile predicts the temperature at real weather stations.

For each live area: Open-Meteo's archived past forecasts (historical-forecast API) at the area's sample points
(region.json weather.points, each with its own elevation, default cell selection) for each candidate model, turned into the
temperature at each station's position and altitude by the SAME code the phone runs (source/app/wxpoint.js, via node
source/pipeline/wx_eval.mjs), compared hour by hour with what the station measured.

Scores per area and model:
  MAE   mean absolute error over all station-hours (target <= 1.5 °C)
  bias  mean (model - station)
  inv   inversion-sign hit rate: of the hours the STATIONS show an inversion, the share where the model's temperatures at the
        same stations show one too (target >= 80 %). An hour is an inversion hour when at least 3 stations spanning at
        least 500 m of height report, and the least-squares slope of their temperature against altitude is >= +1 °C/km
        (warmer higher up). The model "gets the sign" when the same fit through its predicted temperatures is > 0.
  false how often the model shows an inversion (slope > 0) in hours the stations don't (slope < 0): false alarms.
  pair  inversion sign by station pairs (the main inversion score, since inversions are usually local, in one valley,
        not area-wide): pairs of stations at least 300 m apart in height and at most 15 km apart; a pair-hour is an
        inversion when the higher station is at least 1 °C warmer than the lower one; the model gets it right when its
        temperature at the higher station is also above its temperature at the lower one. Reported as the share of
        inversion pair-hours, and of the hours with at least one inversion pair (an hour counts as right when the model
        gets the majority of that hour's inversion pairs right).

Station data (licences in docs/next-update/E/sources.md; nothing redistributed, downloads cached in source/.cache/wx/,
which is gitignored):
  Campiglio, Livigno: ARPA Lombardia "Dati meteo orari Giochi Invernali Mi-Co 2026" (Socrata y856-h426), CC BY 4.0;
     hourly, 1 Feb-15 Mar 2026, times UTC+1.
  Ski Arlberg: GeoSphere Austria Data Hub klima-v2-1h, CC BY 4.0, UTC.
  Les 3 Vallées, Tignes-Val d'Isère: Météo-France "Données climatologiques de base - horaires" (Savoie, H_73), Licence
     Ouverte 2.0, UTC.
Not used (W4): Vorarlberg SMET (no licence), FEM (no reuse), Infoclimat (account), MeteoHub archive (login).

What it measures: the historical-forecast archive is stitched from the first hours of each model run, so these scores are
the accuracy for "now" (analysis-time forecasts), not for 12-48 h ahead. The phone also uses hours later in the run, which
will be somewhat worse; Open-Meteo's previous-runs API could measure that later. The one-hour spike filter the server
applies (wxpoint.js despike, in build()) is not applied here: the archive goes straight to the profile maths.

Run:  source/.venv/bin/python source/pipeline/wx_backtest.py [--areas a,b] [--json out.json]
  Prints the tables; BACKTEST.md is written by hand from them.
"""
import argparse, csv, datetime as dt, gzip, hashlib, io, json, math, pathlib, subprocess, sys, time, urllib.parse, urllib.request

SRC = pathlib.Path(__file__).resolve().parent.parent
ROOT = SRC.parent
CACHE = SRC / '.cache' / 'wx'
UA = {'User-Agent': 'SkiTrip weather backtest (non-commercial research)'}
OM = 'https://historical-forecast-api.open-meteo.com/v1/forecast'

# ---- areas: window (UTC dates, inclusive), stations, candidate models ----
IT_MODELS = ['best_match', 'meteoswiss_icon_ch1', 'meteoswiss_icon_ch2', 'italia_meteo_arpae_icon_2i', 'icon_d2']
AT_MODELS = ['best_match', 'meteoswiss_icon_ch1', 'meteoswiss_icon_ch2', 'icon_d2']
FR_MODELS = ['best_match', 'meteofrance_arome_france_hd', 'meteoswiss_icon_ch1', 'icon_d2']
AREAS = {
    'campiglio-dolomiti': {'start': '2026-02-01', 'end': '2026-03-15', 'models': IT_MODELS, 'src': 'arpa', 'stations': [
        # name, sensor id, lat, lon, alt
        ('Grostè / Rifugio Graffer', 18367, 46.2177, 10.8898, 2258),
        ('Pradalago', 18341, 46.2497, 10.8139, 2084),
        ('Malga Zeledria', 18340, 46.2449, 10.8344, 1775),
        ('Dos del Sabion', 18343, 46.1723, 10.8122, 1897),
        ('Folgarida Alta', 18536, 46.3019, 10.8652, 1368),
        ('Mezzana', 18327, 46.3133, 10.7959, 905),
        ('Pinzolo', 18342, 46.1565, 10.7575, 760),
        ('Giustino', 18534, 46.1475, 10.7755, 877),
        ('Malè', 18326, 46.3516, 10.9184, 720)]},
    'livigno': {'start': '2026-02-01', 'end': '2026-03-15', 'models': IT_MODELS, 'src': 'arpa', 'stations': [
        ('Livigno Mottolino', 22678, 46.5357, 10.1435, 1869),
        ('Livigno S. Rocco', 17607, 46.5234, 10.1242, 1885),
        ('Passo Foscagno', 11144, 46.4944, 10.2075, 2320),
        ('La Vallaccia', 8027, 46.4773, 10.1887, 2660)]},
    'ski-arlberg': {'start': '2026-01-01', 'end': '2026-02-15', 'models': AT_MODELS, 'src': 'geosphere', 'stations': [
        ('St. Anton am Arlberg', 14302, 47.13139, 10.26667, 1304),
        ('Galzig', 14305, 47.12972, 10.23028, 2079),
        ('Valluga', 14308, 47.1575, 10.21278, 2805),
        ('Warth', 11305, 47.25583, 10.18611, 1478),
        ('Langen am Arlberg', 14311, 47.13167, 10.12333, 1221),
        ('Schröcken', 11301, 47.26167, 10.08611, 1244)]},
    'les-3-vallees': {'start': '2025-12-15', 'end': '2026-01-31', 'models': FR_MODELS, 'src': 'mf', 'stations': [
        ('Bozel', 73055001, 45.4400, 6.6495, 865),
        ('St-Jean-de-Belleville', 73244001, 45.4277, 6.4828, 1150),
        ('St-Martin-de-Belleville', 73257001, 45.3682, 6.5105, 1443),
        ('Val Thorens', 73257005, 45.2940, 6.5810, 2277),
        ('La Masse', 73257003, 45.2973, 6.5083, 2800)]},
    'tignes-val-disere': {'start': '2025-12-15', 'end': '2026-01-31', 'models': FR_MODELS, 'src': 'mf', 'stations': [
        ("Val d'Isère (Joseray)", 73304005, 45.4448, 6.9782, 1850),
        ('Tignes', 73296005, 45.4670, 6.9072, 2084),
        ('Le Chevril', 73296406, 45.4997, 6.9553, 2559),
        ('Peisey-Nancroix Rosuel', 73197002, 45.5190, 6.8063, 1557)]},
}
# profile settings tried (band: points within this many metres form one altitude node; vz: metres of horizontal distance per
# metre of height difference in the inverse-distance weighting). The first is wxpoint.js's default.
OPTS = [{'band': 150, 'vz': 10}, {'band': 0, 'vz': 10}, {'band': 300, 'vz': 10}, {'band': 150, 'vz': 0}, {'band': 150, 'vz': 50}, {'band': 400, 'vz': 10}]


def get(url, path=None, binary=False, tries=4):
    """GET with a file cache (path) and polite retries."""
    if path and path.exists():
        return path.read_bytes() if binary else path.read_text()
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180) as r:
                b = r.read()
            break
        except Exception as e:
            if i == tries - 1: raise
            print('  retry', url[:90], e, file=sys.stderr); time.sleep(5 * (i + 1))
    if path:
        path.parent.mkdir(parents=True, exist_ok=True); path.write_bytes(b)
    return b if binary else b.decode('utf-8')


def hours(start, end):
    t0 = dt.datetime.fromisoformat(start + 'T00:00:00+00:00')
    n = int((dt.datetime.fromisoformat(end + 'T23:00:00+00:00') - t0).total_seconds() // 3600) + 1
    return t0, n


# ---- stations: {station index: {hour index: °C}} ----
def obs_arpa(area, cfg, t0, n):
    out = {}
    # the dataset's times are UTC+1: ask for the window shifted by one hour
    a = (t0 + dt.timedelta(hours=1)).strftime('%Y-%m-%dT%H:%M:%S'); b = (t0 + dt.timedelta(hours=n)).strftime('%Y-%m-%dT%H:%M:%S')
    for si, (name, sid, *_rest) in enumerate(cfg['stations']):
        q = {'$where': f"idsensore={sid} AND data between '{a}' and '{b}'", '$order': 'data', '$limit': '5000'}
        rows = json.loads(get('https://www.dati.lombardia.it/resource/y856-h426.json?' + urllib.parse.urlencode(q), CACHE / f'arpa_{sid}_{cfg["start"]}_{cfg["end"]}.json'))
        d = {}
        for r in rows:
            v, s = float(r['valore']), int(r['stato'])
            if s != 0 or v == 32767 or v < -60 or v > 50: continue
            t = dt.datetime.fromisoformat(r['data'][:19] + '+01:00')
            k = int((t - t0).total_seconds() // 3600)
            if 0 <= k < n: d[k] = v
        out[si] = d
    return out


def obs_geosphere(area, cfg, t0, n):
    ids = ','.join(str(s[1]) for s in cfg['stations'])
    end = (t0 + dt.timedelta(hours=n - 1)).strftime('%Y-%m-%dT%H:%M')
    url = f'https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h?parameters=tl,tl_flag&station_ids={ids}&start={t0.strftime("%Y-%m-%dT%H:%M")}&end={end}&output_format=csv'
    text = get(url, CACHE / f'geosphere_{cfg["start"]}_{cfg["end"]}.csv')
    idx = {s[1]: i for i, s in enumerate(cfg['stations'])}
    out = {i: {} for i in range(len(cfg['stations']))}
    for r in csv.DictReader(io.StringIO(text)):
        if not r['tl'] or r['tl'] == 'nan': continue
        t = dt.datetime.fromisoformat(r['time']); k = int((t - t0).total_seconds() // 3600)
        if 0 <= k < n: out[idx[int(r['station'])]][k] = float(r['tl'])
    return out


def obs_mf(area, cfg, t0, n):
    raw = get('https://meteofrance.s3.sbg.io.cloud.ovh.net/data/synchro_ftp/BASE/HOR/H_73_latest-2025-2026.csv.gz', CACHE / 'H_73_latest-2025-2026.csv.gz', binary=True)
    idx = {str(s[1]): i for i, s in enumerate(cfg['stations'])}
    out = {i: {} for i in range(len(cfg['stations']))}
    rd = csv.reader(io.StringIO(gzip.decompress(raw).decode('latin-1')), delimiter=';')
    head = [h.strip() for h in next(rd)]
    ci, ct, cq, cT = head.index('NUM_POSTE'), head.index('AAAAMMJJHH'), head.index('QT'), head.index('T')
    for r in rd:
        i = idx.get(r[ci].strip())
        if i is None or not r[cT].strip(): continue
        if r[cq].strip() == '2': continue   # doubtful
        t = dt.datetime.strptime(r[ct].strip(), '%Y%m%d%H').replace(tzinfo=dt.timezone.utc)
        k = int((t - t0).total_seconds() // 3600)
        if 0 <= k < n: out[i][k] = float(r[cT].replace(',', '.'))
    return out


# ---- model: per model, per point, per hour (UTC), the archived forecast temperature ----
def model_temps(slug, cfg, pts, t0, n):
    q = {'latitude': ','.join(str(p['lat']) for p in pts), 'longitude': ','.join(str(p['lon']) for p in pts),
         'elevation': ','.join(str(p['elev']) for p in pts), 'hourly': 'temperature_2m', 'models': ','.join(cfg['models']),
         'start_date': cfg['start'], 'end_date': cfg['end'], 'timezone': 'GMT', 'timeformat': 'unixtime'}
    tag = '_'.join(f"{p['lat']},{p['lon']},{p['elev']}" for p in pts)
    # a stable key (area, dates, points, models), so a later run reads the cache instead of downloading again
    key = f'om_{slug}_{cfg["start"]}_{cfg["end"]}_{hashlib.sha1((tag + "," + ",".join(cfg["models"])).encode()).hexdigest()[:12]}.json'
    data = json.loads(get(OM + '?' + urllib.parse.urlencode(q, safe=','), CACHE / key))
    if isinstance(data, dict): data = [data]
    T = {}
    for m in cfg['models']:
        per = []
        for o in data:
            h = o['hourly']; assert h['time'][0] * 1000 == int(t0.timestamp() * 1000) and len(h['time']) == n, (h['time'][0], n, len(h['time']))
            a = h.get('temperature_2m_' + m) or (h.get('temperature_2m') if len(cfg['models']) == 1 else None) or [None] * n
            bm = h.get('temperature_2m_best_match') or [None] * n
            per.append([x if x is not None else y for x, y in zip(a, bm)])   # as live: empty hours filled from best_match
        T[m] = per
    return T


def run_eval(pts, t0, n, temps, stations):
    J = {'pts': [{'lat': p['lat'], 'lon': p['lon'], 'e': p['elev']} for p in pts], 't0': int(t0.timestamp() * 1000), 'n': n, 'temps': temps,
         'opts': OPTS, 'stations': [{'lat': s[2], 'lon': s[3], 'alt': s[4]} for s in stations]}
    r = subprocess.run(['node', str(SRC / 'pipeline/wx_eval.mjs')], input=json.dumps(J), capture_output=True, text=True, check=True)
    return json.loads(r.stdout)['pred']


def slope(alts, ts):
    k = len(alts); ma = sum(alts) / k; mt = sum(ts) / k
    den = sum((a - ma) ** 2 for a in alts)
    return 1000 * sum((a - ma) * (t - mt) for a, t in zip(alts, ts)) / den if den else 0.0


T0H = 0   # hour of day (UTC) of hour index 0: every window starts at 00 UTC


def km(a, b):
    return math.hypot((a[3] - b[3]) * 111.32 * math.cos(math.radians(a[2])), (a[2] - b[2]) * 111.19)


def score(pred, obs, stations, n):
    err, bias, inv_h, inv_hit, non_h, false = [], [], 0, 0, 0, 0
    pairs = [(i, j) for i in range(len(stations)) for j in range(len(stations))
             if stations[j][4] - stations[i][4] >= 300 and km(stations[i], stations[j]) <= 15]
    pr_n = pr_hit = ph_n = ph_hit = 0
    x3 = [0, 0]; xd = [0, 0]   # strong inversions (>= 3 °C) and ski hours (08-17 local, UTC+1): [pair-hours, right]
    per_st = {i: [] for i in range(len(stations))}
    for k in range(n):
        got = []
        for i, j in pairs:
            if k in obs[i] and k in obs[j] and pred[k][i] is not None and pred[k][j] is not None and obs[j][k] - obs[i][k] >= 1.0:
                hit = pred[k][j] > pred[k][i]; got.append(hit)
                if obs[j][k] - obs[i][k] >= 3.0: x3[0] += 1; x3[1] += hit
                if 7 <= (T0H + k) % 24 <= 16: xd[0] += 1; xd[1] += hit
        if got:
            pr_n += len(got); pr_hit += sum(got); ph_n += 1; ph_hit += sum(got) * 2 > len(got)
        have = [i for i in range(len(stations)) if k in obs[i] and pred[k][i] is not None]
        for i in have:
            e = pred[k][i] - obs[i][k]; err.append(abs(e)); bias.append(e); per_st[i].append(abs(e))
        alts = [stations[i][4] for i in have]
        if len(have) >= 3 and max(alts) - min(alts) >= 500:
            so = slope(alts, [obs[i][k] for i in have]); sp = slope(alts, [pred[k][i] for i in have])
            if so >= 1.0:
                inv_h += 1; inv_hit += sp > 0
            elif so < 0:
                non_h += 1; false += sp > 0
    return {'mae': sum(err) / len(err), 'bias': sum(bias) / len(bias), 'n': len(err), 'inv_h': inv_h, 'inv': inv_hit / inv_h if inv_h else None,
            'pr3': x3[1] / x3[0] if x3[0] else None, 'pr3_n': x3[0], 'prd': xd[1] / xd[0] if xd[0] else None, 'prd_n': xd[0],
            'npairs': len(pairs), 'pr_n': pr_n, 'pr': pr_hit / pr_n if pr_n else None, 'ph_n': ph_n, 'ph': ph_hit / ph_n if ph_n else None,
            'false': false / non_h if non_h else None, 'per_st': {i: (sum(v) / len(v) if v else None, len(v)) for i, v in per_st.items()}}


def area_run(slug, pts_override=None):
    cfg = AREAS[slug]
    reg = json.loads((SRC / 'regions' / slug / 'region.json').read_text())
    pts = pts_override or reg['weather']['points']
    t0, n = hours(cfg['start'], cfg['end'])
    obs = {'arpa': obs_arpa, 'geosphere': obs_geosphere, 'mf': obs_mf}[cfg['src']](slug, cfg, t0, n)
    T = model_temps(slug, cfg, pts, t0, n)
    res = {}
    for m, temps in T.items():
        preds = run_eval(pts, t0, n, temps, cfg['stations'])
        res[m] = [score(p, obs, cfg['stations'], n) for p in preds]
    # reference, not something the app can do: the model asked directly at each station's own position and altitude
    sp = [{'lat': s[2], 'lon': s[3], 'elev': s[4]} for s in cfg['stations']]
    D = model_temps(slug + '-stations', cfg, sp, t0, n)
    direct = {m: score([[D[m][i][k] for i in range(len(sp))] for k in range(n)], obs, cfg['stations'], n) for m in D}
    # inversion days seen by the stations (days with >= 3 inversion hours)
    days = sorted({(t0 + dt.timedelta(hours=k)).date().isoformat() for k in range(n)
                   if sum(1 for i in obs if k in obs[i]) >= 3})
    return {'cfg': cfg, 'obs': obs, 'res': res, 'direct': direct, 'n': n, 'days': len(days), 'pts': pts,
            'coverage': {cfg['stations'][i][0]: len(obs[i]) for i in obs}}


def fmt(x, pct=False):
    if x is None: return '–'
    return f'{100 * x:.0f}%' if pct else f'{x:.2f}'


def table(slug, R):
    cfg = R['cfg']; L = []
    L.append(f'Window {cfg["start"]} to {cfg["end"]} (UTC), {R["days"]} days with station data, {R["n"]} hours. Profile settings: band {OPTS[0]["band"]} m, vz {OPTS[0]["vz"]} (default).\n')
    L.append('| Model | MAE °C | Bias °C | Station-hours | Inversion pair-hours: sign right | Inversion hours (pairs): right | Area-wide inversion hours: right | False area-wide inversions |')
    L.append('|---|---|---|---|---|---|---|---|')
    for m, sc in R['res'].items():
        s = sc[0]
        L.append(f'| `{m}` | {fmt(s["mae"])} | {s["bias"]:+.2f} | {s["n"]} | {fmt(s["pr"], True)} of {s["pr_n"]} | {fmt(s["ph"], True)} of {s["ph_n"]} | {fmt(s["inv"], True)} of {s["inv_h"]} | {fmt(s["false"], True)} |')
    L.append(f'\nStation pairs used for inversions: {sc[0]["npairs"]}. Inversion sign right, strong inversions only (higher station >= 3 °C warmer) / ski hours only (08-17 local): ' + '; '.join(
        f'`{m}` {fmt(x[0]["pr3"], True)} of {x[0]["pr3_n"]} / {fmt(x[0]["prd"], True)} of {x[0]["prd_n"]}' for m, x in R['res'].items()) + '.\n')
    L.append('Reference (not available to the app): the same model asked directly at each station\'s own position and altitude: ' + '; '.join(
        f'`{m}` MAE {fmt(d["mae"])}, inversion pair-hours right {fmt(d["pr"], True)}' for m, d in R['direct'].items()) + '.')
    L.append('')
    L.append('Per station, MAE °C (default settings): ' + ', '.join(
        f'{cfg["stations"][i][0]} {cfg["stations"][i][4]} m: ' + ' / '.join(f'{fmt(R["res"][m][0]["per_st"][i][0])}' for m in R['res'])
        for i in range(len(cfg['stations']))) + f' (models in table order).\n')
    L.append('Profile settings (MAE / inversion sign right), per model: ' + '; '.join(
        f'`{m}` ' + ', '.join(f'b{o["band"]}/vz{o["vz"]}: {fmt(sc[j]["mae"])} / {fmt(sc[j]["pr"], True)}' for j, o in enumerate(OPTS))
        for m, sc in R['res'].items()) + '\n')
    return '\n'.join(L)


def choose(R):
    # lowest MAE among models that reach the inversion target; else the lowest MAE
    rows = [(m, sc[0]) for m, sc in R['res'].items()]
    ok = [r for r in rows if r[1]['pr'] is None or r[1]['pr'] >= 0.8]
    return min(ok or rows, key=lambda r: r[1]['mae'])[0]


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--areas', default=','.join(AREAS)); ap.add_argument('--json')
    a = ap.parse_args()
    allr = {}
    for slug in a.areas.split(','):
        print('==', slug, flush=True)
        R = area_run(slug); allr[slug] = R
        print('coverage', R['coverage'])
        print(table(slug, R)); print('chosen:', choose(R), flush=True)
    if a.json:
        pathlib.Path(a.json).write_text(json.dumps({s: {'res': {m: [{k: v for k, v in x.items() if k != 'per_st'} for x in sc] for m, sc in R['res'].items()},
                                                        'coverage': R['coverage'], 'days': R['days'], 'n': R['n'], 'chosen': choose(R)} for s, R in allr.items()}, indent=1))
