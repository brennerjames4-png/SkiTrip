# Skicircus Saalbach Hinterglemm Leogang Fieberbrunn: live status and transport

Checked 3 Dec 2026 (about 07:45-08:50 Europe/Vienna) in the built-in browser of the Claude desktop app. WebFetch was used for the other sites. Terms: see `terms.md`. Samples: `live_sample_lifts.html`, `live_sample_slopes.html` (an Intermaps JSON feed exists but robots.txt disallows it; no sample shipped, see section 1.4).

## 1. Live status source

### 1.1 Primary: saalbach.com "Lifts and Pistes"
- URL: https://www.saalbach.com/en/live-info/lifts-and-pistes (the slopes tab can also be opened with `?type=pisten`, but the same HTML already contains both tabs).
- **Format: server-rendered HTML.** The lift and slope rows are in the raw HTML (checked with a plain fetch of the page source: 227 rows = 70 lifts + 157 slopes). No XHR or JSON feeds them; the only data requests on the page are static assets. Two Intermaps map iframes (`#skicircus`, `#alpincard`) sit behind a cookie wall (CookieFirst category "advertising") and are not needed.
- Page structure (see samples): `div#lifte` (lifts) and `div#pisten` (slopes). Each row is `div.col > div.info-row.fz20`. Status icon: `span.state.state-open` (aria-label "operating") or `span.state.state-close` (aria-label "closed"). A third state "no status" (`state-inactive`) is in the legend but no row used it on 3 Dec.
- **Lift identification: the official code** (letter + number: A1, D1b, L13) in `span.fz16.mr10`, name as the text after it. 70 lifts = A1-A12, B1-B6, C1-C3, D1-D6 and D1b, E1-E6, F1-F8, G1-G3, H1-H6, I1-I6, L1-L13. Use the code as the key: the names differ between feeds ("Asitzbahn I" here, "Asitz cable car I" on Intermaps; D1 is "Reiterkogel I" here and "Reiterkogel" there).
- Groups: gondolas (6/30), chair lifts (5/22), t-bar lifts (2/18; includes practice lifts and carpets). The group is a lift type, not a village: map to villages with our own table.
- **Slope identification: the numeric/alphanumeric piste code only** (161a, 212b, 30) in `span.fz16` with colour class `text-state-easy|medium|difficult`. The list has **no names and no lengths**. 157 rows: 138 pistes (78 easy, 49 medium, 11 difficult) + 19 ski routes. Ski routes sit in their own group ("ski routes", counter 0/19), have no colour class and carry `data-oid` on the column; in that group the code is sometimes a loose text node after an empty `<span></span>` (4a) and sometimes inside the span (213): read the text of `div.col-xs-10`.
- **Status values:** open / closed (binary). No per-lift opening hours, no reason for closure, no wait times.
- **Update time stamp:** the site header carries `Last update: Today, HH:MM` (`span.text-grey.fz12`). It read 07:45 at about 07:45-07:47 local, so it looks like the render/refresh time of the page, not the time of the last status change; other fetches of related pages showed 05:37 and 16:30 (cached copies). The Intermaps feed behind it has its own `lastUpdate` (2026-12-03T01:59:31 at 07:46, i.e. nothing had changed since the early morning). Treat the page time as "fetched at", and use a content diff to detect changes.
- Order of rows: open rows come first, then closed ones; do not depend on it.
- **Top-bar counters** (every saalbach.com page): "13 operating lifts" and "16 opened slopes" (+ snow depth "45"). They equal the lists below.

### 1.2 Why 13/70 in the header and 26/120 in the footer
- 13/70 (and the group counters 6/30, 5/22, 2/18) count the 70 lifts of the **Skicircus** lists shown on the page.
- 26/120 in the footer block is the **Ticket Alliance ALPIN CARD** lift count: the feed behind the "Ticket Alliance Alpin Card" tab (https://winter.intermaps.com/alpin_card, 120 lifts, 26 open when read) contains the 70 Skicircus lifts plus the other ALPIN CARD areas (Zell am See-Schmittenhöhe, Kaprun-Kitzsteinhorn, etc.; titles such as Areitbahn, Schmittenhöhebahn, Gletscherjet, Panoramabahn). 26 = the 13 Skicircus + 13 other open lifts.
- The footer's "26/241" for slopes is not explained: the Alpin Card feed carries no slope rows (0 slopes, 0 routes) and the figure repeats the lift number 26. Do not use it.
- The Skicircus Intermaps feed has 73 lifts, not 70: the extra three are zellamseeXpress Sektion I and II (Viehhofen gondola, bottom 863 m, top 1920 m) and "Zauberteppich Alpincoaster". They are not on the saalbach.com list. Its slope list has 159 rows (the page shows 157).
- For the Skicircus lifts, saalbach.com counts only the 70, so our "open lifts" counter should be the 13/70 figure.

### 1.3 Season/opening state on 3 Dec 2026
Ski operation in the Skicircus is announced for 27.11.2026-04.04.2027 (saalbach.com operating hours, "subject to change"); Leogang and Saalbach pages say all main lifts and connecting runs open on **Fri 4 Dec 2026**. On 3 Dec 13 lifts and 16 slopes were already open:
- Open lifts: I1, I2, I4, B1, B2, H5, L1, L2, L5, L6, L7, A7, L9.
- Open slopes: 161a, 162, 163, 164, 165, 166, 206, 212a, 212b, 215, 219, 220, 222, 222a, 30, 37a. No ski route open.
- Hours of these lifts (saalbach.com "current lift operation"): B1+B2 08:30-16:15; A7 08:30-16:30; H5 09:00-16:15; I1+I2 08:30-16:00; I4 09:00-16:15; L1+L2 08:00-16:15; L5 09:00-16:00; L6 09:00-16:15; L7 09:00-16:00. Slope closure is daily 17:00-08:30.

### 1.4 The Intermaps JSON feed (found, but robots-disallowed)
- Endpoint: `https://winter.intermaps.com/saalbach_hinterglemm_leogang_fieberbrunn/data?lang=en` (and `/alpin_card/data?lang=en`), `application/json`, about 410 KB, `Cache-Control: no-cache`, server undertow. It is what the map and the iframes use; saalbach.com itself does not call it.
- Top-level keys: `lastUpdate` (local time, no zone), `lifts` (73), `slopes` (159), `routes` (111: winter hiking, sledding, fun parks, ski circuits, ski trails, and 50 "Bus line" segments), `pois` (a JSON string: type id to list; 48 "Ski bus" stops, 68 gastronomy, 16 ski depots, 3 train stations, webcams, etc.), `lookup` (JSON string).
- Item keys: `id` ("L_95347" for lifts, "R_95378" for slopes), `number` (Intermaps internal number, e.g. "31"; **not** the lift code; null for many), `type`, `subtitle` (e.g. "Mono-cable gondola", "Slopes, Easy"), `status` (lifts: open/closed; slopes: open/closed/unknown; routes and POIs: unknown), `searchdesc` (text with operating hours), and `popup` with `title` (**starts with the lift code**: "B1 12er KOGEL I"; for slopes title = piste code), `additional-info` (`length` m, `capacity` persons/h, `altitude-valley`, `altitude-mountain`; slopes `length`, `difficulty`), `oid`, `warning-messages`, `info.img`.
- It carries data the HTML list lacks (lengths, valley/mountain altitude, hours text, capacity) but **robots.txt of winter.intermaps.com disallows this path** (`Disallow: /*/`, only `/*/detail-info-*`, `/*/tipp-*`, `/*/gallery-*` are allowed; see `terms.md`). No sample is shipped (the Lead removed it because the path is robots-disallowed); the key list above is from viewing the map in a browser. Do not poll it. Ask Saalbach/Intermaps for permission if a feed is wanted.

### 1.5 Backups
| Source | What it gives | Verdict |
|---|---|---|
| https://www.saalfelden-leogang.com/Current-lift-operation (Leogang) | Editorial HTML text, hand-written: Leogang and Saalbach lifts with hours, open slope codes, open huts. No Fieberbrunn rows. Same counters (13 lifts, 16 slopes) in the header. Banner says "open starting Friday 4 December" and also "open till 3 December" (contradiction). No time stamp. | Usable as a cross-check for hours, not for a parser (free text). robots allows. |
| https://www.saalbach.com/en/winter/ski-resort/current-liftoperation | The same editorial list on saalbach.com (code, name, hours; "Last update" in header). | Source for hours, not status. |
| https://winter.intermaps.com/saalbach_hinterglemm_leogang_fieberbrunn?lang=en (map page) | The path is allowed, but all data load from the disallowed `/data` endpoint. | Do not use. |
| https://www.kitzbueheler-alpen.com/de/pital/wi/ski/betriebszeiten.html (Fieberbrunn / Pillerseetal) | Planned hours only: Fieberbrunn lifts 08:15-16:30, season start 27.11.2026, main and connecting lifts and valley run from 4.12.2026, season end 4.4.2027. No live status. | Hours only. robots: Allow /. |
| https://www.fieberbrunn.com/saisonstart (Bergbahnen Fieberbrunn) | Linked from the page above as "ski and slope operations": not read. | Unchecked. |

There is no clean per-lift backup with a status per code. If the saalbach.com page fails, show season dates and flag the status as unknown.

### 1.6 Recommendation
1. Fetch `https://www.saalbach.com/en/live-info/lifts-and-pistes` with a plain GET, parse `div#lifte` and `div#pisten` (see samples). Build a map code to open/closed. For lifts: code = `span.fz16.mr10` text. For slopes: text of `span.fz16`, or, in the ski routes group, the trimmed text of `div.col-xs-10`.
2. Match to our files by official code (lift `no` = A1... L13; run `no` = 161a, 212b...). Names: ignore. Ski route rows have their own codes (4a, 124e, 213...): match on the exact code string and keep the two groups apart.
3. Sanity check: sum of `state-open` rows in `#lifte` must equal the "X/70" counter in `h2 + .open-info` and the top-bar number. Alert if a lift code disappears or a new one appears.
4. Cadence: **terms are unclear** (see `terms.md`), so start with once a day outside the season and decide before using the 10-minute policy. robots.txt allows the path.
5. Hours per lift: not in the status HTML. Take from `lifts_official.json` (core hours, "extending single operating hours is possible").

### 1.7 Code lists seen on 3 Dec 2026
- Lifts (70): gondolas I1 B1 L1 B2 L2 I2 D1 G1 F1 D1b H1 A1 E1 C1 H2 A2 E2 F2 F3 B3 A3 L3 E4 B4 A4 L4 E5 A6 E6 A9; chairs I4 L5 H5 L6 L7 D2 G2 C2 E3 D3 G3 C3 I3 H3 H4 F4 B5 D5 A5 D6 L8 F8; t-bars/practice A7 L9 D4 F5 I5 F6 B6 I6 H6 F7 A8 A10 L10 A11 L11 A12 L12 L13.
- Slopes (138 pistes):
- easy (blue), 78: 1c 2 2a 4 7 10 11 11a 12 13 14 15 30 31 31a 32 37 38 50 50a 51 56 57 58 70 70a 73 74 76 79 80 82 84 86 86a 87 101 102 103 104 106 107 107b 108 110b 123a 124 145 146 147 151 152 152a 155 156 157 158 162 162b 163 164 165 166 168 169 200 203 204 206 211 212 212a 214 215 217 219 219a 222
- medium (red), 49: 1 3 3a 5 8 8a 33 34 35 36a 37a 40 52 53 54 71 72 77 78 81 83 85 105 108a 109 110 110a 121 121b 122 122a 123 125 148 153 153a 159 160 161 161a 162a 201 205 211a 212b 218 220 221 222a
- difficult (black), 11: 1a 1b 7a 36 40a 40b 55 121a 202 205a 216
- Ski routes (19): 4a 9 40a 75 103d 110d 121d 122d 124d 124e 125d 150 203a 207 208 208a 209 210 213.

## 2. Transport summary
Full data (stops, first/last, season, sources) in `transport.json`: 13 lines, 34 lift-access rows, 9 village links, 11 gaps. Checked 3 Dec 2026. All ski buses are **free with the ski pass**; saalbach.com says the Guest Mobility Ticket is for regular buses, not for the ski bus.

- **Glemmtal ski bus** (Viehhofen - Schönleitenbahn - Saalbach - Hinterglemm - Mitterlengau, 36 stops, along the L111): every 20 or 30 min 08:30-17:00 (saalbach.com). Operator named only in the 2024/25 PDF (Postbus). 2026/27 plan is a PDF on a robots-disallowed path, so first/last for 2026/27 are not confirmed (2024/25: about 07:38 to 17:24).
- **Viehhofen - Schönleitenbahn skibus** 11.12.2026-04.04.2027, 08:20-16:50 window, every 10 min in peak (19.12.-12.03.), every 20 min and hourly midday in low season. Viehhofen-Mitterlengau skibus 04.-18.12.2026 and 30.03.-04.04.2027. Viehhofen-12er KOGEL ran 27.11.-03.12.2026 (finished).
- **Bus 680** Zell am See - Maishofen - Viehhofen - Saalbach - Hinterglemm (and on to Saalfelden): about 06:00 to 20:00, no stated headway. Timetable read is valid from 14.12.2025; confirm the 2027 version.
- **Leogang:** Skibus Leogang (13 stops, Asitz Bahn and Steinberg Bahn) Sat+Sun 28.11.-06.12., 7-8.12. and daily 12.12.2026-04.04.2027; Skibus Saalfelden daily 18.12.2026-29.03.2027; Postbus 690 Saalfelden-Hochfilzen 27.11.2026-04.04.2027 (free with ski pass for skiing). Times not extractable.
- **Fieberbrunn - Leogang skibus** (15 stops via Hochfilzen and Hütten): 7 trips a day each way, 08:16-16:40 from Fieberbrunn Bergbahnen and 08:50-17:15 from Leogang Krallerhof, about 28 min, daily 18.12.2026-04.04.2027 (weekends 4-8 and 11-13 Dec before). Regiobus 8302 Hochfilzen-Fieberbrunn-Waidring 19.12.2026-29.03.2027, first 05:53, last 18:57 (Mon-Fri).
- **Last-lift risk:** the pages say outright that there is **no ski bus between Saalbach Hinterglemm and Leogang, nor between Saalbach Hinterglemm and Fieberbrunn**. The only links are by ski. Lifts close about 16:00-16:30 (slope closure 17:00). From Leogang the last Fieberbrunn bus leaves Krallerhof at 17:15; from Fieberbrunn at 16:40. Getting back to Saalbach after missing the last lift means a public-transport chain via Saalfelden (bus 680) or a taxi (no taxi source read).
- **Coordinates:** none official. Walking distances: none published. Only 8 of 34 lift bottoms could be tied to a stop (by name).
