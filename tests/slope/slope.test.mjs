// Slope overlay (Advanced Plus): source/regions/<slug>/slope.json from source/pipeline/slope_grid.py, and the app module
// source/app/slope.js (window.SlopeOverlay).
// Checks: every live area's file has a sane header, decodes (run-length cells, block heights) to the size it says, every
// cell code is a valid band/aspect, its stats match, it is well under 1 MB; the module decodes a synthetic grid exactly,
// flag() selects exactly the cells with a listed aspect inside [lower, upper] (flat and no-data cells never), [] clears,
// a missing or broken file leaves available() false and changes nothing; areas.js loads it as optional; the catalogue
// lists it under "extra" only.
// Run: node --test tests/slope/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'source');
const LIVE = ['campiglio-dolomiti', 'livigno', 'ski-arlberg', 'les-3-vallees', 'tignes-val-disere'];
const SOURCES = { 'campiglio-dolomiti': 'pat-lidar2009', livigno: 'lombardia-dtm5', 'ski-arlberg': 'glo30', 'les-3-vallees': 'ign-rgealti', 'tignes-val-disere': 'ign-rgealti' };
const ASP = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const read = (slug, f) => JSON.parse(fs.readFileSync(path.join(SRC, 'regions', slug, f), 'utf8'));
const SLOPE_JS = fs.readFileSync(path.join(SRC, 'app/slope.js'), 'utf8');

// independent decoder (not the module's)
function decode(j) {
  const r = Buffer.from(j.cells, 'base64'), out = [];
  for (let i = 0; i < r.length; i += 2) for (let k = 0; k <= r[i]; k++) out.push(r[i + 1]);
  return Uint8Array.from(out);
}
function rle(codes) {   // encoder for synthetic grids: (count-1, value) pairs
  const o = [];
  for (let i = 0; i < codes.length;) { let n = 1; while (i + n < codes.length && codes[i + n] === codes[i] && n < 256) n++; o.push(n - 1, codes[i]); i += n; }
  return Buffer.from(o).toString('base64');
}

for (const slug of LIVE) {
  test(`${slug}: slope.json header, size, codes and heights`, () => {
    const file = path.join(SRC, 'regions', slug, 'slope.json'), j = read(slug, 'slope.json'), reg = read(slug, 'region.json'), data = read(slug, 'data.json');
    assert.ok(fs.statSync(file).size < 700 * 1024, `${slug}: ${fs.statSync(file).size} bytes, well under 1 MB`);
    assert.equal(j.format, 1); assert.equal(j.slug, slug); assert.equal(j.enc, 'rle1');
    assert.equal(j.src, SOURCES[slug], 'best open source for the area');
    assert.equal(j.approx, j.src === 'glo30', 'approximate exactly when GLO-30');
    assert.equal(j.cell, j.src === 'glo30' ? 30 : 25);
    const m = j.sources[j.src]; assert.ok(m && m.name && m.licence && m.attribution && m.res, 'source has name, licence, attribution, resolution');
    assert.deepEqual(j.bands, [30, 35, 40]); assert.deepEqual(j.aspects, ASP);
    assert.ok(Number.isInteger(j.nx) && Number.isInteger(j.nz) && j.nx > 50 && j.nz > 50);
    // the grid sits inside the app's terrain box
    const g = data.grid;
    assert.ok(j.x0 >= g.x0 - 1e-6 && j.x0 + j.nx * j.cell <= g.x1 + 1e-6 && j.z0 >= -g.y1 - 1e-6 && j.z0 + j.nz * j.cell <= -g.y0 + 1e-6, 'inside the terrain box');
    const c = decode(j);
    assert.equal(c.length, j.nx * j.nz, 'run-length cells decode to nx x nz');
    const band = [0, 0, 0, 0]; let n = 0;
    for (const v of c) { if (v === 255) continue; assert.ok(v <= 35, `code ${v}`); band[Math.floor(v / 9)]++; n++; }
    assert.deepEqual(band, j.stats.band); assert.equal(n, j.stats.cells);
    assert.ok(n > 0.2 * c.length, 'most of the ski area has data');
    // every run and lift point is in a cell with data (the grid covers the ski area)
    let miss = 0, tot = 0;
    for (const o of [...data.runs, ...data.lifts]) for (let k = 0; k < o.p.length; k += 2) {
      const i = Math.floor((o.p[k] - j.x0) / j.cell), jj = Math.floor((o.p[k + 1] - j.z0) / j.cell); tot++;
      if (i < 0 || jj < 0 || i >= j.nx || jj >= j.nz || c[jj * j.nx + i] === 255) miss++;
    }
    assert.ok(miss / tot < 0.01, `${miss} of ${tot} run/lift points outside the grid`);
    // block heights: plausible altitudes for the area
    const h = Buffer.from(j.h.data, 'base64');
    assert.equal(h.length, j.h.nx * j.h.nz * 2); assert.equal(j.h.nx, Math.ceil(j.nx / j.h.block)); assert.equal(j.h.nz, Math.ceil(j.nz / j.h.block));
    const H = []; for (let i = 0; i < h.length; i += 2) { const v = h.readUInt16LE(i); if (v) H.push(v); }
    assert.ok(H.length > 0 && Math.min(...H) > reg.hBase - 100 && Math.max(...H) < 4000, `heights ${Math.min(...H)}-${Math.max(...H)} m`);
  });
}

// ---------- the module, in a sandbox with stand-ins for the map's scope ----------
function load(slope, { dev = false, hSmall = '' } = {}) {
  const added = [], small = { textContent: hSmall }, els = [];
  class Tex { constructor(d, w, h) { this.image = { data: d, width: w, height: h }; } }
  const THREE = { DataTexture: Tex, RGBAFormat: 1, UnsignedByteType: 2, LinearFilter: 3,
    Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, Color: class { constructor(c) { this.c = c; } },
    ShaderMaterial: class { constructor(o) { Object.assign(this, o); } }, Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; this.visible = true; } } };
  const mkEl = () => { const e = { style: {}, children: [], setAttribute() {}, appendChild(c) { this.children.push(c); }, querySelector: () => ({ textContent: '' }), set innerHTML(v) { this._h = v; }, get innerHTML() { return this._h; } }; els.push(e); return e; };
  const ctx = { RG: { slope }, REG: {}, THREE, scene: { add: m => added.push(m) }, tg: { terrain: true }, invalidate() {}, $: id => (id === 'hSmall' ? small : null),
    location: { search: dev ? '?dev=1' : '' }, atob: s => Buffer.from(s, 'base64').toString('binary'),
    document: { createElement: mkEl, head: mkEl(), body: mkEl() }, window: {} };
  vm.runInContext(SLOPE_JS, vm.createContext(ctx));
  return { S: ctx.window.SlopeOverlay, added, small, ctx };
}
// 4 x 3 synthetic grid, 25 m cells from (100, -200); codes = band*9 + aspect
//   row 0: N<30  NE 30-35  E 35-40  S>40
//   row 1: flat  no data   W<30    N 30-35
//   row 2: NE>40 E<30      N 35-40 NW 30-35
const CODES = [0, 10, 20, 31, 8, 255, 6, 9, 28, 2, 18, 16];
// block heights, block 2: blocks (0,0) (1,0) / (0,1) (1,1)
const synth = (over = {}) => Object.assign({ format: 1, slug: 'testarea', cell: 25, x0: 100, z0: -200, nx: 4, nz: 3, enc: 'rle1', cells: rle(CODES),
  h: { block: 2, nx: 2, nz: 2, enc: 'u16le', data: Buffer.from(Uint16Array.from([2000, 2200, 2600, 2800]).buffer).toString('base64') },
  src: 'pat-lidar2009', approx: false, sources: { 'pat-lidar2009': { name: 'Test DTM', res: '2 m', attribution: 'DTM: test attribution (CC BY 3.0 IT)' } } }, over);

test('SlopeOverlay: decodes a synthetic grid cell by cell', () => {
  const { S } = load(synth());
  assert.equal(S.available(), true);
  assert.deepEqual(JSON.parse(JSON.stringify(S.info())), { nx: 4, nz: 3, cell: 25, x0: 100, z0: -200, src: 'pat-lidar2009', approx: false, flagged: 0 });
  const at = (i, j) => S.cellAt(100 + i * 25 + 12, -200 + j * 25 + 12);
  assert.deepEqual([at(0, 0).label, at(0, 0).aspect], ['<30°', 'N']);
  assert.deepEqual([at(1, 0).band, at(1, 0).aspect], [1, 'NE']);
  assert.deepEqual([at(2, 0).band, at(2, 0).aspect], [2, 'E']);
  assert.deepEqual([at(3, 0).band, at(3, 0).label, at(3, 0).aspect], [3, '>40°', 'S']);
  assert.equal(at(0, 1).aspect, null, 'flat: no aspect');
  assert.equal(at(1, 1), null, 'no data');
  assert.deepEqual([at(3, 2).band, at(3, 2).aspect], [1, 'NW']);
  assert.equal(S.cellAt(99, -190), null, 'outside the grid'); assert.equal(S.cellAt(205, -190), null);
  // heights: cell (0,0) sits in block (0,0) at its corner: the block's own height there (no neighbour above / left)
  assert.equal(at(0, 0).h, 2000);
  // cell (2,1) lies between all four block centres (3/4 of the way east, 1/4 south): bilinear
  assert.equal(at(2, 1).h, 2000 * .25 * .75 + 2200 * .75 * .75 + 2600 * .25 * .25 + 2800 * .75 * .25);   // 2300
  assert.equal(S.isOn(), false, 'off by default');
});

test('SlopeOverlay.flag(): aspect and altitude selection, flat and no-data cells never, [] clears', () => {
  const { S } = load(synth());
  const flagged = () => { const o = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const c = S.cellAt(100 + i * 25 + 1, -200 + j * 25 + 1); if (c && c.flagged) o.push(`${i},${j}`); } return o; };
  // every aspect, no altitude limits: every cell with data and an aspect (not the flat one, not the empty one)
  assert.equal(S.flag([{ aspects: ASP, lower: null, upper: null }]), 10);
  assert.ok(!flagged().includes('0,1') && !flagged().includes('1,1'));
  // N only: (0,0), (3,1), (2,2)
  assert.equal(S.flag([{ aspects: ['N'], lower: null, upper: null }]), 3);
  assert.deepEqual(flagged(), ['0,0', '3,1', '2,2']);
  // N above 2,500 m: rows 1-2 on the right are high (blocks 2600 / 2800 below, 2200 above right)
  const hs = { '0,0': S.cellAt(112, -188).h, '3,1': S.cellAt(187, -163).h, '2,2': S.cellAt(162, -138).h };
  const above = Object.entries(hs).filter(([, h]) => h >= 2500).map(([k]) => k);
  assert.equal(S.flag([{ aspects: ['N'], lower: 2500, upper: null }]), above.length);
  assert.deepEqual(flagged(), ['0,0', '3,1', '2,2'].filter(k => above.includes(k)));
  // N below 2,100 m: only the low corner
  assert.equal(S.flag([{ aspects: ['N'], lower: null, upper: 2100 }]), 1); assert.deepEqual(flagged(), ['0,0']);
  // several entries: union; lower-case and unknown aspects
  assert.equal(S.flag([{ aspects: ['n'], upper: 2100 }, { aspects: ['NE', 'XX'], lower: 2500 }]), 1 + 1);
  assert.deepEqual(flagged().sort(), ['0,0', '0,2'].sort());
  // an entry with no known aspect is ignored; bad input is treated as empty
  assert.equal(S.flag([{ aspects: ['UP'] }]), 0); assert.equal(S.flag(null), 0); assert.equal(S.flag('N'), 0);
  // [] clears
  S.flag([{ aspects: ['N'] }]); assert.equal(S.flag([]), 0); assert.deepEqual(flagged(), []);
  assert.equal(S.info().flagged, 0);
});

test('SlopeOverlay.set(): builds one mesh on the terrain geometry on first show, hides without rebuilding; flags reach its texture', () => {
  const { S, added } = load(synth());
  assert.equal(added.length, 0, 'nothing is built until it is shown');
  S.flag([{ aspects: ['N'] }]);
  assert.equal(added.length, 0, 'flag() alone builds nothing');
  assert.equal(S.set(true), true); assert.equal(S.isOn(), true);
  assert.equal(added.length, 1); const m = added[0];
  assert.deepEqual(m.geometry, { terrain: true }, 'drawn on the terrain geometry'); assert.equal(m.visible, true);
  const col = m.material.uniforms.uC.value.image, fl = m.material.uniforms.uF.value.image;
  assert.deepEqual([col.width, col.height, fl.width, fl.height], [4, 3, 4, 3]);
  assert.equal(col.data[3], 0, '<30° has no tint'); assert.ok(col.data[3 * 4 + 3] > 0, '>40° is tinted'); assert.equal(col.data[5 * 4 + 3], 0, 'no data has no tint');
  const f = [...Array(12).keys()].filter(k => fl.data[k * 4] === 255); assert.deepEqual(f, [0, 7, 10], 'N cells flagged in the texture');
  S.flag([]); assert.ok([...Array(12).keys()].every(k => fl.data[k * 4] === 0), '[] clears the texture');
  S.set(false); assert.equal(m.visible, false); S.set(true); assert.equal(added.length, 1, 'shown again without a second mesh');
});

test('SlopeOverlay: a missing or broken file leaves it unavailable and changes nothing', () => {
  for (const [what, s] of [['missing', undefined], ['null', null], ['wrong format', synth({ format: 2 })], ['short cells', synth({ cells: rle(CODES.slice(0, 11)) })],
    ['long cells', synth({ cells: rle([...CODES, 0]) })], ['not base64', synth({ cells: '!!!' })], ['no size', synth({ nx: 0 })], ['huge', synth({ nx: 5000, nz: 5000 })]]) {
    const { S, added, small } = load(s, { dev: true, hSmall: 'Map data.' });
    assert.equal(S.available(), false, `${what}: unavailable`);
    assert.equal(S.set(true), false, `${what}: cannot be shown`); assert.equal(S.isOn(), false);
    assert.equal(S.flag([{ aspects: ['N'] }]), 0); assert.equal(S.info(), null); assert.equal(S.cellAt(110, -190), null);
    assert.equal(added.length, 0, `${what}: nothing drawn`); assert.equal(small.textContent, 'Map data.', `${what}: no credit added`);
  }
});

test('SlopeOverlay: credits the terrain source on the About line once, and only offers the dev buttons with ?dev=1', () => {
  const a = load(synth(), { hSmall: 'Map data. ' });
  assert.match(a.small.textContent, /Slope overlay: DTM: test attribution \(CC BY 3\.0 IT\)\./);
  const b = load(synth(), { hSmall: 'Run gradients: DTM: test attribution (CC BY 3.0 IT).' });
  assert.equal(b.small.textContent, 'Run gradients: DTM: test attribution (CC BY 3.0 IT).', 'already credited: not repeated');
  assert.equal(a.ctx.document.body.children.length, 0, 'no dev buttons without ?dev=1');
  const c = load(synth(), { dev: true });
  assert.equal(c.ctx.document.body.children.length, 1, 'dev buttons with ?dev=1'); assert.equal(c.S.isOn(), false, 'still off');
});

test('SlopeOverlay on the real Campiglio file: flags only listed aspects, fewer cells as the floor rises', () => {
  const { S } = load(read('campiglio-dolomiti', 'slope.json'));
  assert.equal(S.available(), true);
  const i = S.info(), all = S.flag([{ aspects: ASP }]), j = read('campiglio-dolomiti', 'slope.json'), c = decode(j);
  assert.equal(all, [...c].filter(v => v !== 255 && v % 9 !== 8).length, 'every aspect, no limits = every cell with an aspect');
  const n1 = S.flag([{ aspects: ['N', 'NE', 'E'], lower: 1500 }]), n2 = S.flag([{ aspects: ['N', 'NE', 'E'], lower: 2000 }]), n3 = S.flag([{ aspects: ['N', 'NE', 'E'], lower: 2400 }]);
  assert.ok(n1 > n2 && n2 > n3 && n3 > 0, `${n1} > ${n2} > ${n3}`);
  // sample cells: every flagged one is N/NE/E and at or above 2,400 m
  let seen = 0;
  for (let k = 0; k < i.nx * i.nz; k += 7) {
    const x = i.x0 + (k % i.nx) * i.cell + 1, z = i.z0 + Math.floor(k / i.nx) * i.cell + 1, cl = S.cellAt(x, z);
    if (cl && cl.flagged) { seen++; assert.ok(['N', 'NE', 'E'].includes(cl.aspect) && cl.h >= 2399.5, JSON.stringify(cl)); }
  }
  assert.ok(seen > 0);
});

// ---------- loading and shipping ----------
const AREAS_JS = fs.readFileSync(path.join(SRC, 'app/areas.js'), 'utf8');
function fn(src, name) {
  const i = src.indexOf(`function ${name}(`); assert.ok(i >= 0, `${name} found`);
  let d = 0, j = src.indexOf('{', i);
  for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; }
  return src.slice(i, j + 1);
}
test('app/areas.js build() loads slope.json as optional: missing or broken, the area still opens', async () => {
  const ctx = vm.createContext({ Promise, JSON });
  vm.runInContext(fn(AREAS_JS, 'build'), ctx);
  const files = { 'data.json': '{"runs":[],"lifts":[]}', 'hm.txt': 'AAAA', 'slope.json': '{"format":1}' };
  const get = f => f in files ? Promise.resolve(files[f]) : Promise.reject(new Error('404 ' + f));
  assert.deepEqual(JSON.parse(JSON.stringify((await ctx.build({ files: ['data.json', 'hm.txt', 'slope.json'] }, get)).slope)), { format: 1 });
  assert.equal((await ctx.build({ files: ['data.json', 'hm.txt'] }, get)).slope, null);
  files['slope.json'] = '{broken';
  assert.equal((await ctx.build({ files: ['data.json', 'hm.txt', 'slope.json'] }, get)).slope, null);
  assert.match(AREAS_JS, /const EXTRA=\[[^\]]*'slope\.json'/, 'downloads ask for it (kept on the phone for use offline)');
});

test('catalogue: slope.json is under "extra", never in "files"', { skip: !fs.existsSync(path.join(ROOT, 'regions/catalogue.json')) && 'run publish.py first' }, () => {
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'regions/catalogue.json'), 'utf8'));
  for (const e of cat.regions) {
    assert.ok(!e.files.some(f => f.name === 'slope.json'), `${e.slug}: not in files`);
    if (LIVE.includes(e.slug)) {
      assert.ok((e.extra || []).some(f => f.name === 'slope.json' && f.bytes > 0), `${e.slug}: under extra`);
      assert.equal(fs.readFileSync(path.join(ROOT, 'regions', e.slug, 'slope.json'), 'utf8'), fs.readFileSync(path.join(SRC, 'regions', e.slug, 'slope.json'), 'utf8'), `${e.slug}: published copy is current`);
    }
  }
  assert.match(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), /window\.SlopeOverlay=/, 'the module is in the published page');
});
