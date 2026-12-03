"""Which shown facts of a hut, spot, lift or run the research marks as unconfirmed (`confirm`), as short card keys.

Opt-in per area: region.json "showUnconfirmed": true. Without it build_region.py writes exactly what it wrote before, so
areas built earlier keep byte-identical files.

The research says what is unconfirmed in two ways: `confirm_fields` (a list of field names, sometimes with a few words:
"ele_m (DEM)", "daily hours") or, in the outside packs, `confirm: true` plus prose in `confirm_note` / a `confirm` list.
Both are read with the same keywords. Card keys:
  hrs  hours / opening / closing times / season dates      ph   phone
  e    elevation (huts)                                     pos  position on the map
  alt  lift station altitudes                               min  lift ride minutes
  len  run length                                           *    unconfirmed, nothing more specific (card says so once)
Fields the cards don't show (website, near, seats, live ids…) give no key."""
import re

KEYS = [  # (key, pattern) in order; an "exists" doubt is the whole card
    ('*', r'exist|still open|still operating|open in winter|open to (skiers|non)|which hut'),
    ('hrs', r'hour|clos|opens|opening|rest day|season|dates|last ride|nights'),
    ('ph', r'phone'),
    ('e', r'\bele|elevation'),
    ('alt', r'base_m|top_m|altitude'),
    ('min', r'ride'),
    ('len', r'length'),
    ('pos', r'position|coord'),
]
SHOWN = {'hut': {'*', 'hrs', 'ph', 'e', 'pos'}, 'spot': {'*', 'hrs', 'ph', 'pos'}, 'lift': {'*', 'hrs', 'alt', 'min'}, 'run': {'len'}}


def keys(o, kind):
    """card keys of `o` (a research row) that are unconfirmed, sorted; [] when nothing shown on the card is in doubt"""
    if not o.get('confirm') and not o.get('confirm_fields'): return []
    fields, c = o.get('confirm_fields'), o.get('confirm')
    if fields: texts = [str(f) for f in fields]
    else:
        texts = [o.get('confirm_note')] + (c if isinstance(c, list) else [c] if isinstance(c, str) else [])
        texts = [str(x) for x in texts if x]
    out = set()
    for t in texts:
        lo = t.lower()
        for k, pat in KEYS:
            if fields:                                   # a field name: its first match says what it is
                if re.search(pat, lo): out.add(k); break
            elif k != '*' and re.search(pat, lo): out.add(k)   # prose: every field it mentions
    out &= SHOWN[kind]
    if not texts and kind != 'run': out = {'*'}                 # confirm: true with no word on what: say it once
    return sorted(out)
