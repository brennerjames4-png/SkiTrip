// Run facts (source/regions/<slug>/run_facts.json, made by source/pipeline/run_facts.py).
// Checks: every named run of every live area has every field with sane values; the level-fit rules hold (steepest 50 m); the file loads
// through the app's own loader (app/areas.js build()) and is used by the run card's guard (template.html RF) only when it
// matches data.json; the published catalogue never lists it in "files" (installed app builds drop an entry naming a file
// they don't know) but under "extra".
// Run: node --test tests/runfacts/*.test.mjs   (Node 24 does not take a bare directory here; the catalogue test needs python3 source/pipeline/publish.py first; skipped otherwise)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'source');
const LIVE = ['livigno', 'ski-arlberg', 'campiglio-dolomiti', 'les-3-vallees', 'tignes-val-disere'];
const LEVELS = ['beginner', 'intermediate', 'advanced', 'advanced_plus'];
const FLOOR = { G: 'beginner', B: 'beginner', S: 'beginner', R: 'intermediate', P: 'intermediate', K: 'advanced', U: 'advanced_plus' };
const SOURCES = new Set(['glo30', 'ign-rgealti', 'lombardia-dtm5', 'pat-lidar2009', 'swissalti3d', 'bev-als-dtm', 'ideandorra-dtm5', 'ign-swisstopo']);
const read = (slug, f) => JSON.parse(fs.readFileSync(path.join(SRC, 'regions', slug, f), 'utf8'));
// the band numbers, read from the script so the test follows any tuning
const PY = fs.readFileSync(path.join(SRC, 'pipeline/run_facts.py'), 'utf8');
const num = k => +PY.match(new RegExp(`^${k} = ([\\d.]+)`, 'm'))[1];
const B_P50 = num('BEGINNER_PITCH50'), I_P50 = num('INTERMEDIATE_PITCH50'), MARGIN = num('GLO30_MARGIN');

for (const slug of LIVE) {
  test(`${slug}: run facts for every run, sane values`, () => {
    const data = read(slug, 'data.json'), rf = read(slug, 'run_facts.json'), reg = read(slug, 'region.json');
    assert.equal(rf.format, 1); assert.equal(rf.slug, slug);
    assert.equal(rf.facts.length, data.runs.length, 'one entry per data.json run');
    for (const [id, s] of Object.entries(rf.src)) {
      assert.ok(SOURCES.has(id), `known source ${id}`);
      assert.ok(s.name && s.licence && s.attribution && typeof s.approx === 'boolean', `source ${id} has name, licence, attribution`);
    }
    // altitude range of the area's terrain, with room either side
    const hb = reg.hBase, climbs = [];
    data.runs.forEach((r, i) => {
      const f = rf.facts[i], w = `${slug} run ${i} ${r.n || '(unnamed)'}`;
      assert.equal(f.n, r.n || '', `${w}: name matches data.json`);
      if (!r.n) return;
      for (const k of ['avg', 'max', 'pitch50']) assert.ok(Number.isFinite(f[k]) && f[k] >= 0 && f[k] <= 150, `${w}: ${k} ${f[k]}`);
      assert.ok(f.max >= f.pitch50 - 0.05, `${w}: max (20 m) ${f.max} >= pitch50 ${f.pitch50}`);
      assert.ok(f.pitch50 >= f.avg - 0.5 || f.len < 50, `${w}: pitch50 ${f.pitch50} >= avg ${f.avg}`);
      assert.ok(Array.isArray(f.asp) && ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].includes(f.asp[0]) && f.asp[1] >= 0 && f.asp[1] < 360, `${w}: aspect`);
      const sector = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(((f.asp[1] + 22.5) % 360) / 45)];
      assert.equal(sector, f.asp[0], `${w}: aspect label fits its degrees`);
      assert.ok(Number.isInteger(f.zTop) && Number.isInteger(f.zBot) && f.zTop >= f.zBot, `${w}: zTop ${f.zTop} >= zBot ${f.zBot}`);
      assert.ok(f.zBot > hb - 50 && f.zTop < 4000, `${w}: altitudes ${f.zBot}-${f.zTop} in range`);
      assert.ok(Number.isInteger(f.len) && f.len > 0 && Math.abs(f.len - r.L) <= Math.max(25, 0.1 * r.L), `${w}: len ${f.len} vs data.json L ${r.L}`);
      // avg is total descent ÷ length: at least drop ÷ length; more only on the few lines that climb on the way (a deep
      // hollow that isn't bridged, a climb at the start), counted below
      assert.ok(f.avg >= (f.zTop - f.zBot - 1) / Math.max(1, f.len) * 100 - 0.6, `${w}: avg ${f.avg} at least drop / len (altitudes are rounded)`);
      if (f.avg > (f.zTop - f.zBot + 1) / Math.max(1, f.len) * 100 + 0.6) climbs.push(w);
      for (const d of ['01-15', '03-15']) {
        const h = f.sun && f.sun[d];
        assert.ok(Array.isArray(h) && h.length === 10 && h.every(v => Number.isInteger(v) && v >= 0 && v <= 100), `${w}: sun ${d}`);
      }
      assert.ok(Array.isArray(f.fit) && LEVELS.includes(f.fit[0]) && typeof f.fit[1] === 'string' && f.fit[1].length > 5, `${w}: fit`);
      assert.ok(SOURCES.has(f.src) && f.src in rf.src, `${w}: src ${f.src}`);
    });
    assert.ok(climbs.length <= Math.max(2, 0.01 * data.runs.length), `${slug}: few runs climb on the way: ${climbs.join('; ')}`);
  });

  test(`${slug}: level fit rules`, () => {
    const data = read(slug, 'data.json'), rf = read(slug, 'run_facts.json');
    data.runs.forEach((r, i) => {
      const f = rf.facts[i], w = `${slug} run ${i} ${r.n || ''}`, lv = LEVELS.indexOf(f.fit[0]);
      assert.ok(lv >= LEVELS.indexOf(FLOOR[r.k] || 'beginner'), `${w}: ${r.k} run is never easier than its colour (${f.fit[0]})`);
      if (r.k === 'R' || r.k === 'K') assert.notEqual(f.fit[0], 'beginner', `${w}: a red or black is never beginner`);
      if (r.k === 'U') assert.equal(f.fit[0], 'advanced_plus', `${w}: marked ski routes are advanced_plus`);
      else assert.notEqual(f.fit[0], 'advanced_plus', `${w}: only marked ski routes are advanced_plus`);
      // owner decision 3 Dec 2026: bands on the steepest 50 m (pitch50); the GLO-30 margin applies to the beginner limit
      if (f.fit[0] === 'beginner') {
        const m = f.src === 'glo30' ? MARGIN : 0;
        assert.ok(f.pitch50 <= B_P50 - m, `${w}: beginner run has pitch50 ${f.pitch50} <= ${B_P50 - m}`);
        assert.ok('GBS'.includes(r.k), `${w}: only greens, blues and ski paths are beginner (${r.k})`);
      }
      if (f.fit[0] === 'intermediate') {
        assert.ok(f.pitch50 <= I_P50, `${w}: intermediate run has pitch50 ${f.pitch50} <= ${I_P50}`);
        assert.ok(r.k !== 'K' && r.k !== 'U', `${w}: a black or ski route is never intermediate`);
      }
      if (f.pitch50 > I_P50) assert.ok(lv >= 2, `${w}: pitch50 ${f.pitch50} over ${I_P50} is at least advanced`);
      if (r.k !== 'U' && 'GBS'.includes(r.k) && f.pitch50 <= B_P50 - (f.src === 'glo30' ? MARGIN : 0)) assert.equal(f.fit[0], 'beginner', `${w}: a gentle green/blue is beginner`);
    });
  });
}

test('a line that goes down and climbs back out is not flattened to 0% (Verifier S1)', () => {
  // Campiglio snowpark: down 46 m and back up; Les 3 Vallées Speedy Run: down 191 m and back up
  for (const [slug, name] of [['campiglio-dolomiti', 'Snowpark Marilleva Val Panciana'], ['les-3-vallees', "Speedy Run - Bump'N'Jump"]]) {
    const f = read(slug, 'run_facts.json').facts.find(x => x.n === name);
    assert.ok(f, `${slug} ${name} found`);
    assert.ok(f.avg > 3 && f.max > 10 && f.zTop - f.zBot > 30, `${slug} ${name}: avg ${f.avg}, max ${f.max}, drop ${f.zTop - f.zBot}`);
  }
});

// ---------- the app's loader and the run card's guard ----------
const AREAS_JS = fs.readFileSync(path.join(SRC, 'app/areas.js'), 'utf8');
const TEMPLATE = fs.readFileSync(path.join(SRC, 'app/template.html'), 'utf8');
function fn(src, name) {    // the source of one top-level `function name(...){...}` (brace matched)
  const i = src.indexOf(`function ${name}(`); assert.ok(i >= 0, `${name} found`);
  let d = 0, j = src.indexOf('{', i);
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; }
  return src.slice(i, j + 1);
}

test('app/areas.js build() loads run_facts.json, and an area without it (or with a broken copy) still opens', async () => {
  const ctx = vm.createContext({ Promise, JSON });
  vm.runInContext(fn(AREAS_JS, 'build'), ctx);
  const files = { 'data.json': '{"runs":[],"lifts":[]}', 'hm.txt': 'AAAA', 'run_facts.json': '{"format":1,"facts":[]}' };
  const get = f => f in files ? Promise.resolve(files[f]) : Promise.reject(new Error('404 ' + f));
  const a = await ctx.build({ files: ['data.json', 'hm.txt', 'run_facts.json'] }, get);
  assert.deepEqual(JSON.parse(JSON.stringify(a.runFacts)), { format: 1, facts: [] });
  const b = await ctx.build({ files: ['data.json', 'hm.txt'] }, get);
  assert.equal(b.runFacts, null);
  files['run_facts.json'] = '{broken';
  const c = await ctx.build({ files: ['data.json', 'hm.txt', 'run_facts.json'] }, get);
  assert.equal(c.runFacts, null, 'a broken copy is ignored');
});

test('template.html: run facts are used only when they match data.json', () => {
  const m = TEMPLATE.match(/const RF=\(\(\)=>\{[\s\S]*?return f\}\)\(\);/); assert.ok(m, 'RF guard found');
  const guard = (runs, facts) => vm.runInNewContext(m[0] + ';RF', { RG: { runFacts: facts }, D: { runs } });
  const runs = [{ n: 'A' }, { n: null }];
  const ok = { facts: [{ n: 'A' }, { n: '' }] };
  assert.equal(guard(runs, ok), ok);
  assert.equal(guard(runs, null), null);
  assert.equal(guard(runs, { facts: [{ n: 'A' }] }), null, 'count differs');
  assert.equal(guard(runs, { facts: [{ n: 'B' }, { n: '' }] }), null, 'name differs');
  // every live area's real file passes its own data.json
  for (const slug of LIVE) assert.ok(guard(read(slug, 'data.json').runs, read(slug, 'run_facts.json')), `${slug} file accepted`);
  assert.match(TEMPLATE, /Gradient about \$\{S\.avg\}% average, \$\{S\.max\}% at its steepest\$\{S\.src\?/);
});

test('catalogue: run_facts.json is under "extra", never in "files" (installed app builds would drop the area)', { skip: !fs.existsSync(path.join(ROOT, 'regions/catalogue.json')) && 'run publish.py first' }, () => {
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'regions/catalogue.json'), 'utf8'));
  // the FILES list of the build that is installed today (app/areas.js before run facts)
  const OLD = ['region.json', 'data.json', 'hm.txt', 'osm_towns.json', 'spots.json', 'roads.json', 'patches.json', 'runs_official.json', 'lifts_official.json', 'forest.txt'];
  for (const e of cat.regions) {
    assert.ok(e.files.every(f => OLD.includes(f.name)), `${e.slug}: every catalogue file is one an installed app knows`);
    if (LIVE.includes(e.slug)) {
      assert.ok((e.extra || []).some(f => f.name === 'run_facts.json' && f.bytes > 0), `${e.slug}: run_facts.json listed under extra`);
      assert.ok(fs.existsSync(path.join(ROOT, 'regions', e.slug, 'run_facts.json')), `${e.slug}: published`);
    }
  }
  // the new clean() keeps it
  const ctx = vm.createContext({});
  vm.runInContext(AREAS_JS.match(/const FILES=\[[^\]]*\];/)[0] + AREAS_JS.match(/const EXTRA=\[[^\]]*\];/)[0] +
    AREAS_JS.match(/const SLUG=[^\n]*/)[0] + fn(AREAS_JS, 'clean') + ';this.clean=clean', ctx);
  const liv = cat.regions.find(e => e.slug === 'livigno');
  assert.ok(ctx.clean(liv).files.includes('run_facts.json'));
});

// ---------- the app's download (iOS): run_facts.json is optional, whatever state it is in on the server ----------
// Loads the whole of app/areas.js as the app does (native, Filesystem plugin) with a fake server, and opens an area that
// isn't kept yet, so it downloads. A missing, failing or garbled run_facts.json must leave the area downloaded and opening
// (run card falls back to its own estimate); a good one is kept and used.
async function appOpen(runFacts) {
  const disk = new Map(), ls = new Map();
  const FS = {
    readFile: async ({ path: p }) => { if (!disk.has(p)) throw new Error('missing ' + p); return { data: disk.get(p) }; },
    writeFile: async ({ path: p, data }) => { disk.set(p, data); },
    rmdir: async ({ path: p }) => { for (const k of [...disk.keys()]) if (k.startsWith(p + '/')) disk.delete(k); },
    readdir: async ({ path: p }) => ({ files: [...new Set([...disk.keys()].filter(k => k.startsWith(p + '/')).map(k => k.slice(p.length + 1).split('/')[0]))] }),
  };
  const server = { 'region.json': '{"slug":"testarea","name":"Test area"}', 'data.json': '{"runs":[{"n":"A"}],"lifts":[]}', 'hm.txt': 'AAAA' };
  const fetch = async url => {
    const f = String(url).split('/').pop().split('?')[0];
    if (f === 'run_facts.json') {
      if (runFacts === 'throw') throw new TypeError('network');
      if (runFacts === '404') return { ok: false, status: 404, text: async () => 'not found' };
      return { ok: true, status: 200, body: null, text: async () => runFacts };
    }
    if (f in server) return { ok: true, status: 200, body: null, text: async () => server[f] };
    return { ok: false, status: 404, text: async () => '' };
  };
  const win = {
    SKI_REGIONS: [{ slug: 'testarea', name: 'Test area', v: 'abcdef12', default: true, files: ['data.json', 'hm.txt', 'run_facts.json'],
      sizes: { 'region.json': 40, 'data.json': 30, 'hm.txt': 4, 'run_facts.json': 20 } }],
    Capacitor: { isNativePlatform: () => true, isPluginAvailable: n => n === 'Filesystem', Plugins: { Filesystem: FS } },
    localStorage: { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) },
    location: { search: '' }, navigator: { onLine: true }, document: { getElementById: () => null },
    dispatchEvent() {}, CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } },
    fetch, URLSearchParams, TextDecoder, Promise, JSON, setTimeout: () => 0, console,
  };
  win.window = win;
  vm.runInContext(AREAS_JS, vm.createContext(win));
  const rg = await win.__RG_P;
  return { rg, manifest: JSON.parse(disk.get('areas/testarea/abcdef12/manifest.json')) };
}

test('app/areas.js download(): a missing, failing or garbled run_facts.json never stops an area downloading', async () => {
  for (const state of ['404', 'throw', '{"format":1,"facts":[{"n":"A"', 'not json at all']) {
    const { rg, manifest } = await appOpen(state);
    assert.equal(rg.data.runs[0].n, 'A', `${state}: the area opens`);
    assert.equal(rg.runFacts, null, `${state}: no run facts (the card uses its own estimate)`);
    assert.ok(!manifest.files.includes('run_facts.json'), `${state}: the broken file is not kept`);
  }
  const good = '{"format":1,"facts":[{"n":"A","avg":10}]}';
  const { rg, manifest } = await appOpen(good);
  assert.ok(manifest.files.includes('run_facts.json'), 'a good file is kept');
  assert.equal(rg.runFacts.facts[0].avg, 10, 'and used');
});
