// Builds mobile/www from the published site: the same page, but with three.js and the Archivo font bundled
// locally so the app works offline and makes no third-party requests for them. No ski-area files are bundled: the app
// downloads an area from the website the first time it is opened and keeps it on the phone (source/app/areas.js), so the
// app doesn't grow with every area. The page's inlined area list stays as the fallback catalogue (names and versions).
// AREA_BASE=<url> (optional, test builds only) points the app's area downloads somewhere else, e.g. this Mac on Wi-Fi.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), M = path.resolve(here, '..'), ROOT = path.resolve(M, '..'), WWW = path.join(M, 'www');
fs.rmSync(WWW, { recursive: true, force: true }); fs.mkdirSync(path.join(WWW, 'vendor/fonts'), { recursive: true });
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const swap = (a, b) => { if (!html.includes(a)) throw new Error('build-www: expected to find ' + a.slice(0, 80)); html = html.replace(a, b); };
swap('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>', '<script src="vendor/three.min.js"></script>');
swap('<link rel="preconnect" href="https://fonts.googleapis.com">', '');
swap('<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;800&display=swap" rel="stylesheet">', '<link rel="stylesheet" href="vendor/archivo.css">');
// AREA_BASE: the site root or its regions/ folder, e.g. http://my-mac.local:8790/ for a phone test build (see README)
const areaBase = process.env.AREA_BASE ? new URL(process.env.AREA_BASE.replace(/\/?$/, '/')).href.replace(/(regions\/)?$/, 'regions/') : null;
if (areaBase) { swap("const AREA_BASE='https://brennerjames4-png.github.io/SkiTrip/regions/';", `const AREA_BASE=${JSON.stringify(areaBase)};`);
  console.warn('build-www: TEST BUILD, areas download from ' + areaBase + ' (not the website). Rebuild without AREA_BASE before release.'); }
fs.writeFileSync(path.join(WWW, 'index.html'), html);
fs.copyFileSync(path.join(M, 'node_modules/three/build/three.min.js'), path.join(WWW, 'vendor/three.min.js'));
// Archivo 400/600/800 (latin + latin-ext) from @fontsource
const fsrc = path.join(M, 'node_modules/@fontsource/archivo'); let css = '';
for (const w of [400, 600, 800]) for (const sub of ['latin', 'latin-ext']) {
  const f = `archivo-${sub}-${w}-normal.woff2`, p = path.join(fsrc, 'files', f); if (!fs.existsSync(p)) continue;
  fs.copyFileSync(p, path.join(WWW, 'vendor/fonts', f));
  css += `@font-face{font-family:Archivo;font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${f}) format('woff2')}\n`; }
fs.writeFileSync(path.join(WWW, 'vendor/archivo.css'), css);
for (const f of ['manifest.webmanifest', 'privacy.html']) fs.copyFileSync(path.join(ROOT, f), path.join(WWW, f));
fs.cpSync(path.join(ROOT, 'icons'), path.join(WWW, 'icons'), { recursive: true });
const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log('mobile/www built:', fs.readdirSync(WWW).join(', '), '·', (size(WWW) / 1048576).toFixed(2), 'MB (no area files; areas download from',
  areaBase || 'the website', ')');
