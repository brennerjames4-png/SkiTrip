# Terms check: Obertauern live lift status

**Date checked:** 7 Dec 2026. Nothing signed up for, accepted or paid. One page read for the sample.

## Where the live status lives
- https://www.obertauern.com/en/winter/lift-systems.html (DE: /winter/liftanlagen.html; markdown twin: /liftanlagen.md has only a heading). Publisher: Tourismusverband Obertauern. Lifts are run by Liftgemeinschaft Obertauern / Obertauern Seilbahn (ski-obertauern.at).
- Server-rendered HTML table (see `live_sample.md`). Not a feed.
- The lift companies' site https://www.ski-obertauern.at has its own "Open Lifts" page (menu "Lifts & Pists > Open Lifts"). **Not fetched** (one-sample rule); its robots.txt URL returns a "Page not found" page, i.e. no robots rules published. If the build wants the operator's own page rather than the tourist board's, the Lead can authorise one more sample.
- Map: https://maps.obertauern.com (Contwise Maps, `noindex`). Not used.

## robots.txt
- https://obertauern.com/robots.txt: `User-agent: *` then `Allow: /`. Also explicit Allow for named AI crawlers (GPTBot, Claude-Web, CCBot, PerplexityBot ...) and "Content-Signal: ai=native, ai-train=yes, search=yes, ai-input=yes". Nothing disallowed.

## Terms read (en/winter/terms-and-conditions.html, en/winter/imprint.html)
- Terms page: booking system terms, event photo notice and a sweepstakes. Nothing on automated access, scraping or data reuse.
- Imprint, copyright clause (short): the content "is protected by copyright"; putting content and images on other websites is allowed only "with the express approval of the editorial team". Another clause: information given "without guarantee", no liability for accuracy or timeliness.
- Nothing about databases, bots or rate limits.

## Verdict
**`open_with_caution` (not restricted, but a copyright line exists).** robots allows everything and no clause bars automated reading of lift status; the copyright line is about copying content and images to other sites. Open/closed facts per lift are not creative content, but this is a reading of the text, not legal advice.
- **Decision per the owner's rule:** poll every 10 minutes is allowed (site does not restrict public data use). Use one GET of the page per poll, descriptive User-Agent, no images, show only open/closed per lift id plus a link back to obertauern.com, "no guarantee" wording. Update rate of the source is unknown (no timestamp): do not poll faster than 10 min.
- **Owner call:** if he prefers certainty, ask the tourist office (info address on the imprint page) for a yes. Not contacted. Fallback if he says no: once a day, or show scheduled hours only.
