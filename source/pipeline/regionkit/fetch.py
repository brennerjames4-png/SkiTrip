"""Cached downloads: plain files (DEM tiles) and Overpass queries (OSM). Nothing is sent but the query itself."""
import hashlib, json, time, urllib.request, urllib.parse, urllib.error
from . import CACHE

UA = 'skitrip-pipeline/1.0'
OVERPASS = ['https://overpass-api.de/api/interpreter',
            'https://overpass.osm.ch/api/interpreter',          # Swiss instance; covers the border areas (Livigno)
            'https://maps.mail.ru/osm/tools/overpass/api/interpreter']


def download(url, dest):
    """Fetch url to dest once (atomic rename); later runs use the cached file."""
    if dest.exists() and dest.stat().st_size > 0:
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + '.part')
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=300) as r, open(tmp, 'wb') as f:
        while True:
            b = r.read(1 << 20)
            if not b: break
            f.write(b)
    tmp.rename(dest)
    return dest


def overpass(query, name, refresh=False):
    """Run an Overpass query (cached by its text). Returns (json, meta) with meta = endpoint, OSM timestamp, fetch time."""
    key = hashlib.sha1(query.encode()).hexdigest()[:12]
    p = CACHE / 'osm' / f'{name}-{key}.json'
    if p.exists() and not refresh:
        d = json.loads(p.read_text())
        return d['data'], d['meta']
    err = []
    for ep in OVERPASS:
        for attempt in range(2):
            try:
                req = urllib.request.Request(ep, data=urllib.parse.urlencode({'data': query}).encode(), headers={'User-Agent': UA})
                with urllib.request.urlopen(req, timeout=400) as r:
                    data = json.loads(r.read())
                if 'elements' not in data: raise ValueError('no elements')
                # an empty reply is a failure, never cached: overpass.osm.ch (Switzerland and its borders only) answers 0
                # elements for areas outside its extract, and a timed-out query can come back empty
                if not data['elements']: raise ValueError('empty reply (0 elements)')
                if 'remark' in data and 'error' in data['remark'].lower(): raise ValueError(data['remark'][:200])
                meta = {'endpoint': ep, 'osm_base': data.get('osm3s', {}).get('timestamp_osm_base'),
                        'fetched': time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime()), 'elements': len(data['elements'])}
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text(json.dumps({'meta': meta, 'query': query, 'data': data}, separators=(',', ':')))
                return data, meta
            except (urllib.error.URLError, OSError, ValueError) as e:
                err.append(f'{ep}: {str(e)[:120]}')
                time.sleep(5 * (attempt + 1))
    raise RuntimeError('every Overpass endpoint failed:\n  ' + '\n  '.join(err))


class OSM:
    """Index of an Overpass 'out body' result: nodes (lat, lon, tags), ways (node ids, tags), relations."""
    def __init__(self, *datas):
        self.nodes, self.ways, self.rels = {}, {}, {}
        for data in datas:
            for e in data['elements']:
                e.setdefault('tags', {})
                if e['type'] == 'node': self.nodes[e['id']] = e
                elif e['type'] == 'way': self.ways[e['id']] = e
                else: self.rels[e['id']] = e
        self.way_rels = {}
        for r in self.rels.values():
            for m in r.get('members', []):
                if m['type'] == 'way': self.way_rels.setdefault(m['ref'], []).append(r)

    def coords(self, way):
        return [(self.nodes[n]['lat'], self.nodes[n]['lon']) for n in way['nodes'] if n in self.nodes]
