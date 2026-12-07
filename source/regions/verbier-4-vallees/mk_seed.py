"""Area seed SQL, made re-runnable (not applied). Run after the final build:

    python3 source/regions/verbier-4-vallees/mk_seed.py

Runs `node db/gen_seed.mjs verbier-4-vallees source/regions/verbier-4-vallees/db/seed_verbier_4_vallees.sql`, then turns its three plain inserts into upserts
(on conflict ... do update), as the Paradiski, Ischgl and Arlberg seeds are. The Lead moves the file into db/migrations/ at merge; the area is hidden in region.json."""
import subprocess, pathlib, re, json
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[2]
OUT = HERE / 'db' / 'seed_verbier_4_vallees.sql'; OUT.parent.mkdir(exist_ok=True)
subprocess.run(['node', str(ROOT / 'db/gen_seed.mjs'), 'verbier-4-vallees', str(OUT)], check=True, cwd=ROOT)
s = OUT.read_text()
s = re.sub(r"(map_version\)\nvalues \([^\n]*\));", r"\1\non conflict (slug) do update set name = excluded.name, country = excluded.country, timezone = excluded.timezone, center_lat = excluded.center_lat,\n  center_lon = excluded.center_lon, bbox_minlat = excluded.bbox_minlat, bbox_minlon = excluded.bbox_minlon, bbox_maxlat = excluded.bbox_maxlat,\n  bbox_maxlon = excluded.bbox_maxlon, map_version = excluded.map_version;", s, count=1)
s = s.replace("where r.slug = 'verbier-4-vallees';", "where r.slug = 'verbier-4-vallees'\non conflict (region_id, name) do update set season_open = excluded.season_open, season_close = excluded.season_close, notes = excluded.notes;", 1)
s = s.replace("where r.slug = 'verbier-4-vallees';", "where r.slug = 'verbier-4-vallees'\non conflict (region_id, map_key) do update set kind = excluded.kind, name = excluded.name, lat = excluded.lat, lon = excluded.lon,\n  elevation_m = excluded.elevation_m, area_id = excluded.area_id, hours_text = excluded.hours_text, phone = excluded.phone,\n  google_maps_query = excluded.google_maps_query, is_apres = excluded.is_apres, description = excluded.description, source = excluded.source;", 1)
H = json.loads((HERE / 'huts.json').read_text()); S = json.loads((HERE / 'spots.json').read_text()); D = json.loads((HERE / 'data.json').read_text())
R = json.loads((HERE / 'research' / 'spots.json').read_text())['spots']
head = (f"-- Verbier 4 Vallées seed: the region, its {len(json.loads((HERE / 'region.json').read_text())['areas'])} season areas and its places ({len(H)} huts, {len(S)} town spots with a position, {len(D['towns'])} towns).\n"
        f"-- Made by `python3 source/regions/verbier-4-vallees/mk_seed.py` (node db/gen_seed.mjs verbier-4-vallees ..., then on conflict ... do update as the Paradiski, Ischgl and Arlberg seeds). NOT APPLIED.\n"
        f"-- The Lead moves it into db/migrations/ at merge; the area is hidden in region.json. {len(R) - len(S)} research spots and the huts without a position have no OSM place of that name and are not in this file.\n")
OUT.write_text(head + s); print(OUT, s.count('on conflict'), 'upserts;', len(H), 'huts', len(S), 'spots')
