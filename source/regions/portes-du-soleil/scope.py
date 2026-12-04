"""Write the out-of-scope OSM pistes into patches.json removeRuns (entries whose why starts "scope: "; hand-written entries stay).

    python3 source/regions/portes-du-soleil/scope.py

The terrain box has to reach from Mont Chéry (Les Gets) in the west to Champoussin and Torgon in the east, so it also holds
pistes of ski areas that are not part of this build. A piste way is out of scope when its centre lies in:
  Roc d'Enfer (Saint-Jean-d'Aulps / La Grande Terche, Bellevaux side)   north of 46.185 N and west of 6.665 E. A Portes du
        Soleil member resort, but OUT of this build (brief). Les Gets' Mont Chéry runs end south of 46.18 N.
  Abondance (and Bernex at the north edge)   north of 46.235 N and west of 6.745 E. Abondance is a member resort, OUT of this
        build (brief). La Chapelle-d'Abondance's westernmost runs (La Combe, Crêt-Béni) lie east of 6.76 E.
  Torgon   north of 46.293 N and east of 6.828 E: the Torgon side of the ridge (Tronchey, Djeu des Têtes, Conche 2000 and the
        runs down to Torgon). Torgon's lifts are kept apart in the research (owner decision 2), so its runs are left out until
        that is decided (NOTES.md, Torgon). Châtel's Barbossine drags (Douanier, Contrebandiers, Tour de Don, Chaux Longe,
        Onnaz) end south of 46.292 N; La Chapelle's Braitaz chair tops out at 6.826 E.
Reads the same cached Overpass reply as the build (source/.cache/osm/portes-du-soleil-ski-*.json). Entries carry the OSM id
and the zone only, since the app downloads patches.json; the zone reasons are in its _scope note."""
import sys, json, pathlib, re
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline')); sys.path.insert(0, str(HERE))
import build as W
from regionkit.fetch import overpass, OSM

ZONES = [("Roc d'Enfer", "Roc d'Enfer (Saint-Jean-d'Aulps), a Portes du Soleil resort left out of this build",
          lambda la, lo: la > 46.185 and lo < 6.665),
         ('Abondance', 'Abondance (and Bernex at the north edge), left out of this build', lambda la, lo: la > 46.235 and lo < 6.745),
         ('Torgon', 'Torgon, left out until the owner decides where Torgon goes (decision 2)', lambda la, lo: la > 46.293 and lo > 6.828)]


def ski_query(reg, cfg):
    bb = reg['bbox']
    return (f'[out:json][timeout:240][bbox:{bb["s"]},{bb["w"]},{bb["n"]},{bb["e"]}];'
            '(way["piste:type"];relation["piste:type"];way["aerialway"];node["natural"="peak"]["name"];'
            f'way["highway"~"^({"|".join(cfg.get("roadClasses", ["trunk", "primary", "secondary", "tertiary"]))})$"];);(._;>;);out body qt;')


def main():
    W.setup()
    reg = json.loads((HERE / 'region.json').read_text()); cfg = json.loads((HERE / 'build.json').read_text())
    osm = OSM(overpass(ski_query(reg, cfg), 'portes-du-soleil-ski')[0])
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
    P = json.loads(p.read_text()) if p.exists() else {}
    P['removeRuns'] = [r for r in P.get('removeRuns', []) if not str(r.get('why', '')).startswith('scope: ')] + out
    P['_scope'] = ('removeRuns entries whose why starts "scope: " are written by scope.py (OSM way id only; the app downloads this '
                   'file, so names are left out): ' + '; '.join(f'{k} = {why}' for k, why, _ in ZONES) + '.')
    txt = json.dumps(P, ensure_ascii=False, indent=1)
    txt = re.sub(r'\{\n\s+("osm": \d+),\n\s+("why": "[^"]+")\n\s+\}', r'{\1, \2}', txt)
    p.write_text(txt + '\n')
    print('out-of-scope piste ways:', n, 'total', len(out))


main()
