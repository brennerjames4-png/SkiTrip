"""Verifier (2 Dec 2026): an independent read of the saved les3vallees.com sample (not the app's parser), for hand spot-checks.
Prints valley | category | name | status tag | schedule | run dot colour, for every item whose name contains one of the args.
Run: python3 -I source/regions/les-3-vallees/checks/sample_rows.py <sample.html> name ...   (no network)"""
import re, sys, html
s = open(sys.argv[1], encoding='utf-8').read()
marks = list(re.finditer(r'prl__state-(action-name|table-action-name|track-item)"', s))
valley = cat = ''
want = [w.lower() for w in sys.argv[2:]]
for k, m in enumerate(marks):
    seg = s[m.end(): marks[k + 1].start() if k + 1 < len(marks) else len(s)]
    if m.group(1) == 'action-name': valley = html.unescape(re.sub(r'<[^>]+>', '', seg.split('</span>')[0][1:])).strip(); continue
    if m.group(1) == 'table-action-name': cat = html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<svg.*?</svg>', '', seg, flags=re.S).split('</span>')[0][1:])).strip(); continue
    nm = re.search(r'label-container">\s*<span>(.*?)</span>', seg, re.S)
    if not nm: continue
    name = html.unescape(nm.group(1)).strip()
    if want and not any(w in name.lower() for w in want): continue
    tag = (re.search(r'tag tag--([a-z]+)"', seg) or [None, '-'])[1]
    label = re.search(r'tag tag--[a-z]+"[^>]*>(.*?)</', seg, re.S)
    sch = re.search(r'label-schedule">\s*([^<]*)<', seg)
    dot = re.search(r'<circle[^>]*fill="([^"]+)"', seg.split('prl__state-track-tag')[0])
    print(f"{valley:28} | {cat:18} | {name:24} | {tag:8} {html.unescape(re.sub(r'<[^>]+>','',label.group(1))).strip() if label else '':22} | {sch.group(1).strip() if sch else '':12} | {dot.group(1) if dot else ''}")
