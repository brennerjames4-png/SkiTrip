# _stub: a tiny test area

Not a real ski area. It proves the multi-area plumbing (Phase 0): the area picker, loading an area's files on demand, a
second time zone (`Europe/Vienna`), a computed scale (no `kx`/`ky`, so `KX = 111320·cos(47°)`), a different heightmap base
(500), the new run kinds (`G` green, `U` ski route, drawn dashed), an area without live status, OSM towns, roads or booking
towns, and per-area storage.

`hidden: true` keeps it out of the area list unless the page is opened with `?dev=1` (or `localStorage.urc_dev = '1'`);
`?region=_stub` opens it directly. It is excluded from the DB seed (`db/gen_regions.mjs`).

Files: `region.json`, `data.json` (41 × 41 grid at 60 m, a slope rising to the north, 2 runs, 1 lift, 1 hut, 1 town, 1 peak),
`hm.txt`, `spots.json`. Generated once by a short Python script (heights 1500 + 420·(y/1200) + 60·sin(x/260)·cos(y/310) m); small enough to edit by hand.
