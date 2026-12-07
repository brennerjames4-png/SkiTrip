# Live sample (Schmittenhöhe): one read of the operator's open-facilities page, 7 Dec 2026

Source: https://www.schmitten.at/en/Winter-on-the-mountain/Skiing/Open-slopes-facilities
One GET, HTTP 200, HTML (about 296 KB), no login, no key, plain browser-style User-Agent. This is a normal web page, not a feed: the lift status is in the HTML as icon markup (`aria-description="open"` / `"closed"`). **Research snapshot only. Terms restrict storage and reuse (see `terms.md`): the app does not poll this.** Only open/closed per lift is kept here. No timestamp on the page.

Season start printed on the page: 4 December 2026. At read time: 27 lift rows, 10 open, 17 closed (many lifts open 10-11 Dec).

Open: 15 trassXpress, 1 areitXpress, 2 Areitbahn II, 3 Areitbahn III, 5 Hirschkogel-Express, 6 Breiteckbahn, 12 Kettingbahn, 13 Glocknerbahn, 17 Kapellenbahn, 24 Schmidolins Zauberteppich.

Closed: 7 Schmittenhöhebahn (planned 11 Dec), 8 Sonnenalmbahn, 4 cityXpress (planned 10 Dec), 29 zellamseeXpress section I and 28 section II (planned 11 Dec), 9 Sonnkogelbahn, 10 Sonnengratbahn, 11 Hochzellerbahn, 16 Hahnkopflift, 19 Fallegglift, 20 Osthanglift, 21 Schmiedhoflift, 22 Hochmaisbahn, 23 Bambilift, 25 Enzianlift, 26 Ebenbergbahn, 27 Schmidolins Drachentunnel.

Identification: the leading number is the operator's lift number (matches the piste map; use as E2 `num`). The page also lists pistes (1-21, X routes) with "open from <date>" text.

## Kitzsteinhorn / Maiskogel: no sample
No request made. The Kitzsteinhorn "Ski Map & Opening Times" page embeds winter.intermaps.com (`/kitzsteinhorn?show=lifts,slopes`). Intermaps' robots.txt is `Disallow: /*/` (Allow only detail-info/tipp/gallery paths): recorded and stopped.
