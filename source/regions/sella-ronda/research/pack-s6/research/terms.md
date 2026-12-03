# Sella Ronda: live source terms

Checked 3 Dec 2026, in the built-in browser of the Claude desktop app (dolomitisuperski.com fails in WebFetch) and with WebFetch (valgardena.it). I only report here; the main team decides how often to read.

## Primary: Dolomiti Superski live-info pages
Paths: `/en/live-info/lifts/<area>` and `/it/live-info/piste/<area>` on www.dolomitisuperski.com (areas: `groden-seiser-alm`, `alta-badia`, `arabba-marmolada`, `val-di-fassa-carezza` for lifts; `val-gardena-alpe-di-siusi`, `alta-badia`, `arabba-marmolada`, `val-di-fassa-carezza` for slopes).

**robots.txt** (https://www.dolomitisuperski.com/robots.txt, read 3 Dec 2026): `User-agent: *` with disallows only for `/mydss`, `/*/mydss`, `/rendering/accommodationForm`, `*?accommodation=*` and `*ajaxMode=*`. The live-info paths are **not disallowed**. Note: the page itself calls `?ajaxMode=true&ajaxType=userInfo` for the login widget. That URL is disallowed and not needed: the lift and run tables are in the main HTML.

**Legal pages read:**
- Terms and conditions (https://www.dolomitisuperski.com/it/informazioni-legali/termini-e-condizioni): only the ski-pass contract terms (winter 2026/27, summer 2026, Superski Family). Nothing about using the website or its data. The English path `/en/legal-information/terms-and-conditions` returns 404.
- Impressum (https://www.dolomitisuperski.com/en/legal-information/impressum): operator details only (Federconsorzi Dolomiti Superski, Castelrotto BZ). No copyright or reuse clause.
- Privacy policy (https://www.dolomitisuperski.com/en/legal-information/privacy-policy): GDPR text. A search for copyright, reproduction, scraping or automated-access wording found nothing.
- The sitemap lists no other legal pages (only privacy, cookies, impressum, accessibility) and no open-data or API page.

**Technical barrier:** the site is behind Cloudflare. A request without the browser's cookies got HTTP 403 "Just a moment..." (a bot challenge). In the same browser session, repeated quick requests were also sometimes challenged. A plain server-side fetch will very likely be blocked. That is a technical block, not a written rule, but it shows the operator doesn't expect automated reads.

**Verdict: unclear.** No written terms restrict reuse, and robots.txt allows the paths. But there is no data licence, and Cloudflare blocks automated clients. Suggest treating it as restricted (once a day) until the main team tests a polite server fetch, or until DSS confirms. The data comes from DSS, so the facts themselves (open/closed per lift) are what we use. We don't copy any text or design.

## Backup: valgardena.it open lifts / open slopes
Pages: https://www.valgardena.it/en/winter-holidays-dolomites/slopes-ski-lifts/open-lifts/ and `.../open-slopes/` (both linked from https://www.valgardena.it/en/ski-snowboard/slopes-lifts/).

**robots.txt** (https://www.valgardena.it/robots.txt): `Allow: /`. Disallows only TYPO3 system folders and URLs with `?id=`, `cHash`, or form plugin parameters. The open-lifts path is **allowed**.

**Legal page** (https://www.valgardena.it/en/legal-info/): text, images, graphics and layout are protected by copyright. They may not be copied for commercial use, distributed, changed or reposted on other websites. The page says nothing about automated extraction or plain facts.

**Verdict: restricted.** The no-commercial-copying clause covers site content. If it is used at all, read it once a day, and only for facts (open/closed).

## Summary for the handback
| Source | robots.txt | Written terms | Verdict | Suggested read rate |
|---|---|---|---|---|
| dolomitisuperski.com live-info (primary) | allowed | none on website use | unclear (Cloudflare bot challenge) | once a day until tested/cleared |
| valgardena.it open-lifts (backup) | allowed | no commercial copying | restricted | once a day |
