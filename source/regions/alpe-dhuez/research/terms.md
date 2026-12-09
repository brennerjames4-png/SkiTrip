# Alpe d'Huez: terms of use for live data (E5)

Checked 7 Dec 2026. Short quotes only. Nothing was signed up for or accepted.

## SATA Group (skipass.alpedhuez.com, the lift operator's site)
Legal notice: https://skipass.alpedhuez.com/mentions-legales/ . The site content is owned by SATA Group or third parties; reproduction or use "des bases de données utilisées par le site" is "interdite sans l'accord express de SATA GROUP".
robots.txt: disallows /*?e-filter-, /?s=, /search/, /wp-json/, /?rest_route=. Nothing else.
Verdict: **restricts reuse** (databases named).

## Tourist office (www.alpedhuez.com)
robots.txt: `Disallow:` empty (everything allowed). The legal-notice page text itself was not read (the fetched page only links to it): **confirm**.

## Live status panel (live.aten-altitude.com/alpehuez/, ATEN, embedded by SATA on the lift-times page)
robots.txt: `User-agent: *` `Disallow: /` (the whole host is disallowed). Per the brief: record and stop. **Do not use.**
Disclosure: one GET of the panel page was made by mistake in the same shell command that fetched robots.txt (the command ran both before the result was read). The content was deleted unread-for-use; no values from it are in these files and no sample was saved. The panel also links a supervision map on aeon.aten-altitude.com (not fetched).

## Lumiplay / Lumiplan (public.lumiplay.link)
The operator app is Lumiplan (com.lumiplan.montagne.alpedhuez). The Paradiski map was found by name (`/map/name/Paradiski`). Four guesses for an Alpe d'Huez map name returned 404 (AlpeDHuez, alpedhuez, Alpe-d-Huez) and 400 ("Alpe d'Huez"). No Alpe d'Huez id was found on any official page, so **no Lumiplay endpoint was identified**. robots.txt on that host: 404. Not pursued further (guessing is not allowed).

## Policy decision (owner rule, plan section 7)
Operator terms restrict reuse and the only status panel found is robots-disallowed: **no live read, not even once a day.** Lift status comes from E2 season dates only. Owner could ask SATA Group (04 76 33 91 96 per the legal page) for a feed or written permission; no one was contacted.

## Open data used
- Résalp shuttles GTFS (data.gouv.fr, zenbus.net): licence `odc-odbl` (ODbL, share-alike; credit "Autocars Résalp / data.gouv.fr"). One download, 7 Dec 2026.
- Transaltitude 38 (transport.data.gouv.fr): `odc-odbl` plus "Specific usage conditions" (not read). Download host unreachable; not used.
- Météo-France BRA via EAWS aggregate: Licence Ouverte 2.0 (already credited in app/avalanche.js).
