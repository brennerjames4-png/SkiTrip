# SkiTrip changelog

One entry per release, newest first. The number is in `source/app/version.json` and shows at the bottom of the profile
page (the person button). How to number a release: `docs/RELEASING.md`.

## 2.2 · 9 Dec 2026 · website and areas (no iPhone build)

Ten more ski areas, switched on by their database rows, and the shared code they needed. They open in the installed app (build 4) without an update: the trip API carries the new avalanche sources, and the area files credit them.

- New areas: Obertauern, Kitzbühel, Sölden, Zell am See–Kaprun, Cortina d'Ampezzo, Grandvalira, Alpe d'Huez, Verbier 4 Vallées, Chamonix, Bansko (Andorra and Bulgaria join the country filter).
- Avalanche bulletins from LWD Salzburg (at-05) and AINEVA Veneto (IT-34); Météo-France region names for Mont-Blanc (FR-03) and Grandes-Rousses (FR-12); Andorra and Bulgaria say "not rated".
- Live lift status for Obertauern, Kitzbühel, Sölden (every 10 min), Cortina (Open Data Hub) and Verbier 4 Vallées (Téléverbier SA).
- Terrain: BEV 1 m (Austria), IGN + swissALTI3D composite (Chamonix); piste schemes for Andorra and Bulgaria.
- Installed app (build 4): the new live-status readers work only on the website until the next iPhone build; the app keeps the season calendar for those areas.

## 2.1 · 7 Dec 2026 · iPhone build 4

Five more ski areas (each switched on by its database row, one at a time), and the shared code they needed.

- New areas: Ischgl–Samnaun, Paradiski, Zermatt–Cervinia, Mayrhofen, Gudauri (Switzerland and Georgia join the country filter).
- Swiss SLF and Valle d'Aosta avalanche bulletins; Georgia's Gudauri says "not rated" and shows no off-piste content.
- Lift type "rack railway" (Gornergrat); app feature level 4, so older apps are asked to update for Zermatt–Cervinia only.
- Lift closures for part of a season, CHF and lari price boxes, live status read once a day where an operator's terms require it.
- Ski-day GPS wakes on movement after a stop (iPhone).

## 2.0 · 4 Dec 2026 · iPhone build 2

The first numbered release. It covers everything live on this date (PRs #23, #25, #26 and before).

- Day Planner: a timed ski day for your level, with lunch. Keep up to 10 plans per area, delete them, change your answers on one summary screen, and re-saving replaces that plan's items in the group plan (#23, #26).
- Live weather at your position on the mountain, from several model points, so valley inversions show (#23).
- Run facts: the steepest 50 m of each run, and which runs fit beginner and intermediate days (#23).
- Advanced Plus replaces Expert: an off-piste conditions brief, avalanche bulletin and slope overlay, with fixed safety rules (#23).
- Profile hub behind the person button; the chip row is for searching the map only; saved skis or snowboard preselected (#25).
- Groups: leave a group, delete a group (owner), remove unclaimed names, and a "booked for" warning on lunch, dinner and après (#23).
- Refresh on Ski areas (#23).
- Version number and What's new on the profile page.

## Before 2.0

Not numbered. The iPhone app said 1.0 (build 1) throughout. See the merged pull requests on GitHub for that history.
