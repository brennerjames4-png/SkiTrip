"""Assemble app/index.html from app/template.html + data files.
Run from the repo root of this bundle:  python3 pipeline/assemble.py
Placeholders: /*__FX__*/ (app/mapfx.js), /*__PLAN__*/ (app/plan.js), /*__NAV__*/ (app/nav.js), /*__STRAVA__*/ (app/skiday.js + app/strava.js), /*__STATUS__*/ (app/status.js), /*__UI__*/ + /*__UICSS__*/ (app/ui.js with app/favs.js at /*__FAVS__*/, app/days.js at /*__DAYS__*/ and app/trip.js at /*__TRIP__*/, ui.css), __DATA__ (data/data.json), __HM__ (data/hm2.txt), __OSM__ (data/osm_towns.json)."""
import pathlib
R=pathlib.Path(__file__).resolve().parent.parent
s=(R/'app/template.html').read_text()
s=s.replace('/*__FX__*/',(R/'app/mapfx.js').read_text())  # run lengths, arrows, route focus
s=s.replace('/*__PLAN__*/',(R/'app/plan.js').read_text())  # trip-plan module, shares the map's scope
s=s.replace('/*__NAV__*/',(R/'app/nav.js').read_text())  # turn-by-turn guidance: voice cues + Apple Watch
s=s.replace('/*__STRAVA__*/',(R/'app/skiday.js').read_text()+'\n'+(R/'app/strava.js').read_text())  # ski-day recording + Strava upload
s=s.replace('/*__STATUS__*/',(R/'app/status.js').read_text())  # live lift and slope status (ski.it)
s=s.replace('/*__UI__*/',(R/'app/ui.js').read_text().replace('/*__FAVS__*/',(R/'app/favs.js').read_text()).replace('/*__DAYS__*/',(R/'app/days.js').read_text()).replace('/*__TRIP__*/',(R/'app/trip.js').read_text())).replace('/*__UICSS__*/',(R/'app/ui.css').read_text())  # map-app shell
s=s.replace('__OSM__',(R/'data/osm_towns.json').read_text()).replace('__DATA__',(R/'data/data.json').read_text()).replace('__HM__',(R/'data/hm2.txt').read_text().strip())
(R/'app/index.html').write_text(s);print('wrote app/index.html',len(s)//1024,'KB')
