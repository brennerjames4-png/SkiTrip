"""Write the out-of-scope OSM pistes into patches.json removeRuns (entries whose why starts "scope: "; hand-written entries stay).

    python3 source/regions/skicircus-saalbach/scope.py

The terrain box has to reach from Fieberbrunn and the head of the Glemmtal in the west to Leogang in the east, so it also
holds pistes of three other ski areas. Their run numbers overlap the Skicircus's (Buchensteinwand numbers 1, 1b, 1c, 2, 2a,
2b, 3, 5 and 8, Hochfilzen 4 and 9, Schmittenhöhe 11, 12, 15 and 30, all Skicircus zone-A or -B codes), so they must not
be drawn or matched. A piste way is out of scope when the mean of its points lies in:
  Pillersee (Buchensteinwand, St. Jakob in Haus) and Hochfilzen   north of 47.471 N and east of 12.555 E. Fieberbrunn's own
        pistes end at the Streuböden / Doischberg valley stations (47.4675 N at most); Hochfilzen (12.60-12.61 E) and the
        Buchensteinwand (12.57-12.60 E, 47.48-47.50 N) are separate lift companies, not on the Skicircus lift list.
  Schmittenhöhe (Zell am See, Ski ALPIN CARD, a separate pass) south of 47.3655 N and east of 12.70 E. The zellamseeXpress
        from Viehhofen and the Tannwald run and the X4 Viehhofen ski route down to it belong to the Schmittenhöhe; the Skicircus
        run 168 ends in Viehhofen at 47.3664 N, the Viehhofen practice slopes are at 47.3666-47.3676 N.
Reads the same cached Overpass reply as the build (source/.cache/osm/skicircus-saalbach-ski-*.json). Entries carry the OSM id
and the zone only, since the app downloads patches.json; the zone reasons are in its _scope note. After SkiWelt's scope.py."""
import sys, json, pathlib, re
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit.fetch import overpass, OSM

ZONES = [('Pillersee-Hochfilzen', 'Buchensteinwand (Pillersee) and Hochfilzen, separate ski areas: not the Skicircus',
          lambda la, lo: la > 47.471 and lo > 12.555),
         ('Schmittenhöhe', 'Schmittenhöhe (Zell am See), a separate area on the Ski ALPIN CARD: not the Skicircus',
          lambda la, lo: la < 47.3655 and lo > 12.70)]


def query(reg, cfg):
    bb = reg['bbox']
    return (f'[out:json][timeout:240][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];'
            '(way["piste:type"];relation["piste:type"];way["aerialway"];node["natural"="peak"]["name"];'
            f'way["highway"~"^({"|".join(cfg.get("roadClasses", ["trunk", "primary", "secondary", "tertiary"]))})$"];);(._;>;);out body qt;')


def main():
    reg = json.loads((HERE / 'region.json').read_text()); cfg = json.loads((HERE / 'build.json').read_text())
    data, meta = overpass(query(reg, cfg), 'skicircus-saalbach-ski')
    osm = OSM(data)
    out, n = [], {}
    for w in sorted(osm.ways.values(), key=lambda w: w['id']):
        t = w['tags']
        if t.get('piste:type') not in ('downhill', 'snow_park'): continue
        c = osm.coords(w)
        if not c: continue
        la = sum(p[0] for p in c) / len(c); lo = sum(p[1] for p in c) / len(c)
        for key, why, inside in ZONES:
            if inside(la, lo):
                out.append({'osm': w['id'], 'why': f'scope: {key}'}); n[key] = n.get(key, 0) + 1
                break
    p = HERE / 'patches.json'
    P = json.loads(p.read_text()) if p.exists() else {'huts': [], 'streetRenames': []}
    P['removeRuns'] = [r for r in P.get('removeRuns', []) if not str(r.get('why', '')).startswith('scope: ')] + out
    P['_scope'] = ('removeRuns entries whose why starts "scope: " are written by scope.py (OSM way id only; the app downloads this '
                   'file, so names are left out): ' + '; '.join(f'{k} = {why}' for k, why, _ in ZONES) + '.')
    txt = json.dumps(P, ensure_ascii=False, indent=1)
    txt = re.sub(r'\{\n\s+("osm": \d+),\n\s+("why": "[^"]+")\n\s+\}', r'{\1, \2}', txt)   # one entry per line
    p.write_text(txt + '\n')
    print('out-of-scope piste ways:', n, 'total', len(out))


if __name__ == '__main__':
    main()
