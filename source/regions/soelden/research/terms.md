# Terms check: Sölden live lift and slope status

**Date checked:** 7 Dec 2026. Nothing signed up for, accepted or paid. One GET of the status page for the sample.

## Where the live status lives
- https://www.soelden.com/en/live-information/status (cards: `?card=lifts`, `?card=slopes`, huts, road). DE: /de/live-infos/status. Publisher: Ötztal Tourismus (corporation under public law, Sölden), site runs on the Ötztal platform; lifts are run by Bergbahnen Sölden.
- **No separate JSON endpoint.** The page is server-rendered: the whole live data is HTML-escaped JSON in the `data-data` attribute of `<section class="live-infos">` (lifts, slopes, huts, activities, cross-country, road). The only XHR-style URL on the page is a map endpoint (`/en/nui/live-info/simple-map?documentId=4145`, not called). See `live_sample.json`.
- oetztal.at open-slopes page (used for runs in E1) was not sampled again here.

## robots.txt
- https://www.soelden.com/robots.txt: only named bots (facebookexternalhit, meta-*) with `Crawl-delay: 2`; **no `User-agent: *` rule and no Disallow** (nothing disallowed for other agents). Sitemap listed.
- https://www.oetztal.at/robots.txt: `User-Agent: *` `Disallow:` (empty = all allowed); AI bots listed with Allow.
- https://oetztaler.at/robots.txt (bus timetables): `Allow: /`, `Disallow: /*forceDesktop`.

## Terms read
- https://www.soelden.com/en/imprint: Ötztal Tourismus details, editorial policy, image credits. Nothing on copyright of content, databases, bots or reuse.
- https://www.soelden.com/en/general-terms-and-conditions: booking terms for accommodation, experiences and guest cards (TrustYou rating notice, 14-day revocation, etc.). Nothing on automated access, scraping or data reuse.
- Page text on the status page (short): "The lift status is updated daily from 8.00 am."

## Verdict
**`open_with_caution`.** Robots allow it, no clause restricts reading or reusing the public status. Open/closed facts and opening hours are not creative content; this is a reading of the text, not legal advice. Cookie-consent banner on the site is not needed for a plain GET.
- **Update rate:** the page says the lift status is updated daily from 08:00, so the source is not real-time. Polling faster than every 10 min gains nothing.
- **Decision per the owner's rule:** every 10 minutes is allowed (site does not restrict public data use). Use one GET of `/en/live-information/status` per poll (about 1 MB HTML, 970 KB for the sample: heavy). Descriptive User-Agent, no images, link back to soelden.com, "no guarantee" wording. Since the source changes about once a day, **a poll every 10 minutes between 08:00 and 17:00 is the most that is useful**; outside lift hours once an hour is enough.
- **Owner call:** if he wants certainty, ask Ötztal Tourismus (info@oetztal.com on the imprint) for a yes. Not contacted.
