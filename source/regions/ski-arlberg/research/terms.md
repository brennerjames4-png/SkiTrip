# Terms check: Ski Arlberg live status (skiarlberg.at)

**Date checked:** 2 Dec 2026 (all pages below read on that date; re-check of the 1 Dec research)

## Source and paths the app reads
- `POST https://www.skiarlberg.at/en/live-info/table/lifts?regionId=3&loadMore=1&orderState=ASC`
- `POST https://www.skiarlberg.at/en/live-info/table/slopes?regionId=3&loadMore=1&orderState=ASC&orderDifficulty=ASC`
- (headers `X-Requested-With: XMLHttpRequest`, `Accept-Language: en`; from `source/app/status.js`)
- Use: trip API reads each at most once per 10 minutes, parses lift/run open/closed and hours (facts only, no text or images), caches, shows a credit ("Ski Arlberg (skiarlberg.at)"). The Intermaps feed (`skiarlberg.intermaps.com`) is not used because its robots.txt disallows it.

## robots.txt
- URL: https://www.skiarlberg.at/robots.txt (HTTP 200, read 2 Dec 2026)
- Rules for `User-agent: *`: `Disallow: /?focus=`, `Disallow: /?season=`, `Disallow: /?id=`, `Disallow: ?_dc`.
- The first three only match the site root with those parameters. Our paths start `/en/live-info/table/...` and their queries carry no `_dc` parameter. **Allowed.**

## Terms / legal pages
- Legal notice: https://www.skiarlberg.at/en/legal-notice (German: https://www.skiarlberg.at/de/impressum). It names the four operating companies (Arlberger Bergbahnen AG; Ski Arlberg West GmbH; Skilifte Warth GmbH & Co KG; Skilifte Schröcken Strolz GmbH), says each is responsible for its own content, and gives photo credits. Nothing on copyright of content, data, databases or reuse.
- General terms (AGB, German only; `/en/agb` returns 404): https://www.skiarlberg.at/de/agb. Ski pass contract terms. Says web/app information is non-binding and that the lifts and runs available can change daily or during the day. Nothing on website data reuse.
- Shop terms: https://www.skiarlberg.at/de/st-anton/shop/online-ticketshop-agb and https://www.skiarlberg.at/de/lech-zuers/shop/shop-agb-lech-zuers (online ticket purchase only).
- Privacy: https://www.skiarlberg.at/de/datenschutz (personal data only).
- Footer links checked: AGB, accessibility, privacy, contact, FIS rules, jobs, legal notice, press. No terms-of-use page.

## Clause about data, databases, extraction, scraping or reuse
No such clause found on any page above (searched for scraping, crawling, robots, automated access, extraction / Entnahme, Datenbank, Vervielfältigung, Urheberrecht, commercial use). Same result as the 1 Dec research.

## Verdict
`none`. robots.txt allows both table paths and neither the legal notice nor the AGB says anything about extracting or reusing the site's data.
