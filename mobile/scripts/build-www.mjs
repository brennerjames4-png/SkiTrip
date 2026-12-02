// Builds mobile/www from the published site: the same page, but with three.js and the Archivo font bundled
// locally so the app works offline and makes no third-party requests for them. Every ski area's files (regions/<slug>/,
// written by publish.py) are bundled too, so any area opens offline in the app.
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
if (!fs.existsSync(path.join(ROOT, 'regions'))) throw new Error('build-www: no regions/ at the repo root; run python3 source/pipeline/publish.py first');
fs.cpSync(path.join(ROOT, 'regions'), path.join(WWW, 'regions'), { recursive: true });
console.log('mobile/www built:', fs.readdirSync(WWW).join(', '));
