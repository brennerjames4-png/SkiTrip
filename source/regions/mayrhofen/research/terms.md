# Terms check: Mayrhofen live status (mayrhofen.at / mayrhofner-bergbahnen.com)

**Date checked:** 6 Dec 2026. Nothing was signed up for, accepted or paid.

## Where the live lift status lives
- Page: https://www.mayrhofen.at/de/mountopolis/winter/pistenplan-geoeffnete-anlagen (EN: /en/mountopolis/winter/piste-map-open-lifts). Operator: Mayrhofner Bergbahnen AG, shown on the tourist-board site mayrhofen.at (Mountopolis).
- The page is a Nuxt app. The page HTML holds no lift states; the browser loads them from `https://www.mayrhofen.at/graphql`.
- The site also loads Skiline (api.skiline.cc, with a public key in the page config) and a Peaksolution proxy. These are for ticket and journey features, not read for lift status. Not used (third-party APIs, key not ours).
- The operator's own site mayrhofner-bergbahnen.com has no lift status page (only company and news).

## robots.txt
- https://www.mayrhofner-bergbahnen.com/robots.txt: `User-agent: *` with an empty `Disallow:`. Everything allowed. (No live data there.)
- https://www.mayrhofen.at/robots.txt (read 6 Dec 2026): disallows among others `/graphql`, `/products/id/*`, `/map/*`, `/tickets/*`, `/user/*`. **`/graphql` is disallowed**, and that is the only path that carries the lift states.
- The pistenplan page itself is not disallowed, but it shows no data without the graphql call.

## Terms
- General terms of Mayrhofner Bergbahnen (https://www.mayrhofen.at/de/pages/allgemeine-geschaeftsbedingungen-der-mayrhofner-bergbahnen): ticket and web-shop terms. Nothing on website data, scraping or reuse. Says website information is non-binding ("Alle Angaben ... auf unserer Website sind unverbindlich", s. 2.1) and that not all lifts are always open (s. 2.4). The separate website terms of use are linked only from the sign-up form and were not reproduced there; not read.
- Legal notice (https://www.mayrhofner-bergbahnen.com/impressum/): content is protected by copyright; may not be copied or distributed "zu kommerziellen Zwecken". No database-rights or automated-access clause.

## Verdict
**`restricted` (blocked by robots.txt).** The only path with lift states is `/graphql`, which robots.txt disallows, and the brief says to record and stop, not work around it. We did not call it, and did not use the Skiline or Peaksolution APIs. Policy decision per the owner's rule: **no live lift/run status for Mayrhofen from the operator feed**; show scheduled opening times from E2 only, with "check the operator page" text and a link. Ask for the owner: the Mayrhofner Bergbahnen (info@mayrhofner-bergbahnen.com, +43 5285 62277) could be asked whether a data feed may be used; we did not contact them.
