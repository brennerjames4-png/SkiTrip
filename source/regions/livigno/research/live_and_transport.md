# Livigno: live status and transport (E5)

Checked 1 Dec 2026, about 21:15–21:40 Europe/Rome. Each public page was fetched once or twice. Facts only. Every claim has a source URL. Items marked **confirm** were not settled.

Files in this folder:
- `transport.json`: bus and shuttle lines, stops with lat/lon, times, and the lift-to-stop table.
- `live_sample_skipass_lifts.html`: **primary source** sample, trimmed to the status markup.
- `live_sample_skipass_widget.json`: the raw JSON summary from the same site's admin-ajax.
- `live_sample_carosello_lifts.html`: Carosello 3000's own table, trimmed.
- `live_sample_livigno_eu_lifts.html`: livigno.eu Infolive, trimmed.
- `live_sample_mottolino.json`: Mottolino slopes and lifts, read from the rendered page because the site gives curl a 403.

---

## 1. Recommendation

| | Source | Why |
|---|---|---|
| **Primary (lifts)** | `https://www.skipasslivigno.com/en/lifts-and-slopes/` | The joint Skipass Livigno site. Covers **all 32 lifts** on both sides and Trepalle, keyed by the area's official lift numbers (1–30, with 17a/17b and 29a/29b). Server-rendered HTML with open/closed per lift. The same page also has per-lift hours, arrival altitude, vertical rise, lat/lng and season dates, plus a lift-to-slope table (82 rows, 74 slopes). |
| **Fallback (lifts)** | `https://www.carosello3000.com/en/winter/my3000-live/open-ski-lifts-livigno` for lifts 11–16, then the season calendar | It has an hour-level "current status" and base/top altitudes, but covers the Carosello side only. livigno.eu Infolive lists only 6 lifts today (see 2.3), so it is not a usable fallback. |
| **Slopes** | Work it out from lift status, using the lift-to-slope table on the primary page. Use the aggregate "% slopes open" from the widget JSON as the summary figure. | No official source gives per-slope status for the whole area. Only Mottolino does (its side only), and it blocks non-browser clients (see 2.4). |

The adapter's job: fetch the primary page once every 10 minutes (as Campiglio does), parse the 32 rows, and match each row by **lift number** (see 3).

## 2. Live sources in detail

### 2.1 skipasslivigno.com (PRIMARY)
- **URL:** https://www.skipasslivigno.com/en/lifts-and-slopes/ (also `/it/`, `/de/`). Sample: `live_sample_skipass_lifts.html`.
- **Format:** WordPress/Elementor, **server-rendered HTML**. The status is in the HTML itself, with no XHR needed. Behind Cloudflare (`cf-cache-status: DYNAMIC`). curl with a browser User-Agent got 200.
- **Block 1, status table:** `section.one-col-title-text-resorts-table`, one `div.one-col-title-text-resorts-table__resort` per lift:
  - `…__resort-number` holds `N.&nbsp;17a`
  - `i.…__resort-icon icon-seggiovie|icon-skilift|icon-impianti` gives the type: chair / drag / gondola
  - `…__resort-name` holds e.g. "Teola Pianoni bassi chair lift"
  - the class `…__resort-state--opened` or `--closed` gives the status
  - Today: 21 open, 11 closed.
- **Block 2, lift cards:** `section.filterable-cards`, one `div.resort-card` per lift:
  - `data-category` gives the type: 1017 gondola, 1019 chair, 1021 drag
  - `resort-card__state--open|--close`
  - the modal holds seats, hourly capacity, horizontal length, **vertical rise**, **arrival altitude** (Italian decimal comma, e.g. `2363,29 m`), opening hours (`every day, 08:30 - 16:30`), expected season dates (`28/11/26 - 02/05/27`), "Current status" and "Season status", and the lift's `data-lat`/`data-lng`
  - Gaps: arrival altitude is missing for lifts 13, 17b and 19.
- **Block 3, slope table:** `section.one-col-title-text-slopes-table`, with columns lift n. / name of lift / name of slope / difficulty (`custom-bullet--blue|red|black`). It has 82 rows (one slope can sit under two lifts) covering 74 slope names. No per-slope status.
- **Summary JSON:** `POST https://www.skipasslivigno.com/wp/wp-admin/admin-ajax.php` with `action=getSkipassWidgetData&lang=en` returns `{"livignoLive":"<html>"}`. The HTML holds the temperature, `21/32` open lifts, snow `29 cm / 0 cm`, webcams `4/4`, and `65%` slopes open. Sample: `live_sample_skipass_widget.json`. This is the only area-wide slope figure found.
- **What "open" means:** at 21:20 (after closing) the page still showed lifts as open, and its "Current status" equalled "Season status" on every card. So the flag means **runs today** (day-level), not "turning right now". Combine it with the per-lift hours for "Open now", as `status.js` already does with `from`/`to`. livigno.eu says the openings are updated by the Livigno ski pass office and may not be real-time ([livigno.eu/en/lifts](https://www.livigno.eu/en/lifts)).
- **Update frequency:** not stated anywhere. Headers: `cache-control: no-cache, must-revalidate, max-age=0, no-store, private` on admin-ajax; the page itself is Cloudflare DYNAMIC. **confirm** by re-reading on a morning when status changes.
- **CORS:** no `Access-Control-Allow-Origin` header (sent with `Origin: https://example.github.io`). So: the website goes through the trip API, the app through native HTTP, the same as Campiglio.
- **robots.txt:** disallows only `/wp/wp-admin/` (and allows `admin-ajax.php`) ([robots.txt](https://www.skipasslivigno.com/robots.txt)).
- **Terms:** no terms-of-use page found. The footer links only privacy/cookie policies ([privacy-cookie-policy](https://www.skipasslivigno.com/en/privacy-cookie-policy/)), and none of them mentions automated access. Footer: "Copyright 2026". There is no open-data licence. The safe use is to read the status and keep it no longer than the same day, as with Campiglio. **confirm** with the owner if a formal OK is wanted.

### 2.2 carosello3000.com (fallback for lifts 11–16)
- **URL:** https://www.carosello3000.com/en/winter/my3000-live/open-ski-lifts-livigno (IT: `/it/inverno/my3000-live/impianti-aperti-livigno`). Sample: `live_sample_carosello_lifts.html`.
- **Format:** Joomla, server-rendered **div-table** (`div.kwTabImpianti.kwDesktop`, rows `div.kwTableRow|kwTableRowGrey`). The same table repeats for tablet and mobile, so take the `kwDesktop` one only.
- **Fields:** name (e.g. CAROSELLO 3000 I), NUMBER (11–16), DEPARTURE and ARRIVAL altitude (e.g. 1884 m / 2232 m), GAP, CURRENT STATUS, SEASONAL STATUS. The text is `Open`/`Close`, and the icon is `impianto-aperto|chiuso(-season).svg`. A second table covers the fun parks (The Beach snowpark, Kids Cross).
- **What "current" means:** at 21:20, CURRENT showed Close and SEASONAL showed Open, so CURRENT is the **hour-level** state.
- **Headers:** `cache-control: no-store, no-cache`, `last-modified` = request time, so it is generated live. No CORS header.
- **robots.txt:** standard Joomla; disallows `/components/`, `/modules/`, `/pdf/` and `*.pdf`, but not the live page ([robots.txt](https://www.carosello3000.com/robots.txt)). No terms of use, only [privacy](https://www.carosello3000.com/en/privacy-policy).
- Its slopes page (`/en/winter/pistes-and-fun-parks/livigno-ski-pistes`) has length, gap and gradient per run but **no status**.

### 2.3 livigno.eu "Infolive" (not recommended)
- **URL:** https://www.livigno.eu/en/lifts (IT: `/impianti-di-risalita`). Sample: `live_sample_livigno_eu_lifts.html`. `/en/infolive` returns 404.
- **Format:** HubSpot CMS, server-rendered Bootstrap accordion `div.accordion-item`:
  - `h3` holds `NAME <span>(Open)</span>`, then the type
  - `span.circle-status success|…`
  - `p.specs` hold Lift number, Hourly flow, Length, Altitude difference, Arrival altitude, Seats, Opening time, Closing time, Current status, Seasonal state, ski-pass points, and winter and summer dates
  - The page also has a JS array `let points=[{id,position_x,position_y,statusClass,statusTitle,title}]`, which are pixel positions on their own map image (not lat/lon).
- **Problems:**
  1. It lists only **6 lifts** today (3, 11, 12, 25, 27, 28), all open, against 32 on skipasslivigno.
  2. The intro text is still the summer 2026 notice.
  3. The lift 28 (VALANDREA-VETTA) data looks like lift 4's: arrival 2708, rise 479. skipasslivigno gives lift 28 as arrival 2614.36 and rise 256.62, and lift 4 Valfin as 2707.70 and 479.4. **Conflict, passed to E2.**
  4. Headers show `x-hs-cache-control: s-maxage=36000` (10 h edge cache) and a pre-rendered timestamp, so the page can lag.
- **CORS:** none. **robots.txt:** disallows only HubSpot preview paths and `/livigno-next` ([robots.txt](https://www.livigno.eu/robots.txt)). Owner: APT Livigno, Azienda di Promozione e Sviluppo Turistico srl (footer). No terms of use, only [privacy](https://www.livigno.eu/en/privacy-policy).

### 2.4 mottolino.com (per-slope status, Mottolino side only, but blocked)
- **Slopes:** https://www.mottolino.com/en/winter/ski-area/lifts-and-slopes/slopes/ (redirects to `/en/slopes/`). It is server-rendered and **has per-run Open/Closed** (`span[aria-label=Open|Closed]`, `bg-success|bg-danger`). Each label is `N • NAME` with a colour class: `text-blue`, `text-danger` = red, none = black? (**confirm**). The detail fields are length, slope %, start, finish and drop. **21 runs listed** (numbers 2, 3, 5, 7, 8, 10, 11, 14–27). The intro says 27. These are Mottolino's own run numbers; whether they match the official piste map is E1's question.
- **Lifts:** https://www.mottolino.com/en/winter/ski-area/lifts-and-slopes/lifts/ lists 8 lifts with Open/Closed, type, seats, hours and arrival altitude, but **no lift number**. Today's statuses agree with skipasslivigno (1, 3, 4, 5, 6, 8 open; 2, 7 closed).
- **Blocked:** `curl` gets **HTTP 403**, even with full browser headers. WebFetch read the page, and the built-in browser loaded it after rejecting the cookie banner. The trip API (server-side) will very likely be refused, and the iPhone native HTTP may be too (**confirm**). So use it only as an optional extra in the app, never as the main source. Sample: `live_sample_mottolino.json`, read from the browser DOM. robots.txt disallows only `/wp/wp-admin/` ([robots.txt](https://www.mottolino.com/robots.txt)).

### 2.5 Other things found (do not use)
- `gen.livignoskiarea.ski/api/open/...` (news and events JSON used by sitas.ski): its **robots.txt is `Disallow: /`** and the root redirects to a login. No lift endpoint was looked for.
- `maps.livignoskiarea.ski` (the interactive map linked from sitas.ski) fails TLS: the certificate does not match the hostname.
- sitas.ski (lifts 25–30 operator): no live status on its pages ([piste](https://www.sitas.ski/ski-area/piste/)).
- Moovit shows real-time bus waiting times for Silvestri ([silvestribus news](https://www.silvestribus.it/it/novita/bus-livigno-tempi-attesa/)). It is an app with no open feed. Not for v1.

## 3. How a Livigno adapter matches rows to the map (vs Campiglio `status.js`)

- **Lifts: by number first.** skipasslivigno's `N. x` uses the same numbering as the official piste map and OSM. OSM aerialway ways carry `ref` = `1`…`30`, `17a`, `17b`, `29a`, `29b` (seen in the Overpass result, e.g. "San Rocco (17a)", "Valandrea (29b)"). Use `lifts_official.json` (E2) for the number on each map lift. Strip "N." and `&nbsp;` and compare lower-case (`17a`).
- **Lift backup check:** base = arrival − vertical rise from the card modal (decimal comma), checked against the map's zb/zt within 30 m, like `liveMatch`. On Carosello rows use DEPARTURE and ARRIVAL directly.
- **Name** is a last resort only: names differ between sources ("Mottolino Gondola" / "HQ GONDOLA" / "MOTTOLINO"; "Valfin Monte Neve" / "Valfin Monte della Neve").
- **Status meaning:** skipass "opened" = runs today. "Open now" = opened plus local time between that lift's hours from the card (`HH:MM - HH:MM`). Carosello's CURRENT can override lifts 11–16 if fetched.
- **Runs:** no per-run feed for the whole area. Suggested rule: a run is "Open today" if any lift listed against it in the skipass slope table (block 3) is open, else "Closed today". The slope table keys runs by **name** plus lift number, so match the map's run name (normalised) within that lift's sector. Run numbers are not used there. Show the widget's "% slopes open" in the summary line. This is an inference, so the UI should say "lift open" rather than "piste open" (**confirm with the Lead**).
- **Ignore:** the fun parks, the magic carpets (not in the 32), and livigno.eu.
- **Sanity check:** reject the reading if fewer than 25 rows parse (Campiglio uses 20).

## 4. Transport

Operator for all village lines: **Autoservizi Silvestri** ([silvestribus.it](https://www.silvestribus.it/it/trasporto-pubblico-livigno/)), on behalf of the municipality.
- **Free:** with **MyLivignoPass**, asked for at your accommodation (from 1 Jan 2026). Otherwise a TPL pass ([silvestribus](https://www.silvestribus.it/it/trasporto-pubblico-livigno/), [livigno.eu](https://www.livigno.eu/en/public-transports)).
- **Stop count:** livigno.eu says 55 stops in Livigno and 12 in Trepalle. The timetables print **89 directional stop codes** (`LIVnnn`).
- **Timetables:** the five winter PDFs (each 1 page, 160–250 kB) were read in scratch and **not saved**, because the URLs are stable and listed below.
- **Coordinates:** from OpenStreetMap `highway=bus_stop` nodes that belong to the Silvestri route relations (Overpass, 1 Dec 2026), matched by stop name (OSM names = timetable names minus the "Livigno, " prefix). All 187 stop entries got coordinates. 3 use the stop **opposite** (Italian "fr." = di fronte), within about 30 m, and are flagged `confirm`.

| Line | Colour | Season (printed) | First–last from first stop | Every | Stops | Ski-relevant stops |
|---|---|---|---|---|---|---|
| Linea Blu 1 | #402F92 | from 23 Nov 2026 | 06:25–20:15 (Dala Gesa) | 30 min | 48 | Cassana 30, Valandrea 29, Doss 18, San Rocco, Carosello 11, Amerikan 10, Palipert 9, Mottolino 3 |
| Linea Verde 2 | #2B8D3A | from 23 Nov 2026 | 06:50–19:35 | 30 min | 49 | Cassana 30, Valandrea 29, Mottolino 3, Amerikan 10, Palipert 9, Carosello 11 |
| Linea Rossa 3 | #EF4123 | **29 Nov–5 Dec 2026 only** | 08:13–18:53 | 40 min | 28 | Cassana, Valandrea, Doss, Carosello, **Teola 1**, Mottolino |
| Linea Gialla 4 | #F8EF23 | **29 Nov–5 Dec 2026 only** | 09:03–19:03 | 40 min | 29 | Cassana, Valandrea, Mottolino, **Teola 1**, Carosello |
| Linea 5 Trepalle (Marrone) | #8F5E2A | from 23 Nov 2026 | towards Trepalle 07:00–19:40, towards Livigno 07:17–19:58 | irregular, about 9 runs | 12 + 21 | Mottolino 3, Monte Sponda 5, Passo d'Eira (Yepi 7), Seggiovia 8 |

Notes:
- **Red and Yellow** are the lines that serve **Teola 1** (the hotels area) and are the practical Mottolino↔Carosello link. Their PDFs cover one early-season week (29 Nov–5 Dec). A later timetable will replace them, so they are flagged `confirm`.
- **Season end:** no end date is printed on Blue, Green or Trepalle (`to: null`, confirm). The ski season runs to 2/3 May 2027 ([skipasslivigno](https://www.skipasslivigno.com/en/lifts-and-slopes/)).
- **Trepalle line:** runs 1 and 6 run only on school days. Some runs skip the inner Trepalle loop (Presot, Plan/Ross, Li Pont Campetto).
- **Skilink** (free skier shuttle): two lines.
  - **South:** Carosello 3000 (11) ↔ Teola Pianoni Bassi (1).
  - **North:** Mottolino (3) ↔ Cassana (30) ↔ Valandrea/Botarel (29). OSM relations 16859050 and 16859088.
  - **Hours** on [skipasslivigno.com/en/skilink](https://www.skipasslivigno.com/en/skilink/): 08:00–11:15 and 12:15–16:00.
  - **Status on 1 Dec 2026: suspended.** The same page carries "service suspended, use local public transport". [carosello3000.com](https://www.carosello3000.com/en/winter/mountain-info/ski-link-livigno) says "temporarily unavailable", and the operator's current bus map file is named `Mappa2024-CompletaGEN24_noskilink`.
  - **Frequency conflict:** every 10 min ([skipasslivigno free-bus](https://www.skipasslivigno.com/en/free-bus/)) vs every 15 min, 09:45–16:00 (an older season text quoted in search results). Mottolino's lift page still names Skilink stops at the HQ gondola and Teola.
  - Modelled in `transport.json` with `"status":"suspended"` and `confirm`. **Routing should not use it until it is confirmed running. Use Red/Yellow (Teola) and Blue/Green (Mottolino 3 ↔ Carosello 11) instead.**
- **Lift-to-stop table** (`transport.json → lift_access`): 15 lift groups, built from the operator's ski-stop list ([silvestribus bus-sciatori](https://www.silvestribus.it/it/trasporto-urbano/bus-sciatori-livigno/), 2025/26 text) and straight-line distance from the OSM lift end to the stop. Examples: Mottolino 3 is 105 m from LIV119; Carosello 11 is 186 m from LIV022; Teola 1 is 69 m from LIV143; lift 25 Livigno-Tagliede is 174 m from LIV113 (Ostaria).
- **Out of scope for v1:** intercity buses ASL 705 (St. Moritz), 707 (Tirano), 815 (Zernez) and A072 (Bormio). They reach Livigno but do not link ski bases.

### Timetable sources
- https://www.silvestribus.it/app/uploads/2026/11/Linea-Blu-dal-23.11.2026.pdf
- https://www.silvestribus.it/app/uploads/2026/11/Linea-Verde-dal-23.11.2026.pdf
- https://www.silvestribus.it/app/uploads/2026/11/Linea-Rossa-dal-29.11.2026-al-05.12.2026.pdf
- https://www.silvestribus.it/app/uploads/2026/11/Linea-Gialla-dal-29.11.2026-al-05.12.2026.pdf
- https://www.silvestribus.it/app/uploads/2026/11/Linea-Marrone-dal-23.11.2026.pdf
- livigno.eu still links the older `2026.08.31_*.pdf` (summer/autumn) timetables: https://www.livigno.eu/en/public-transports. Use the Silvestri ones.

## 5. Gaps and conflicts

1. **No per-slope live status for the whole area.** Mottolino has it but blocks non-browser clients. The proposed lift-based rule is an inference (**confirm** with the Lead).
2. **Skilink:** it shows as suspended, with no 2026/27 timetable or frequency. Re-check later in December.
3. **Red and Yellow timetables** end 5 Dec 2026. Fetch the next ones from the Silvestri page.
4. **livigno.eu lift 28** data matches lift 4's (passed to E2). livigno.eu lists 6 of 32 lifts.
5. The skipass status update frequency is not stated, and the status flag is day-level, not live.
6. Skilink extra stops (cross-country ski centre, hotel Alexander, hotel Baita Montana) have no coordinates.
7. Mottolino run colour for the empty class (probably black) and how its run numbers relate to the official map are for E1.
