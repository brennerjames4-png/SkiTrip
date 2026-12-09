# Live sample (Obertauern): one read of the live page, 7 Dec 2026

Source: https://www.obertauern.com/en/winter/lift-systems.html (tourist board; page title "Open lifts & slopes"). One GET, plain browser-style User-Agent. The status is **server-rendered in the page HTML** (TYPO3 plugin "Obertauern Daten"): no JSON feed, no API call. Each row is `<tr class="od-obertauerndaten-row">` with a status icon, a lift-type icon, a two-digit `liftid`, a name and a type text.

Status icon: `1.gif` and `0.gif`. Read as 1 = open, 0 = closed (inferred from which lifts are the small early-season ones; the page has no legend): confirm.
Pistes: the page lists no pistes, only lifts, links, valley rides, night skiing, a baby park and "Guten Morgen" first-chair lifts. No timestamp on the page.

Section Lifte (26 rows): id, name, type, status
- 01 Zehnerkar, EUB gondola, 1
- 02 Schaidberg, 6-chair, 1
- 03 Plattenkar, Kombibahn, 1
- 04 Hundskogel, 6-chair, 1
- 05 Seekarspitz, 8-chair, 1
- 06 Monte Flu, 4-chair, 1
- 07 Kehrkopf, 4-chair, 1
- 08 Grünwaldkopf, Kombibahn, 1
- 09 Seekareck, 4-chair, 1
- 10 Panorama, 6-chair, 1
- 11 Schönalm, 4-chair, 1
- 12 Anger, 4-chair, 1
- 13 Achenrain, 4-chair, 1
- 14 Gamsleiten 1, 6-chair, 1
- 15 Sonnenlift 1, 2-chair, 1
- 16 Zentral, 4-chair, 1
- 17 Pernerlift, drag, 1
- 18 Edelweiß, 4-chair, 1
- 19 Übungslift, carpet, 1
- 20 Gamskarlift, drag, 0
- 21 Kringsalm, 6-chair, 1
- 22 Hochalm, 6-chair, 1
- 23 Sonnenlift 3, drag, 0
- 24 Schrotteralmlift, drag, 0
- 25 Kirchbühellift, drag, 0
- 26 Gamsleiten 2, 2-chair, 0

Other sections: Ski Verbindungen (4 links: Zehnerkar - Gamsleiten, Gamsleiten - Zehnerkar, Plattenkar - Schaidberg, Schaidberg - Plattenkar, all 1); Berg- und Talfahrten (01 Zehnerkar Talfahrt, 03 Plattenkar Fussgänger, 08 Grünwaldkopf Fussgänger, 18 Edelweiß Fussgänger, all 1); Nachtskilauf (18 Edelweiß, Monday and Thursday, 1); Bibo (18 Bibo-Bär park, 0); Guten Morgen (13 Achenrain, 14 Gamsleiten 1, 01 Zehnerkar, all 1).
Info box on the page: ski operation daily 09:00-16:00; Pernerlift open as a feeder until 12:00; free ski bus Radstadt - Lungau with a ski pass.

Matching: the two-digit id equals E2's `num` (E2 file has 26 lifts, same names). Parse by `liftid` + `liftname`.
