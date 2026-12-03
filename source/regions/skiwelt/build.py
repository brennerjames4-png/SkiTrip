"""Build SkiWelt: build_region.py plus one area-local fix to the OSM data it reads.

    <python with rasterio> source/regions/skiwelt/build.py [--refresh-osm]

Run numbers from OSM names. SkiWelt numbers its runs after the lift they belong to ("24a", "87", "100b"), and many OSM
piste ways carry that number only at the start of their name ("24a Schernthannabfahrt", "87 Ranhart", "17", "Skiroute 80c
nach Ellmau") with no ref tag, or with the bare lift number as ref ("24" on "24a Schernthannabfahrt"). build_region.py
matches runs by ref first (build.json numbersUnique: SkiWelt's numbers are unique across the whole area), so here a piste
way whose name starts with a run number (optionally after "Skiroute" / "Skiweg") gets that number as its ref when it has
none, or when its ref is the same number without the letter. Nothing else in the OSM data changes; the official name,
colour and number replace the OSM ones once matched (build_region.py). Ways outside the SkiWelt scope (KitzSki, Ski Juwel
Wildschönau, Schwoich) are removed in patches.json by scope.py, so their numbers, which overlap SkiWelt's, never count.

Shared run numbers. 26 run numbers are shared by two to four official rows (11 Kandleralm downhill and Umfahrung Marast …),
and build_region.py keeps one row per number, so an OSM way with such a ref would take the last row's name. prep_research.py
gives the official rows the OSM ways it could place (osm_ids, matched first by build_region.py); here the ref of every other
OSM way with a shared number is dropped, so it keeps its OSM name and colour instead of a guessed row's name (listed as
"none" in checks/run_assign.txt).

Area Builder workaround, 3 Dec 2026. Drop it once regionkit/pistes.py reads a run number from the name (request in
STATUS.md, "Builder")."""
import sys, re, json, collections, pathlib
SLUG = 'skiwelt'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
import build_region as B
from regionkit.fetch import overpass as _overpass

NUM = re.compile(r'^(?:(?:skiroute|skiweg)\s+)?(\d{1,3}[a-z]?)(?=\s|$|\s*-)', re.I)


def ref_from_name(t):
    """the run number at the start of an OSM piste name, when the way's ref is missing or is that number without its letter"""
    m = NUM.match((t.get('name') or '').strip())
    if not m: return None
    tok = m.group(1).lower(); ref = str(t.get('piste:ref') or t.get('ref') or '').strip().lower()
    if not ref or (ref != tok and ref == re.sub(r'[a-z]$', '', tok)): return tok
    return None


def shared_numbers():
    """run numbers on two or more official rows, and the OSM ways prep_research.py placed (osm_ids)"""
    R = json.loads((HERE / 'research/runs_official.json').read_text())['runs']
    c = collections.Counter(str(r['no']).lower() for r in R if r.get('no') not in (None, ''))
    return {k for k, v in c.items() if v > 1}, {i for r in R for i in (r.get('osm_ids') or [])}


def overpass(q, name, refresh=False):
    data, meta = _overpass(q, name, refresh)
    if not name.endswith('-ski'): return data, meta
    shared, placed = shared_numbers()
    n = nd = 0
    for e in data['elements']:
        t = e.get('tags') or {}
        if e['type'] == 'way' and t.get('piste:type') in ('downhill', 'snow_park'):
            tok = ref_from_name(t)
            if tok:
                t = e['tags'] = {k: v for k, v in t.items() if k != 'piste:ref'}; t['ref'] = tok; n += 1
            ref = str(t.get('piste:ref') or t.get('ref') or '').strip().lower().replace(' ', '')
            if ref in shared and e['id'] not in placed:
                e['tags'] = {k: v for k, v in t.items() if k not in ('ref', 'piste:ref')}; nd += 1
    print(f'  {n} OSM piste ways given the run number at the start of their name as ref; {nd} refs of shared run numbers dropped '
          '(ways not placed by prep_research.py)')
    return data, meta


if __name__ == '__main__':
    B.overpass = overpass
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
