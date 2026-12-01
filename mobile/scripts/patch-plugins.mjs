// Small source patches to native plugins in node_modules, applied after `npm install` (postinstall) and before every
// `npm run sync`. Xcode builds the plugins straight from node_modules (ios/App/CapApp-SPM/Package.swift), so the patch
// is what ends up in the app. Safe to run again: a patched file is left alone. If a plugin update moves the code, this
// stops with an error instead of quietly building the app without the patch.
//
// @capacitor-community/background-geolocation 1.3.1: always asks iOS for the best accuracy, which keeps the GPS chip on
// for as long as anything watches. The patch adds an `accuracy` option to addWatcher: "low" asks for ~100 m fixes
// (kCLLocationAccuracyHundredMeters), which iOS serves from Wi-Fi and cell towers, so the GPS can stay off while the app
// only waits for skiing to start or shares a rough position. Anything else keeps the plugin's own behaviour.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MARK = 'SkiTrip patch';
const patches = [{
  file: 'node_modules/@capacitor-community/background-geolocation/ios/Plugin/Swift/Plugin.swift',
  find: `            manager.desiredAccuracy = (
                externalPower
                ? kCLLocationAccuracyBestForNavigation
                : kCLLocationAccuracyBest
            )`,
  put: `            // ${MARK} (mobile/scripts/patch-plugins.mjs): accuracy "low" = ~100 m fixes from Wi-Fi and cell
            // towers, so the GPS chip can stay off. Anything else keeps the plugin's own choice.
            manager.desiredAccuracy = call.getString("accuracy") == "low"
                ? kCLLocationAccuracyHundredMeters
                : (
                    externalPower
                    ? kCLLocationAccuracyBestForNavigation
                    : kCLLocationAccuracyBest
                )`,
}];
let failed = false;
for (const p of patches) {
  const f = path.join(M, p.file);
  if (!fs.existsSync(f)) { console.log('patch-plugins: not installed yet, skipped', p.file); continue; }
  const src = fs.readFileSync(f, 'utf8');
  if (src.includes(MARK)) { console.log('patch-plugins: already patched', p.file); continue; }
  if (!src.includes(p.find)) { console.error('patch-plugins: code to patch not found (plugin updated?)', p.file); failed = true; continue; }
  fs.writeFileSync(f, src.replace(p.find, p.put)); console.log('patch-plugins: patched', p.file);
}
if (failed) process.exit(1);
