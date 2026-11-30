"""Assemble app/index.html from app/template.html + data files.
Run from the repo root of this bundle:  python3 pipeline/assemble.py
Placeholders: /*__PLAN__*/ (app/plan.js), __DATA__ (data/data.json), __HM__ (data/hm2.txt), __OSM__ (data/osm_towns.json)."""
import pathlib
R=pathlib.Path(__file__).resolve().parent.parent
s=(R/'app/template.html').read_text()
s=s.replace('/*__PLAN__*/',(R/'app/plan.js').read_text())  # trip-plan module, shares the map's scope
s=s.replace('__OSM__',(R/'data/osm_towns.json').read_text()).replace('__DATA__',(R/'data/data.json').read_text()).replace('__HM__',(R/'data/hm2.txt').read_text().strip())
(R/'app/index.html').write_text(s);print('wrote app/index.html',len(s)//1024,'KB')
