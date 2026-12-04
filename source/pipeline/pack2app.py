"""Convert an outside research pack (the separate research project's format, Dec 2026) into the research files
build_region.py reads.

    python3 -I source/pipeline/pack2app.py <pack-folder> <slug>

<pack-folder> holds research/{lifts_official,runs_official,huts,spots,transport,area_info,day_planner}.json plus
NOTES.md, VERIFY.md, build_hints.json. The original pack is copied unchanged to source/regions/<slug>/research/pack/
(scripts and HTML page samples are not copied). The converted files are written next to it, in research/, with the field
names the Livigno / Tignes research uses:

- lifts: `number`/`no` -> `num`; `season_open`/`season_close` -> `season {from, to}`; dated hours (`hours` or
  `hours_by_date`) -> `closes [{from, to, opens, time}]` (ISO date ranges only; ranges that run on some days only, or
  whose dates are unpublished, go to `days_note` instead of being applied every day); `confirm` (true / list / text) ->
  `confirm: true` + `confirm_note`.
- runs: `number` -> `no`; `lift_served` -> `lift`; Portes du Soleil `kind: other` lines (no colour) are kept with
  `status: other` so they are never matched as pistes; a run with no `sub_area` takes its pack `zone` label (flagged).
- huts / spots: field names already match; `apres: null` -> false; `near` lists are joined to text.
- transport: lines keep `id`, `name`, `season`, `stops [{name, lat, lon}]`; `lift_access` -> `{lift, stop, lines}` (the
  form places.links reads; walk links need only this, bus links also need per-stop `first` times, which no pack has).

Nothing is invented: a field the pack leaves null stays null and keeps its `confirm`."""
import sys, json, re, shutil, pathlib

SRC = pathlib.Path(__file__).resolve().parent.parent
ISO = re.compile(r'^\d{4}-\d{2}-\d{2}$')
HM = re.compile(r'^\d{1,2}[:.]\d\d$')


def iso(s): return isinstance(s, str) and bool(ISO.match(s))
def hm(s): return isinstance(s, str) and bool(HM.match(s.strip()))


def confirm_of(o):
    c = o.get('confirm')
    notes = [x for x in ([o.get('confirm_note')] + (c if isinstance(c, list) else [c] if isinstance(c, str) else [])) if x]
    flag = bool(c) or bool(notes) or any(o.get(k) for k in o if k.startswith('confirm_') and k != 'confirm_note')
    return flag, '; '.join(map(str, notes)) or None


def season_of(o):
    s = o.get('season')
    if isinstance(s, dict) and (iso(s.get('from')) or iso(s.get('to'))): return {k: s[k] for k in ('from', 'to') if iso(s.get(k))}
    f, t = o.get('season_open'), o.get('season_close')
    return {k: v for k, v in (('from', f), ('to', t)) if iso(v)} or None


def lift(o, resort_season=None):
    out = {k: o.get(k) for k in ('name', 'sub_area', 'type', 'type_letter', 'base_m', 'top_m', 'length_m', 'seats', 'ride_min')}
    out['num'] = str(o['number'] if o.get('number') is not None else o['no']) if (o.get('number') is not None or o.get('no') is not None) else None
    ranges = o.get('hours') if isinstance(o.get('hours'), list) else o.get('hours_by_date') if isinstance(o.get('hours_by_date'), list) else []
    closes, notes = [], []
    for r in ranges:
        op, cl = r.get('open', r.get('opens')), r.get('close', r.get('closes'))
        days = str(r.get('days') or 'daily').lower()
        if iso(r.get('from')) and iso(r.get('to')) and days in ('daily', 'every day', ''):
            closes.append({k: v for k, v in (('from', r['from']), ('to', r['to']), ('opens', op if hm(op) else None), ('time', cl if hm(cl) else None)) if v})
        else:
            notes.append(f"{r.get('from')} to {r.get('to')} ({days}): {op or '?'}–{cl or '?'}")
    if not closes and hm(o.get('closes')):
        closes = [{'time': o['closes']}]
        if hm(o.get('opens')): closes[0]['opens'] = o['opens']
    out['closes'] = closes or None
    op = o.get('opens')
    out['opens'] = op if hm(op) else (closes[0].get('opens') if closes else None)
    out['season'] = season_of(o)
    rs = (resort_season or {}).get(o.get('resort'))
    if not out['season'] and rs:
        out['season'] = rs['season']; out['season_note'] = rs['note']
        o = {**o, 'confirm': o.get('confirm') or rs.get('confirm')}
    if notes or o.get('runs_only_on') or o.get('season_note'):
        out['days_note'] = '; '.join(map(str, notes + [x for x in (o.get('runs_only_on'), o.get('season_note')) if x]))
    flag, note = confirm_of(o)
    if flag: out['confirm'] = True
    if note: out['confirm_note'] = note
    if o.get('note') or o.get('notes'): out['note'] = o.get('note') or o.get('notes')
    for k in ('sub_pack', 'resort'):                 # Portes du Soleil: which sub-pack / resort company (kept for scope calls)
        if o.get(k): out[k] = o[k]
    out['sources'] = o.get('sources') or ([o['source']] if o.get('source') else [])
    return out


def resort_seasons(doc):
    """Portes du Soleil follow-up: sector_seasons_2026_27.resorts [{resort, open_from, close}] -> {resort: season} for lifts with none"""
    out = {}
    for r in (doc.get('sector_seasons_2026_27') or {}).get('resorts', []):
        if iso(r.get('open_from')) or iso(r.get('close')):
            out[r['resort']] = {'season': {k: v for k, v in (('from', r.get('open_from')), ('to', r.get('close'))) if iso(v)},
                                'note': f"resort season from the research follow-up ({r.get('source')}" + (f"; close: {r['close_source']}" if r.get('close_source') else '') + ')',
                                'confirm': bool(r.get('confirm'))}
    return out


def run(o):
    out = {k: o.get(k) for k in ('name', 'sub_area', 'colour', 'kind', 'length_m', 'drop_m', 'top_m', 'bottom_m', 'status')}
    no = o.get('number') if o.get('number') is not None else o.get('no')
    out['no'] = str(no) if no is not None else None
    if o.get('lift_served'): out['lift'] = o['lift_served']
    if str(o.get('kind') or '').lower() == 'other': out['status'] = 'other'
    if not out['sub_area'] and o.get('zone'):
        out['sub_area'] = f"Zone {o['zone']}"; out['sub_area_note'] = 'no sub_area in the pack; its zone label is used (confirm on the piste map)'
    flag, note = confirm_of(o)
    if flag: out['confirm'] = True
    if note: out['confirm_note'] = note
    for k in ('sub_pack', 'resort'):                 # Portes du Soleil: which sub-pack / resort company (kept for scope calls)
        if o.get(k): out[k] = o[k]
    out['sources'] = o.get('sources') or ([o['source']] if o.get('source') else [])
    return out


def place(o, keys):
    out = {k: o.get(k) for k in keys}
    if 'apres' in out: out['apres'] = bool(out['apres'])
    if isinstance(out.get('near'), list): out['near'] = ', '.join(map(str, out['near']))
    if o.get('duplicate_of_feed_id') is not None:
        out['map'] = False; out['map_note'] = f"duplicate of feed id {o['duplicate_of_feed_id']} (research follow-up 3 Dec 2026): kept in the data, not drawn"
    flag, note = confirm_of(o)
    if flag: out['confirm'] = True
    if note: out['confirm_note'] = note
    out['sources'] = o.get('sources') or ([o['source']] if o.get('source') else [])
    return out


def transport(t):
    lines = []
    for i, l in enumerate(t.get('lines') or []):
        stops = l.get('stops') if isinstance(l.get('stops'), list) else [{'name': s} for s in l.get('stops_towards_lift') or []]
        stops = [{'name': s, 'lat': None, 'lon': None} if isinstance(s, str) else {k: s.get(k) for k in ('name', 'lat', 'lon', 'first', 'last') if k in ('name', 'lat', 'lon') or s.get(k)} for s in stops]
        lid = l.get('id') or re.sub(r'[^a-z0-9]+', '-', f"{l.get('sub_pack') or ''} {l.get('name') or i}".lower()).strip('-')
        out = {'id': lid, 'name': l.get('name'), 'kind': 'bus', 'operator': l.get('operator'), 'season': season_of(l),
               'free': l.get('free_with_skipass'), 'first': l.get('first') or l.get('first_from_lift'), 'last': l.get('last') or l.get('last_from_lift'),
               'frequency': l.get('frequency'), 'every_min': l.get('every_min') if isinstance(l.get('every_min'), (int, float)) else None,
               **({'every_min_windows': l['every_min_windows']} if l.get('every_min_windows') else {}), 'stops': stops}
        flag, note = confirm_of(l)
        if flag: out['confirm'] = True
        if note: out['confirm_note'] = note
        out['source'] = l.get('source')
        lines.append(out)
    access = []
    for a in t.get('lift_access') or []:
        if not a.get('nearest_stop'): continue
        stop = re.sub(r'\s*\([^)]*\)\s*$', '', a['nearest_stop']).strip()
        served = [l['id'] for l in lines if any((s.get('name') or '').strip().lower() == stop.lower() for s in l['stops'])]
        access.append({'lift': a.get('lift_name') or a.get('lift_no'), 'lift_no': a.get('lift_no'), 'stop': stop, 'lines': ', '.join(a['lines']) if isinstance(a.get('lines'), list) else (a.get('lines') or ', '.join(served)),
                       'walk_m': a.get('walk_m'), 'confirm': bool(a.get('confirm')), 'source': a.get('source')})
    return {'lines': lines, 'lift_access': access}


def main():
    if len(sys.argv) != 3: sys.exit(__doc__)
    pack, slug = pathlib.Path(sys.argv[1]), sys.argv[2]
    R = pack / 'research'
    D = SRC / 'regions' / slug / 'research'
    keep = D / 'pack'
    if keep.exists(): shutil.rmtree(keep)
    (keep / 'research').mkdir(parents=True)
    for f in pack.iterdir():
        if f.is_file() and f.suffix in ('.md', '.json'): shutil.copy2(f, keep / f.name)
    for f in R.iterdir():
        if f.is_file() and f.suffix in ('.md', '.json'): shutil.copy2(f, keep / 'research' / f.name)
    L = lambda f: json.loads((R / f).read_text())
    head = lambda doc: {'area': slug, 'checked': doc.get('checked'), 'converted_by': 'source/pipeline/pack2app.py from research/pack/ (field names only; values unchanged)'}
    li, ru, hu, sp, tr = (L(f) for f in ('lifts_official.json', 'runs_official.json', 'huts.json', 'spots.json', 'transport.json'))
    out = {
        'lifts_official.json': {**head(li), 'lifts': [lift(o, resort_seasons(li)) for o in li['lifts']]},
        'runs_official.json': {**head(ru), 'runs': [run(o) for o in ru['runs']], 'validation_runs': [run(o) for o in ru.get('validation_runs', [])]},
        'huts.json': {**head(hu), 'huts': [place(o, ('name', 'sub_area', 'village', 'lat', 'lon', 'ele_m', 'hours', 'phone', 'website', 'apres', 'note', 'near', 'on_official_map')) for o in hu['huts']]},
        'spots.json': {**head(sp), 'spots': [place(o, ('name', 'village', 'sub_area', 'lat', 'lon', 'kind', 'hours', 'phone', 'website', 'address', 'note')) for o in sp['spots']]},
        'transport.json': {**head(tr), **transport(tr)},
    }
    for f, doc in out.items(): (D / f).write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n')
    shutil.copy2(R / 'area_info.json', D / 'area_info.json')
    n = {f: len(next(v for k, v in d.items() if isinstance(v, list))) for f, d in out.items()}
    print(f'{slug}: wrote {", ".join(f"{f} {c}" for f, c in n.items())}; original pack in {keep.relative_to(SRC.parent)}')
    print(f"  lifts: {sum(1 for o in out['lifts_official.json']['lifts'] if o.get('confirm'))} with confirm, "
          f"{sum(1 for o in out['lifts_official.json']['lifts'] if o.get('base_m') is None)} without altitudes, "
          f"{sum(1 for o in out['lifts_official.json']['lifts'] if o.get('closes'))} with closing times")
    print(f"  runs: {sum(1 for o in out['runs_official.json']['runs'] if o.get('length_m'))} with length, "
          f"{sum(1 for o in out['runs_official.json']['runs'] if o.get('status') == 'other')} non-piste lines")
    print(f"  huts: {sum(1 for o in out['huts.json']['huts'] if o.get('lat') is None)} without coordinates; "
          f"transport: {sum(len(l['stops']) for l in out['transport.json']['lines'])} stops, "
          f"{sum(1 for l in out['transport.json']['lines'] for s in l['stops'] if s.get('lat') is not None)} with coordinates, "
          f"{len(out['transport.json']['lift_access'])} lift-access rows")


if __name__ == '__main__':
    main()
