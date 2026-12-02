"""Places seed for Tignes–Val d'Isère:  python3 source/regions/tignes-val-disere/db/make_seed.py
Runs `node db/gen_seed.mjs tignes-val-disere <tmp>` and keeps only its places insert, made re-runnable (on conflict
(region_id, map_key) do update), with each town spot given its resort's season area (the generator only knows each
area's main town). The regions row and its season areas come from region.json through publish.py -> regions/catalogue.json
-> db/gen_regions.mjs (009_region_catalogue_seed.sql, hidden areas included), so this file needs 008 and 009 first.
Writes db/seed_tignes_val_disere.sql next to this script and the same SQL as db/migrations/013_tignes_val_disere_places.sql (the
release migration, as 3V's 010-012). NOT APPLIED anywhere but a throwaway local Postgres."""
import pathlib, subprocess, tempfile, re, json
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = 'tignes-val-disere'
OUT = HERE / 'seed_tignes_val_disere.sql'
MIG = ROOT / 'db/migrations/013_tignes_val_disere_places.sql'
SPOT_AREA = {'Tignes Val Claret': 'Tignes', 'Tignes Le Lac': 'Tignes', 'Tignes Le Lavachet': 'Tignes', 'Tignes 1800': 'Tignes',
             'Tignes Les Brévières': 'Tignes', "Val d'Isère Centre": "Val d'Isère", "Val d'Isère La Daille": "Val d'Isère",
             "Val d'Isère Le Fornet": "Val d'Isère"}

with tempfile.TemporaryDirectory() as td:
    tmp = pathlib.Path(td) / 'seed.sql'
    subprocess.run(['node', str(ROOT / 'db/gen_seed.mjs'), SLUG, str(tmp)], check=True, cwd=ROOT)
    sql = tmp.read_text()
start = sql.index('insert into places')
body = sql[start:sql.index('commit;', start)].rstrip().rstrip(';')
spots = json.loads((HERE.parent / 'spots.json').read_text())
n_fix = 0
lines = body.split('\n')
for i, ln in enumerate(lines):
    if not ln.startswith("  ('spot:"): continue
    for s in spots:
        key = "  ('spot:"
        if f"'{s['n'].replace(chr(39), chr(39) * 2)}'" in ln and SPOT_AREA.get(s['t']):
            area = SPOT_AREA[s['t']].replace("'", "''")
            # the area column is the 7th value: replace a null there (gen_seed found no area for this village)
            new = re.sub(r"(, (?:null::int|\d+), )null(, )", lambda m: f"{m.group(1)}'{area}'{m.group(2)}", ln, count=1)
            if new != ln: n_fix += 1; lines[i] = new
            break
body = '\n'.join(lines)
n_places = sum(1 for ln in lines if ln.startswith("  ('"))
hdr = f"""-- Tignes–Val d'Isère places seed: {n_places} places (huts, town spots, towns) for the region tignes-val-disere.
-- Made by `python3 source/regions/tignes-val-disere/db/make_seed.py` (runs node db/gen_seed.mjs tignes-val-disere and keeps
-- its places insert; {n_fix} town spots given their resort's season area by village). Re-runnable: on conflict ... do update.
-- Needs 008_region_catalogue.sql and 009_region_catalogue_seed.sql first (they hold the regions row and its season areas,
-- generated from region.json by publish.py -> regions/catalogue.json -> db/gen_regions.mjs; hidden areas included).
-- Area Builder file, 2 Dec 2026. NOT APPLIED. Run on Neon only when the owner says to release Tignes–Val d'Isère; the Lead
-- moves it into db/migrations/ (next number) at merge.
begin;
"""
tail = """
on conflict (region_id, map_key) do update set kind = excluded.kind, name = excluded.name, lat = excluded.lat, lon = excluded.lon,
  elevation_m = excluded.elevation_m, area_id = excluded.area_id, hours_text = excluded.hours_text, phone = excluded.phone,
  google_maps_query = excluded.google_maps_query, is_apres = excluded.is_apres, description = excluded.description, source = excluded.source;

commit;
"""
OUT.write_text(hdr + body + tail)
mhdr = f"""-- Tignes–Val d'Isère places: {n_places} places (24 huts, town spots, towns) for the region tignes-val-disere.
-- Moved into db/migrations ahead of release (2 Dec 2026), as 010-012 were for the areas before it, so the release only has to
-- un-hide the area. Places only: the regions row and its two season areas come from 009_region_catalogue_seed.sql (generated
-- from region.json by publish.py -> regions/catalogue.json -> db/gen_regions.mjs; hidden areas included), so run after 009.
-- Made by `python3 source/regions/tignes-val-disere/db/make_seed.py` (node db/gen_seed.mjs tignes-val-disere, places insert
-- only, {n_fix} town spots given their resort's season area by village). Re-runnable: on conflict (region_id, map_key) do update.
-- Same SQL as source/regions/tignes-val-disere/db/seed_tignes_val_disere.sql. NOT APPLIED. Run on Neon only when the owner says
-- to release Tignes–Val d'Isère. Tested on a throwaway local Postgres after 001-012: applied twice, same rows.
begin;
"""
MIG.write_text(mhdr + body + tail)
print(f'wrote {OUT.relative_to(ROOT)} and {MIG.relative_to(ROOT)}: {n_places} places, {n_fix} spot areas set')
