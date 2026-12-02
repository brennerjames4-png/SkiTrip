# Terms check: Livigno live status (skipasslivigno.com)

**Date checked:** 2 Dec 2026 (all pages below read on that date)

## Source and path the app reads
- `GET https://www.skipasslivigno.com/en/lifts-and-slopes/`
- Use: trip API reads it at most once per 10 minutes, parses lift/run open/closed and hours (facts only, no text or images), caches, shows a credit ("Skipass Livigno (skipasslivigno.com)").

## robots.txt
- URL: https://www.skipasslivigno.com/robots.txt (HTTP 200, read 2 Dec 2026)
- Rules for `User-agent: *`: `Disallow: /wp/wp-admin/`, `Allow: /wp/wp-admin/admin-ajax.php`.
- Our path `/en/lifts-and-slopes/` is not disallowed. **Allowed.**

## Terms / legal pages
- No terms of use, legal notice or website conditions page exists. The footer (owner: Skipass Livigno Association, Livigno) links only to Members, Regulation, FIS rules, Privacy & Cookie Policy and the app privacy policy, with "Copyright 2026". The page sitemap (https://www.skipasslivigno.com/page-sitemap.xml) lists no terms page in any language; the only legal-type pages are the regulation and privacy pages.
- Pages read:
  - https://www.skipasslivigno.com/en/regulation/ : ski-slope laws and the ticket regulation document; nothing about the website or its data.
  - https://www.skipasslivigno.com/en/privacy-cookie-policy/ : personal data only.
  - https://www.skipasslivigno.com/en/press-area/ : downloadable press material (logos, media); no reuse conditions on data.

## Clause about data, databases, extraction, scraping or reuse
No such clause found on any page above. The only rights notice is the footer "Copyright 2026", which is a general copyright line, not a data clause.

## Verdict
`none`. robots.txt allows the path and the site publishes no terms limiting extraction or reuse of its data.
