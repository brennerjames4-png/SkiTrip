"""Write the out-of-scope OSM pistes into patches.json removeRuns (entries with a "scope" key; hand-written entries stay).

    <python> source/regions/skiwelt/scope.py

The terrain box has to reach from Kelchsau and Itter in the west to Going in the east, so it also holds pistes of three
other ski areas. Their run numbers overlap SkiWelt's (KitzSki numbers 25, 26, 27, 30, 40, 43 … in Kirchberg; Ski Juwel
numbers 17-26 at Niederau), so they must not be drawn or matched. A piste way is out of scope when its centre lies in:
  KitzSki (Kirchberg: Gaisberg, Fleckalm, Pengelstein, Aschau; Reith)   47.41-47.48 N east of 12.299 E, or south of
        47.41 N east of 12.3075 E. The Ki-West run ends at the KiWest valley station (47.4044 N, 12.306 E), west of that line;
        Going's lowest runs are north of 47.49 N.
  Ski Juwel Alpbachtal Wildschönau (Niederau; the Schatzberg runs down to Hagermoos above Kelchsau)   west of 12.14 E.
        SkiWelt's westernmost lifts (Hopfgarten, Itter) start east of 12.16 E.
  Schwoich (Hochfeld, lifts 73 and 74, out of scope, see prep_research.py)   north of 47.528 N and west of 12.20 E.
Reads the same cached Overpass reply as the build (source/.cache/osm/skiwelt-ski-*.json)."""
import sys, json, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit.fetch import overpass, OSM

ZONES = [('KitzSki', 'KitzSki (Kirchberg / Kitzbühel), a separate ski area: not SkiWelt',
          lambda la, lo: (47.41 <= la <= 47.48 and lo > 12.299) or (la < 47.41 and lo > 12.3075)),
         ('Ski Juwel', 'Ski Juwel Alpbachtal Wildschönau, a separate ski area: not SkiWelt', lambda la, lo: lo < 12.14),
         ('Schwoich', 'Schwoich Hochfeld, outside the connected SkiWelt (lifts 73 and 74 out of scope)', lambda la, lo: la > 47.528 and lo < 12.20)]


def main():
    reg = json.loads((HERE / 'region.json').read_text()); cfg = json.loads((HERE / 'build.json').read_text())
    bb = reg['bbox']
    q = (f'[out:json][timeout:240][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];'
         '(way["piste:type"];relation["piste:type"];way["aerialway"];node["natural"="peak"]["name"];'
         f'way["highway"~"^({"|".join(cfg.get("roadClasses", ["trunk", "primary", "secondary", "tertiary"]))})$"];);(._;>;);out body qt;')
    data, meta = overpass(q, 'skiwelt-ski')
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
                out.append({'osm': w['id'], 'name_osm': t.get('name') or '', 'scope': key, 'why': why}); n[key] = n.get(key, 0) + 1
                break
    P = json.loads((HERE / 'patches.json').read_text())
    P['removeRuns'] = [r for r in P.get('removeRuns', []) if 'scope' not in r] + out
    (HERE / 'patches.json').write_text(json.dumps(P, ensure_ascii=False, indent=1) + '\n')
    print('out-of-scope piste ways:', n, 'total', len(out))


main()
