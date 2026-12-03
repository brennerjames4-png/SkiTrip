# Sella Ronda: live status and transport

Checked 3 Dec 2026. Live pages were read in the built-in browser of the Claude desktop app (dolomitisuperski.com fails in WebFetch). Terms: see `terms.md`.

## 1. Live status source

### Primary: Dolomiti Superski live-info (one consortium covers all four valleys)
| Valley (our sub_area) | Lifts URL | Runs URL |
|---|---|---|
| Val Gardena | https://www.dolomitisuperski.com/en/live-info/lifts/groden-seiser-alm | https://www.dolomitisuperski.com/it/live-info/piste/val-gardena-alpe-di-siusi |
| Alta Badia | https://www.dolomitisuperski.com/en/live-info/lifts/alta-badia | https://www.dolomitisuperski.com/it/live-info/piste/alta-badia |
| Arabba-Marmolada | https://www.dolomitisuperski.com/en/live-info/lifts/arabba-marmolada | https://www.dolomitisuperski.com/it/live-info/piste/arabba-marmolada |
| Val di Fassa | https://www.dolomitisuperski.com/en/live-info/lifts/val-di-fassa-carezza | https://www.dolomitisuperski.com/it/live-info/piste/val-di-fassa-carezza |

Italian lift paths also exist (`/it/live-info/impianti/<area>`, with the Italian area slugs above). English slope paths (`/en/live-info/slopes/...`) return 404, so use the Italian slope pages. The status words are then Italian: `Aperto` / `Chiuso`.

**Format:** server-rendered HTML (no JSON feed or API found; the only XHR is a login widget). One page per valley holds every sector of that valley, including out-of-scope sectors (Alpe di Siusi, Alba-Ciampac, Carezza…): filter by our lift and run lists.

**Markup, lift pages** (sample: `live_sample_lifts.html`):
- Two twin containers: `div.itemsNameContainer_winter` and `div.itemsNameContainer_summer` (hidden). **Parse only `.itemsNameContainer_winter`**, or every lift shows up twice.
- Inside it, repeating pairs: `article.intro-section h3 strong` = sector name (e.g. "Selva - Dantercepies"), then `div.table-wrapper table.itemsTableList`.
- Row: `tr.tr-open-item` (open) or `tr.tr-close-item` (closed). Cells: `span.nr` (lift number), `p.title` (name; trim trailing spaces), `p.type-lift` (type text such as "Chairlift 6 with canopy"; icon class `icon-dss-lifts-<type>`), `p.status` (`icon-dss-check` + "Open" / `icon-dss-close` + "Closed"), `p.season time[datetime]` ×2 (ISO start and end), last cell `<p>HH:MM - HH:MM</p>` (hours; `00:00 - 00:00` = not published).
- Optional `button.tooltip-btn[data-bs-title]` after the name: a service note in HTML (seen: "Technical maintenance", "CLOSE", "Use against payment", and weekday hours like "Sa-Sa: 8.30-16:30 Mo-Th: 13:00-16:30"). Worth showing as a lift note.
- Skibus rows appear in the lift tables (type "Skibus", icon `icon-dss-lifts-skibus`). Skip them or map them to transport.

**Markup, slope pages** (sample: `live_sample_slopes.html`):
- No winter/summer twins. Each sector is its own `div.mt-med > div.container.medium > div.itemsNameContainer` block: `h3 strong` sector name, then `table.itemsTableList`.
- Row: `tr.tr-open-item` / `tr.tr-close-item`. Cells: `p.level.<easy|medium|hard> > span` (run number; **empty in Val Gardena**), `p.title` (name, trailing whitespace/newline), `p.status` ("Aperto" / "Chiuso"), `p.season time[datetime]` ×2.
- Level: easy = blue, medium = red, hard = black.

**How to match to our files:**
- Lifts: key = valley page + `span.nr`. Exception: Selva has number 40 twice (Dantercepies II gondola and the Mickey Mouse carpet), so use number + name when a number repeats. Lifts 24, 25, 27, 28, 31 (Passo Campolongo) appear on both the Alta Badia and Arabba pages; 151–154/156 (Col Rodella/Passo Sella) appear on both Val Gardena and Val di Fassa. Use one, and accept either.
- Runs: Alta Badia, Arabba-Marmolada and Val di Fassa: valley + number. Val Gardena: sector + name + level, because some names repeat with different levels (e.g. "Sef" red and "Sef" blue in S. Cristina-Ciampinoi).
- The season dates on the page are stale for some rows (Pradel–Salei 155, several Selva runs, and "Campo Freina" with an end date before its start date). Use status, not the season dates, for live display. Season dates come from our files.

**Update frequency:** not published on the page (no timestamp in the HTML). On 3 Dec 2026 (the day before the main opening), the pages already showed today's early openings (12 Val Gardena lifts open, e.g. Dantercepies I/II, and 5 Val Gardena / 4 Alta Badia runs open). That suggests updates at least daily. The DSS app (MyDolomiti) shows the same data.

**Access:** Cloudflare protects the site. A request without browser cookies got 403 "Just a moment...", and quick repeated requests were sometimes challenged too. A server-side parser needs testing by the main team. If it is blocked, use the backup.

### Backup: valgardena.it open lifts / open slopes
- https://www.valgardena.it/en/winter-holidays-dolomites/slopes-ski-lifts/open-lifts/ and `.../open-slopes/`. Readable with WebFetch, server-rendered HTML.
- Lists lifts for all DSS areas (including Alta Badia, Arabba, Marmolada, Canazei, Campitello) with number, name + type, and season. In the HTML we fetched, the "State" and "Operating hours" columns were **empty**. Only summary counts ("Open lifts: N") and a Sellaronda clockwise/anticlockwise status with an update time were filled. Per-lift status is probably filled in by script later. Not good enough as a per-lift source without a browser.
- Terms restrict commercial copying (see `terms.md`).

### Recommendation
Use the DSS live-info pages (lifts EN, runs IT), parse winter only, key as above. Read once a day until the main team confirms a server fetch passes Cloudflare and the terms question is settled; then every 10 minutes if cleared. If DSS blocks server fetches, there is no clean per-lift backup: show season dates only and flag it.

## 2. Transport summary
Full data, stops and sources in `transport.json`. Checked 3 Dec 2026.

- Val Gardena: Gröden Express 352/353/354 link Plan de Gralba, Selva, S. Cristina and Ortisei (352 only 4-21 Dec and 30 Mar-4 Apr; 353 from 22 Dec; 354 22 Dec-13 Mar). Free with the Val Gardena Guest Pass; tickets are not sold on board.
- Selva: bus 357 / skibus 22-23 runs about hourly 07:45-18:21 via Nives, Ciampinoi and Dantercepies (4 Dec-4 Apr). Skibus 21 covers Col Raiser-Ciampinoi-Dantercepies; S. Cristina has skibus 11/12/13 (Saslong) and bus 358 (Cristauta-Dosses-Col Raiser). Times for 11/12/13/21 are not readable (PDFs blocked by robots).
- Monte Pana-Saltria skibus: 4 Dec-29 Mar (expected), 09:00-16:25 on the DSS list. Guest Pass NOT valid. Ortisei village bus 355.1-355.4 runs about hourly 07:00-19:00.
- Alta Badia: bus 460 (Colfosco-Corvara-La Villa-Badia-Brunico) 04:45-21:05 from Colfosco; bus 465 La Villa-San Cassiano-Armentarola-Corvara about hourly; skibus 466.1-466.3 (new) loops in Corvara and Colfosco, 13 Dec-4 Apr. Guest Pass covers them, except the Badia ski bus.
- Badia-Piculin skibus 900/901: every 20 min, needs a Kronplatz or Südtirol Mobil pass; times unconfirmed.
- Arabba: Dolomitibus line 3 (Agordo-Caprile-Arabba) leaves Arabba 06:20-15:54 (Mon-Fri), paid. It does not reach Corvara. The Alleghe-Malga Ciapela-Padon skibus S42 is known only for 2025/26.
- Fassa: ski bus lines 1-5 (Penia-Alba-Canazei-Campitello) 3 Dec-4 Apr, PAID and not included in skipass or Guest Card (1 day EUR 4 / EUR 2 with Guest Card; 7 days EUR 20 / EUR 9). Canazei road train every 15 min, 19 Dec-14 Mar.
- Passes: no winter bus over Passo Gardena, Sella, Pordoi or Campolongo found. 471/472/473 are summer only (7 Jun-11 Oct 2026). After the last lift, the options in the sources are valley buses via Bolzano/Brunico or taxis.
- Coordinates: official ones exist only for 7 Alta Badia stops/sites (altabadia.org Google Maps links). Walking distances from stops to lifts are not published anywhere (all null).
- Confirm before shipping: first/last times from flattened PDFs, start-date conflicts (466, 355, 358: 3-5 Dec vs 13 Dec), and the Piculin and S42 timetables.
