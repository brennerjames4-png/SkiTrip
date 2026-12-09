"""Build Grandvalira: build_region.py plus one area-local change to the bus links (shared code untouched; other areas unaffected).

    <python with rasterio> source/regions/grandvalira/build.py [--refresh-osm]

places.links() computes a bus link's time from per-stop `first` times. The national lines (L2, L3, L4, L4b) publish termini only, so they would give no link at all.
This wrapper, on a copy of research/transport.json:
1. converts lift_access `lines` (a list of line ids in the research) to the comma string places.links reads;
2. gives the L3 stops that the Grandvalira free bus also serves (Cruïlla dels Cortals / Funicamp, Canillo, El Tarter, Soldeu) the free bus's published example-day times
   (research/transport.json ad-gv-freebus-1: 16:05, 16:15, 16:30, 16:40) as ride times: the same road, ride time only; the wait comes from the L3 interval (every 20 min).
   The link is marked confirm and its line name says so. L4 / L4b (Pas de la Casa) have no per-stop time to borrow: no bus link for them;
3. marks the free bus lines suspended: they run only when ski connections are closed, so they are kept in suspendedLinks, not routed.
Area Builder, 7 Dec 2026."""
import sys, pathlib, copy
SLUG = 'grandvalira'
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent.parent / 'pipeline'))
from regionkit import places

_links = places.links
# L3 stop (name on the L3 line) -> (name the lift_access row uses, free-bus time at that place)
BORROW = {'Cruïlla dels Cortals': ('Cruïlla dels Cortals (Funicamp)', '16:05'), "Plaça de l'Areny": (None, '16:15'), 'El Tarter': (None, '16:30'), 'Soldeu': (None, '16:40')}


def links(transport, lifts, cfg, log):
    t = copy.deepcopy(transport)
    for a in t['lift_access']:
        if isinstance(a.get('lines'), list): a['lines'] = ', '.join(a['lines'])
    for l in t['lines']:
        if l['id'].startswith('ad-gv-freebus') or l['id'] == 'ad-funibus': l['status'] = 'suspended'
        if l['id'] == 'ad-l3':
            l['name'] = 'L3 Andorra la Vella - Soldeu (ride times borrowed from the Grandvalira free bus example day; the national timetable has no per-stop times)'
            for s in l['stops']:
                if s['name'] in BORROW:
                    alias, tm = BORROW[s['name']]
                    s['first'] = tm
                    if alias: s['osm_name'] = alias
            l['every_min'] = l.get('every_min') or 20
    out, sus = _links(t, lifts, cfg, log)
    for x in out:
        if x['kind'] == 'bus': x['confirm'] = True
    return out, sus


def setup():
    places.links = links


if __name__ == '__main__':
    setup()
    import build_region as B
    sys.argv = ['build_region.py', SLUG] + [a for a in sys.argv[1:] if a.startswith('--')]
    B.main()
