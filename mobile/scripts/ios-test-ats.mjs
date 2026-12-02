// Run by `npm run sync` after build-www. A phone test build (AREA_BASE=http://... npm run sync) downloads area files
// from this Mac over plain http on the Wi-Fi, which iOS App Transport Security blocks unless the app allows local
// networking. So: with an http AREA_BASE this adds to ios/App/App/Info.plist
//   NSAppTransportSecurity: {NSAllowsLocalNetworking: true}   (plain http only to .local names, bare host names and
//                                                               local IP addresses; the internet stays https-only)
//   NSLocalNetworkUsageDescription                              (the text of iOS's "find devices on your local network" prompt)
// and without one (the normal build) it removes both, so a release build has no ATS exception. Needs macOS plutil.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const PLIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../ios/App/App/Info.plist');
const pl = (...a) => execFileSync('plutil', [...a, PLIST], { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const has = k => { try { pl('-extract', k, 'raw'); return true; } catch (e) { return false; } };
const test = /^http:\/\//i.test(process.env.AREA_BASE || '');
if (test) {
  pl('-replace', 'NSAppTransportSecurity', '-json', '{"NSAllowsLocalNetworking":true}');
  pl('-replace', 'NSLocalNetworkUsageDescription', '-string', 'Test build: SkiTrip downloads ski-area maps from a computer on this Wi-Fi network.');
  console.warn('ios-test-ats: TEST BUILD, Info.plist allows plain http on the local network (NSAllowsLocalNetworking). Run npm run sync without AREA_BASE before release.');
} else {
  for (const k of ['NSAppTransportSecurity', 'NSLocalNetworkUsageDescription']) if (has(k)) pl('-remove', k);
  console.log('ios-test-ats: normal build, no App Transport Security exception in Info.plist');
}
pl('-lint');
