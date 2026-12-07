# Terms check: Silvretta Arena Ischgl/Samnaun live status (ischgl.com)

**Date checked:** 6 Dec 2026

## Source the app would read
- Lifts: `GET https://www.ischgl.com/en/winter/silvretta-arena/open-facilities`
- Runs: `GET https://www.ischgl.com/en/winter/silvretta-arena/open-facilities?type=slope`
- Plain server-rendered HTML, no API key, no login. Use: server-side, at most once per 10 minutes per page, facts only (id, name, open/closed, hours), credit line "Silvretta Arena Ischgl/Samnaun (ischgl.com)".
- Not used: `winter.intermaps.com` (known blocked: robots).

## robots.txt
- https://www.ischgl.com/robots.txt, read 6 Dec 2026, `User-agent: *`, disallows only: `/*?pimcore_preview`, `/*?ajaxRequestType`, `/*/map-poi-json/*`, `/*/datefrom/*`. Plus sitemap lines.
- Our two paths match none of these. **Allowed.** (The page's own sort links use `?...&ajax=1`; we do not use them.)
- https://www.samnaun.ch/robots.txt: not analysed in full; Samnaun is not used for live data, only its bus page was read by hand once.

## Terms / legal pages
- Imprint https://www.ischgl.com/en/imprint (read, short): only footer text "(c) Tourism Association Paznaun - Ischgl. All rights reserved." Nothing on database rights, reuse, scraping or accuracy. The full legal text may be loaded by script; the plain page held ~1,900 characters, so there may be more than I could read.
- Privacy page https://www.ischgl.com/en/data-privacy-cookies: same thin static content; nothing about data reuse found.
- No terms-of-use page found in the footer links.
- The operating-times page says closures and limited skiing are to be expected and that using the area after the lifts close is prohibited. That is safety text, not a data clause.

## Clause about data, databases, extraction, scraping or reuse
None found. Only a generic "All rights reserved" footer.

## Verdict
`none found (soft)`: policy 10 minutes allowed by the owner's rule, with the caveat that the imprint text may be partly script-loaded and carries a generic "All rights reserved". If the Lead wants the careful option: once per 30 minutes. No one has been contacted; the owner could ask the Paznaun-Ischgl tourist board (info@paznaun-ischgl.com, +43 50990 100, from the mobility page) if written permission is wanted.
