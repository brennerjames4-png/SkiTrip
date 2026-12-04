# Skicircus Saalbach: live source terms

Checked 3 Dec 2026 in the built-in browser of the Claude desktop app (robots.txt and legal pages fetched from inside each site's own origin) and with WebFetch. I only report here; the main team decides how often to read.

## Primary: saalbach.com "Lifts and Pistes"
Path: `/en/live-info/lifts-and-pistes` (and `?type=pisten`) on https://www.saalbach.com.

**robots.txt** (https://www.saalbach.com/robots.txt, read 3 Dec 2026), complete content:
```
User-agent: *
Disallow: /*download__
Disallow: /*?sa=X
Disallow: /*?filtered-list
Disallow: /*suche?q=
Sitemap: https://www.saalbach.com/sitemap.xml
```
The live path is **not disallowed** (neither is `?type=pisten`). Side effect: every PDF on the site sits under `/en/download__<id>` and is disallowed, so the ski bus timetable PDFs on saalbach.com must not be fetched by a script.

**Legal pages read:**
- Imprint (https://www.saalbach.com/en/imprint): operator is the Tourismusverband Saalbach Hinterglemm. Liability disclaimer (no guarantee that information is up to date, correct or complete; the operator may change or stop the site without notice). One copyright sentence: "The website layout, graphics used and content are copyright protected." Nothing on reuse of data, automated access, scraping or databases.
- Data privacy statement (https://www.saalbach.com/en/service/data-privacy-statement): GDPR text only. It names INTERMAPS Software GmbH as processor of the Saalbach app (maps, GPS tracking) and the three lift companies (Saalbacher Bergbahnen, Hinterglemmer Bergbahnen, BBSH) as joint controllers. Searches for scraping, automated, reproduction, copy, database and commercial found no reuse wording.
- The footer links only Imprint, Data Privacy Statement, Travel Agents and Accessibility. No terms-of-use page and no open-data or API page found.

**Technical barrier:** none seen. The page loads without login, the lift and slope rows are in the first HTML response, and no bot challenge appeared in the browser. I could not test a plain server-side GET from this workspace (the proxy blocks saalbach.com), so a block of non-browser clients is unknown.

**Verdict: unclear.** robots.txt allows the path and no written term forbids reading the page, but the imprint claims copyright over "content" and there is no data licence. We take only facts (open/closed per lift code and piste code), no text, names or images. Suggest the main team treats it as restricted (once a day) until it has asked the Tourismusverband, or decides that a polite 10-minute read of facts is acceptable.

## Intermaps JSON feed behind the page (do not use)
Endpoint: `https://winter.intermaps.com/saalbach_hinterglemm_leogang_fieberbrunn/data?lang=en` (and `/alpin_card/data?lang=en`).
**robots.txt** (https://winter.intermaps.com/robots.txt, read 3 Dec 2026):
```
User-Agent: *
Disallow: /*/
Allow: /*/detail-info-*
Allow: /*/tipp-*
Allow: /*/gallery-*
```
`/<map>/data` has two slashes, so it matches `Disallow: /*/` and is not one of the allowed patterns: **disallowed**. The map page itself (`/saalbach_hinterglemm_leogang_fieberbrunn?lang=en`) has only one slash and is allowed, but it loads all its data from the disallowed endpoint. Intermaps legal pages were not read. **Verdict: restricted** (robots disallow). Use only if Saalbach or Intermaps gives written permission.

## Backup: saalfelden-leogang.com "Current lift operation"
Page: https://www.saalfelden-leogang.com/Current-lift-operation (operator Saalfelden Leogang Touristik GmbH).
**robots.txt** (https://www.saalfelden-leogang.com/robots.txt): `User-Agent: *`; disallows only `/*_ajax*`, `/*?randSeed`, `/*&randSeed`, `/*?filterfrom`, `/*?from-text=`, `/*?themes`. The page path is **allowed**.
**Legal pages read:**
- Imprint (https://www.saalfelden-leogang.com/en/service-info/imprint): company data for Saalfelden Leogang Touristik GmbH and Leoganger Bergbahnen GmbH; the note "We use AI assistance in the creation of our content". No copyright or reuse clause.
- Terms and Conditions (https://www.saalfelden-leogang.com/en/service-info/terms-and-conditions): the Austrian hotel industry accommodation terms (AGBH 2006) only. Nothing on website use or data.
**Verdict: unclear** (no clause either way). The page is hand-written text (lift hours and open slope codes), not a feed, so it is a cross-check, not a parser target.

## Other sites touched
- kitzbueheler-alpen.com (Fieberbrunn / Pillerseetal): robots.txt `User-Agent: *`, `Allow: /`. The opening-hours page has no live status. Legal pages not read.
- fieberbrunn.com, viehhofen.at: robots.txt and legal pages not read; used only for ski bus text. The Viehhofen skibus PDFs sit at viehhofen.at/Winter/Skibus/ (no `/download__`), but I did not check that site's robots.txt.

## Summary for the handback
| Source | robots.txt | Written terms | Verdict | Suggested read rate |
|---|---|---|---|---|
| saalbach.com live-info/lifts-and-pistes (primary) | allowed | copyright claim on content; no reuse or scraping clause | unclear | once a day until cleared; then 10 min if the main team accepts |
| winter.intermaps.com `/data` JSON | **disallowed** | not read | restricted | do not read |
| saalfelden-leogang.com Current-lift-operation (backup) | allowed | none on reuse | unclear | once a day, cross-check only |
