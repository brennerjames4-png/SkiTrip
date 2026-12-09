# Terms check: KitzSki live lift status

**Date checked:** 7 Dec 2026. Nothing signed up for, accepted or paid. One sample request to the feed (`live_sample.md`).

## Where the live status lives
- Page: https://www.kitzski.at/en/current-info/kitz-lift-status.html (DE: /de/aktuelle-info/kitzski-liftstatus.html). Operator: Bergbahn Aktiengesellschaft Kitzbühel (KitzSki). Site built by MICADO Digital Solutions (imprint).
- The page is a Next.js app. It loads the data in the visitor's browser from the operator's own JSON endpoint `https://www.kitzski.at/webapi/micadoweb?api=SkigebieteManager/Micado.SkigebieteManager.Plugin.FacilityApi/ListFacilities.api` with `client=https://sgm.kitzski.at&lang=en&region=kitzski&season=winter&type=lift` (`type=piste` for runs). It is not a documented public API: it is the site's own front-end call, no key, no login.
- Response carries `meta.lastUpdate`, so the update time is known.

## robots.txt
- https://www.kitzski.at/robots.txt: `User-agent: *`, `Allow: /`, sitemap line. Nothing disallowed (so `/webapi/` is not disallowed).

## Terms read
- General Terms & Conditions, version May 2026 (https://www.kitzski.at/en/general-terms-conditions.html): cover ski pass / lift transport contract and the online shop. Nothing about automated access, scraping, data reuse or database rights. Clause 9 "Misuse" is about ticket misuse.
- Legal notice (https://www.kitzski.at/en/legal-notice.html): company data, regulators, credits. No copyright or reuse clause on site content. Footer line only: "© Copyrights Bergbahn AG Kitzbühel".
- Not read: Data protection and Cookies pages (about personal data, not feed reuse); the German GTC (same document).

## Verdict
**`open_with_caution`: not restricted in any text read.** robots allows everything; no clause bars automated reading of lift status. Caution: the feed is the front end's internal call (not a published API), and the footer carries a general copyright line. Open/closed facts per lift are not creative content. This is a reading of the text, not legal advice.
- **Decision per the owner's rule:** every 10 minutes is allowed (the site does not restrict public data use). One GET per poll, descriptive User-Agent, show only open/closed per lift code plus a link back to kitzski.at and "no guarantee" wording. Source updates at least every few minutes (lastUpdate was 3 min old): never poll faster than 10 min.
- **Owner call:** if he wants certainty, ask the Bergbahn (info@kitzski.at, imprint) for a yes. Not contacted. Fallback if he says no: once a day, or show scheduled hours only.
