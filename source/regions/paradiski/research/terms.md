# Paradiski: terms of use for live data (E5)

Checked 6 Dec 2026. Short quotes only. Nothing was signed up for or accepted.

## Les Arcs (lesarcs.com, EPIC Les Arcs Bourg Saint Maurice Tourisme)
Legal notice: https://www.lesarcs.com/en/legal-notice. Content "including ... databases" is protected, and "any reproduction ... or use, in whole or in part ... is prohibited without the prior written authorization of the relevant rights holders."
robots.txt (www.lesarcs.com): disallows only /core/ and /profiles/. en.lesarcs.com robots.txt: `Crawl-delay: 10`, nothing disallowed.
Verdict: **restricts reuse** (no open-data licence).

## La Plagne (la-plagne.com)
Mentions légales: https://www.la-plagne.com/mentions-legales. Reproduction or transfer "à usage autre que strictement privé" is forbidden without prior written agreement.
robots.txt: disallows /core/, /profiles/, /search/, /node/, /objets-touristiques/, some query patterns. No live-status paths named.
Verdict: **restricts reuse**.

## Lumiplay / Lumiplan map feed (public.lumiplay.link)
The interactive map both sites embed and the Yuge app use. No terms page found; no robots.txt (404). The endpoint is not documented. Not an open-data source.
Verdict: **terms unknown, treat as restricted** (it carries the operators' content).

## Policy decision (owner rule, plan section 7)
Terms restrict reuse and no open licence exists, so: **once a day at most, or not at all.** Recommend: **not at all until the owner asks the tourist offices for written permission** (owner to ask; no one was contacted). If the owner approves a once-a-day read, use the Lumiplay dynamic feed for La Plagne and the lesarcs.com page for Les Arcs (see live_and_transport.md).

## Other
Météo-France BRA: Licence Ouverte 2.0 (already credited in app/avalanche.js). transport.data.gouv.fr datasets: licence per dataset (see transport.json gtfs_note).
