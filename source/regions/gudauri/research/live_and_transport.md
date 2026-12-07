# Gudauri: live status, transport, avalanche (E5, checked 2026-12-06)

Web fetch only; no feed was called. Thin data, gaps left as gaps.

## Live lift/slope status: none usable
- Operator is M.T.A. (Mountain Trails Agency; gudauri.com calls it Mountain Resorts Development Company). Its portal mta.ski (Georgian) is in "test mode". Home page shows Gudauri status "?" with 21 lifts and 41 trails in total. `/ka/today` ("Today in the mountains") only shows loading placeholders. No JSON endpoint was visible to our reader (JS-loaded). Robots: allow all. Terms: not readable (loaded by script).
- gudauri.com "Lifts today" has no per-lift status; it says status is published by MTA. gudauri.travel has no status feed (it is a reseller).
- Policy decision: no live status for Gudauri now. Re-check once mta.ski is out of test mode (find the feed through a normal browser network view; read terms first; one sample only). If the feed is open: every 10 min; if terms restrict: once a day or none.
- No sample saved (see `live_sample.txt`).
- Lift identification when it comes: names from gudauri.com piste map page (gondolas Good Aura, Kobi Pass, Kobi, Truso; chairs Pirveli, Soliko, Shino, New Gudauri, Kikilo, Kudebi; drags Snow Park, Zuma, Alpina, Bombora; carpet). Sadzele idle for seasons; Khada off operator list. MTA's own count: 21 lifts.
- Lift hours (feeds E2): gudauri.com says daily 10:00 to 17:00 in season, night skiing Fri/Sat 20:00 to 22:00 (not on the operator page; confirm). Season: gudauri.travel says opens 20 Dec 2026, no closing date.

## Transport: none found
- No public ski bus or shuttle between New Gudauri, Gudauri and Kobi appears on gudauri.com, gudauri.travel or mta.ski. Lifts link the areas (Kobi gondolas). `transport.json` has empty `lines` and `lift_access`. Only private Tbilisi transfers (EUR 75/110/160 per car, reseller). Unverified: hotel shuttles; ask the owner/resort.
- Winter road risk: the Gudauri-Kobi section of the Georgian Military Highway is closed to traffic by the National Environmental Agency when avalanche danger is high (news reports, 1tv.ge); Cross Pass closure forecast page: https://gudauri.travel/en/sovety-otdyhu-prozhivaniyu-gudauri/krestovi-pereval-zakrit.html

## Avalanche
- **A rated bulletin exists, but it is volunteer, not government:** Avalanche Georgia (Zvavi Saqartvelo, registered NGO), https://avalanche.ge/en/gudauri. Daily "issued 20:30, valid to 18:00", danger 1 to 5 (Low to Extreme), avalanche problems, travel advice, English. One region only: Gudauri (Kazbegi not listed). Currently "No Rating" (pre-season). Source: https://avalanche.ge/en/regions
- **Format: CAAML v6** per https://avalanche.ge/en/open-data ("Free to use, no key needed", no licence named). Endpoint URLs and region ids are NOT published; access is by email to zvavisaqartvelo@gmail.com. Conditions: credit and link to avalanche.ge, don't alter ratings/text, show validity period, contact them before using in a product. Owner action: someone must email them for the endpoint and region id. We did not contact anyone.
- Not an EAWS member (EAWS member list read: no Georgia). Nothing found saying it follows the EAWS matrix. Treat as "rated, unofficial, unproven coverage": the plan's "not rated, no off-piste content" fallback applies until endpoint, region id and season dates are confirmed.
- Government: National Environmental Agency (nea.gov.ge) issues avalanche danger statements for the Gudauri-Kobi road, relayed in news as words (high, minor), not as a published EAWS-style bulletin. No NEA bulletin page or CAAML found (the one URL tried was 404). Not usable as a rated source.
- Also mentioned by gudauri.com safety page: "read the official bulletin at avalanche.ge" (calls it official; it is NGO-run). gudauri.travel home has a "Forecast" control with no real link.
