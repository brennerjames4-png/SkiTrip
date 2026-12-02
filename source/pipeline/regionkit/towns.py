"""osm_towns.json from OSM per village box: buildings (levels, height, type), streets (class, name) and areas (parking,
squares, water, pitches, parks). Same encoding as Campiglio's osm_parse.py + osm_convert.py:
  boxes [x0, z0, x1, z1] · names [street names] · B [levels, height, type, x, z, …] · R [class, name index, x, z, …] · A [class, x, z, …]"""
from .fetch import overpass, OSM

RC = {'primary': 0, 'secondary': 1, 'tertiary': 2, 'unclassified': 3, 'residential': 3, 'living_street': 3, 'service': 4,
      'pedestrian': 5, 'footway': 6, 'steps': 6, 'cycleway': 6}
RC_EXTRA = {'trunk': 0, 'primary_link': 0, 'secondary_link': 1, 'tertiary_link': 2}   # Campiglio had no trunk roads in town
AC = {'parking': 0, 'square': 1, 'water': 2, 'pitch': 3, 'park': 3}
BT = {'church': 1, 'chapel': 1, 'hotel': 2, 'apartments': 2, 'commercial': 2, 'retail': 2, 'garage': 3, 'garages': 3, 'shed': 3,
      'roof': 4, 'hut': 3, 'cabin': 3}


def query(box):
    s, w, n, e = box
    return (f'[out:json][timeout:240][bbox:{s},{w},{n},{e}];(way["building"];way["highway"];way["amenity"="parking"];'
            f'way["place"="square"];way["natural"="water"];way["leisure"~"^(park|pitch)$"];);(._;>;);out body qt;')


def build(slug, fr, towns_cfg, log):
    names, B, R, A, boxes, seen, stats, metas = [], [], [], [], [], set(), [], []
    def ni(n):
        if not n: return -1
        if n not in names: names.append(n)
        return names.index(n)
    def pts(c):
        out = []
        for la, lo in c:
            x, y = fr.xy(la, lo); out += [round(x, 1), round(-y, 1)]
        return out
    for t in towns_cfg:
        box = t['box']
        data, meta = overpass(query(box), f'{slug}-town-{t["n"]}'.replace(' ', '_')); metas.append(meta)
        osm = OSM(data)
        s, w, n, e = box
        x0, z1 = (round(v, 1) for v in (fr.xy(s, w)[0], -fr.xy(s, w)[1]))
        x1, z0 = (round(v, 1) for v in (fr.xy(n, e)[0], -fr.xy(n, e)[1]))
        boxes.append([x0, z0, x1, z1])
        nb = nr = na = 0
        for wy in osm.ways.values():
            if wy['id'] in seen: continue
            tg = wy['tags']; c = osm.coords(wy)
            if len(c) < 2: continue
            if 'building' in tg:
                if len(c) < 4: continue
                p = c[:-1] if c[0] == c[-1] else c
                if len(p) < 3: continue
                try: lv = float((tg.get('building:levels') or '0').split(';')[0])
                except ValueError: lv = 0
                try: hh = float((tg.get('height') or '0').split()[0])
                except ValueError: hh = 0
                B.append([lv, hh, BT.get(tg['building'], 0)] + pts(p)); nb += 1
            elif 'highway' in tg:
                k = tg['highway']; cls = RC.get(k, RC_EXTRA.get(k))
                if cls is None or (tg.get('tunnel') and tg['tunnel'] != 'no'): continue
                if tg.get('area') == 'yes': A.append([1] + pts(c)); na += 1; continue
                R.append([cls, ni(tg.get('name'))] + pts(c)); nr += 1
            else:
                k = tg.get('amenity') or tg.get('place') or tg.get('natural') or tg.get('leisure')
                if k in AC and len(c) >= 4: A.append([AC[k]] + pts(c)); na += 1
            seen.add(wy['id'])
        stats.append(dict(n=t['n'], buildings=nb, streets=nr, areas=na, box=box))
        if nb < t.get('minBuildings', 20):
            log.append(('town', 'gap', f"{t['n']}: only {nb} OSM buildings in its box"))
    return dict(boxes=boxes, names=names, B=B, R=R, A=A), stats, metas
