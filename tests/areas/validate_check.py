"""Publish-time validation (assemble.validate): every real area passes, and broken copies of an area are rejected
before they could reach the catalogue. Works on throwaway copies in a temp folder. Run: python3 -I validate_check.py"""
import json, pathlib, shutil, sys, tempfile
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'source/pipeline'))
import assemble
idx = assemble.regions()
assert len(idx) >= 3 and all(r['v'] and r['sizes'] for r in idx)
src = ROOT / 'source/regions/campiglio-dolomiti'
def check(name, mutate):
    with tempfile.TemporaryDirectory() as t:
        d = pathlib.Path(t) / 'campiglio-dolomiti'; d.mkdir()
        for f in ['region.json'] + assemble.APP_FILES:
            if (src / f).is_file(): shutil.copy2(src / f, d / f)
        mutate(d)
        reg = json.loads((d / 'region.json').read_text())
        files = [f for f in assemble.APP_FILES if (d / f).is_file()]
        try: assemble.validate(d, reg, files)
        except SystemExit as e: print('rejected as expected:', name, '->', e); return
        raise AssertionError('not rejected: ' + name)
def edit(f, fn):
    def m(d): (d / f).write_text(fn((d / f).read_text()))
    return m
def region(fn):
    def m(d): r = json.loads((d / 'region.json').read_text()); fn(r); (d / 'region.json').write_text(json.dumps(r))
    return m
check('data.json cut short', edit('data.json', lambda s: s[:len(s) // 2]))
check('heightmap wrong size', edit('hm.txt', lambda s: s[:-400]))
check('heightmap not base64', edit('hm.txt', lambda s: '!!' + s))
check('empty spots.json', edit('spots.json', lambda s: ''))
check('markup in region.json', region(lambda r: r.update(name='<img src=x onerror=alert(1)>')))
check('script URL in region.json', region(lambda r: r.update(dataNotes='see javascript:alert(1)')))
check('no time zone', region(lambda r: r.pop('tz')))
check('bad bbox', region(lambda r: r['bbox'].update(s=50)))
check('bad minApp', region(lambda r: r.update(minApp=0)))
check('oversized file', lambda d: (d / 'roads.json').write_text('[' + '0,' * (assemble.MAX_FILE // 2) + '0]'))
# a live source with no adapter in this build only warns: the area still opens, without live status
with tempfile.TemporaryDirectory() as t:
    d = pathlib.Path(t) / 'campiglio-dolomiti'; shutil.copytree(src, d, ignore=shutil.ignore_patterns('raw', 'research', '*.md'))
    r = json.loads((d / 'region.json').read_text()); r['live'] = {'adapter': 'brandnew'}; (d / 'region.json').write_text(json.dumps(r))
    w = assemble.validate(d, r, [f for f in assemble.APP_FILES if (d / f).is_file()])
    assert any('brandnew' in x for x in w), w; print('warning as expected:', w[0])
print('validate_check: all', len(idx), 'areas pass; broken copies rejected')
