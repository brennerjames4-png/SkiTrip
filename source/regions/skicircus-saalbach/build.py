"""Build the Skicircus: build_region.py plus two area-local steps round it.

    <python with rasterio> source/regions/skicircus-saalbach/build.py [--refresh-osm]

1. Run numbers from OSM names (as SkiWelt's build.py). Some OSM piste ways carry the Skicircus code only in their name ("211a"
   on a way tagged ref 211, "40 Zwölferkogel - Nordabfahrt", "Skiroute 207", "101" with no ref). build_region.py matches runs
   by ref first (build.json numbersUnique: the 157 Skicircus codes are unique across the whole area), so a piste way whose
   name starts with a run number (optionally after "Skiroute" / "Skiweg") gets that number as its ref when it has none, or
   when its ref is the same number without the letter (NOT_A_CODE lists the one way whose name number is not its code).
   The name is OSM's name, else its piste:name ("Skiroute 207" is written as piste:name on several track ways); "Piste 14"
   reads as 14 too. Ski-circuit route relations (The Challenge, Saalbach-, Hinterglemm-, Leogang- and Tirol-Runde, tagged
   ref = name) are circuits over many runs, not runs: build_region.py would hand their name and ref to every member way that
   has none (unnamed link pieces showing as "The Challenge"), so their name, ref and difficulty are dropped here.
   Nothing else in the OSM data changes. Pistes of other ski areas
   inside the box (Buchensteinwand, Hochfilzen, Schmittenhöhe), whose numbers overlap the Skicircus codes, are removed in
   patches.json by scope.py, so they never count.

2. Display names for numbered runs. The Skicircus replaced its run names with numbers (research/runs_official.json
   followup_20261203.names), so every official row has name null. The app names a run by its name (template.html runName:
   "<no> · <name>", or "Connecting run" when there is no name) and leaves unnamed runs out of the search, the route steps,
   the "Ski a run" list and the spoken directions. So a matched run with no official name is written as name "Run 162"
   (ski routes: "Ski route 103d") with no number of its own, and the app shows "Run 162" everywhere. No name is invented and
   no OSM name is used: OSM's old local names ("Schattberg Nord Abfahrt", "Jausernabfahrt" …) are not official and differ
   between pieces of one run (NOTES, Decisions 3). Unmatched OSM ways keep their OSM name and colour, as in every area.
   When the app learns to name a numbered run without a name (request in STATUS.md, "Builder"), drop step 2 and keep `no`.

Area Builder, 3 Dec 2026."""
import sys, re, pathlib
SLUG = 'skicircus-saalbach'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
import build_region as B
from regionkit.fetch import overpass as _overpass

# OSM ways whose name starts with a number that is not their Skicircus code: never read as a run number
NOT_A_CODE = {377212240: "name '4' in Fieberbrunn (between the F7 top and the F6 bottom), where the runs are numbered 101-125; "
                         "4 is a Schattberg (zone A) code, so the way keeps no number"}
NUM = re.compile(r'^(?:(?:skiroute|skiweg|piste)\s+)?(\d{1,3}[a-z]?)(?=\s|$|\s*-)', re.I)


def ref_from_name(t):
    """the run number at the start of an OSM piste name, when the way's ref is missing or is that number without its letter"""
    m = NUM.match((t.get('name') or t.get('piste:name') or '').strip())
    if not m: return None
    tok = m.group(1).lower(); ref = str(t.get('piste:ref') or t.get('ref') or '').strip().lower()
    if not ref or (ref != tok and ref == re.sub(r'[a-z]$', '', tok)): return tok
    return None


def circuit(t):
    """an OSM route relation for a ski circuit ('The Challenge', 'Saalbach-Runde' …: ref = name), not a run"""
    nm = str(t.get('name') or '')
    return t.get('type') == 'route' and t.get('piste:type') == 'downhill' and (nm.endswith('-Runde') or nm == 'The Challenge')


def overpass(q, name, refresh=False):
    data, meta = _overpass(q, name, refresh)
    if not name.endswith('-ski'): return data, meta
    n = nc = 0
    for e in data['elements']:
        t = e.get('tags') or {}
        if e['type'] == 'relation' and circuit(t):
            e['tags'] = {k: v for k, v in t.items() if k not in ('name', 'ref', 'piste:ref', 'piste:difficulty')}; nc += 1
        if e['type'] == 'way' and t.get('piste:type') in ('downhill', 'snow_park') and e['id'] not in NOT_A_CODE:
            tok = ref_from_name(t)
            if tok:
                e['tags'] = {k: v for k, v in t.items() if k != 'piste:ref'}; e['tags']['ref'] = tok; n += 1
    print(f'  {n} OSM piste ways given the run number at the start of their name as ref; {nc} ski-circuit relations pass no name or ref on')
    return data, meta


_build_runs = B.pistes.build_runs


def shown(o):
    """the display name of an official row with no name: "Run 162", "Ski route 103d" """
    return f"{'Ski route' if str(o.get('colour') or '').lower() == 'ski route' else 'Run'} {o['no']}"


def build_runs(osm, fr, ter, runs_doc, *a, **k):
    doc = dict(runs_doc, runs=[dict(o, name=o.get('name') or (shown(o) if o.get('no') not in (None, '') else '')) for o in runs_doc['runs']])
    runs, rep = _build_runs(osm, fr, ter, doc, *a, **k)
    n = 0
    for r in runs:
        if r['no'] not in (None, '') and r['n'] in (f"Run {r['no']}", f"Ski route {r['no']}"):
            r['no'] = None; n += 1
    print(f'  {n} run pieces of numbered runs without an official name shown as "Run <no>" / "Ski route <no>"')
    return runs, rep


_links = B.places.links


def links(transport, lifts, cfg, log):
    """build_region's walk/bus links plus build.json extraWalkLinks: village practice lifts the pistes don't reach, joined on
    foot to the nearest main lift bottom (the research has no bus stop times, so there are no bus links)"""
    out, sus = _links(transport, lifts, cfg, log)
    names = {L['n'] for L in lifts}
    for x in cfg.get('extraWalkLinks', []):
        if x['a'] in names and x['b'] in names: out.append(dict(a=x['a'], b=x['b'], kind='walk'))
        else: log.append(('transport', 'lift', f"extraWalkLinks {x['a']} - {x['b']}: lift not on the map"))
    print(f"  {len(cfg.get('extraWalkLinks', []))} extra walk links (build.json extraWalkLinks)")
    return out, sus


if __name__ == '__main__':
    B.places.links = links
    B.overpass = overpass
    B.pistes.build_runs = build_runs
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
