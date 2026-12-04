# Terms check: Campiglio Dolomiti live status (ski.it)

**Date checked:** 2 Dec 2026 (all pages below read on that date)

## Source and paths the app reads
- `GET https://www.ski.it/en/info-live/lift-status`
- `GET https://www.ski.it/en/info-live/slopes`
- Use: trip API reads each at most once per 10 minutes, parses lift/run open/closed and hours (facts only, no text or images), caches, shows a credit ("the SkiArea (ski.it)").

## robots.txt
- URL: https://www.ski.it/robots.txt (HTTP 200, read 2 Dec 2026)
- Rules for `User-agent: *`: `Allow: /`, then `Disallow:` `/admin/`, `*/kumbe`, `*/varie`, `*/privacy`, `*/amministrazione-trasparente`, `*/footer`.
- Our paths `/en/info-live/lift-status` and `/en/info-live/slopes` match none of the Disallow rules. **Allowed.**

## Terms / legal pages
- No website terms of use, legal notice or "note legali" page exists. The site footer links only to the cookie policy, privacy policy, newsletter and accessibility statement, plus company details for the three operators (Funivie Folgarida Marilleva S.p.A., Funivie Madonna di Campiglio S.p.A., Funivie Pinzolo S.p.A.). The English and Italian sitemaps (https://www.ski.it/en/sitemap.xml, https://www.ski.it/it/sitemap.xml) list no website terms page.
- Pages read:
  - App terms: https://www.ski.it/en/app/terms-and-conditions-of-use (Italian: https://www.ski.it/it/app/termini-e-condizioni-d-uso). These cover **only the mobile app** "SkiArea Madonna di Campiglio" (by downloading or using the App). Their intellectual-property clause says App content (trademarks, logos, graphics, maps, text, source code, design) belongs to the operators and may not be reproduced without authorisation. It is a copyright/IP clause about the App, not a data or database clause, and it does not cover the website.
  - Privacy: https://www.ski.it/en/privacy (personal data only; nothing on data reuse).
  - Ski pass sales conditions: https://www.ski.it/en/skipass/skiarea-campiglio-dolomiti-di-brenta-sales-conditions-winter-2026-2027 (ticket contract; nothing on website data).

## Clause about data, databases, extraction, scraping or reuse
No such clause found on any page above (searched for scraping, crawling, robots, automated access, extraction, database / banca dati, reproduction, commercial use).

## Verdict
`none`. robots.txt allows both paths and the site publishes no terms that limit extracting or reusing its data (the only IP clause is in the App terms and covers App design and content, not lift/slope facts on the website).
