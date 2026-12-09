# Grandvalira: terms of use for live data (E5)

Checked 7 Dec 2026. Short quotes only. Nothing was signed up for or accepted. Nobody was contacted.

## Grandvalira Resorts (grandvalira.com, operator Grandvalira Resorts)
- Legal note (shared by the group): https://www.grandvaliraresorts.com/en/legal-note, section 1.1 "Industrial and Intellectual Property". Quotes: "It is prohibited to reproduce, transform, distribute" the content; such acts "can only be carried out if authorized by GRANDVALIRA RESORTS". Private use of documents the company produced is allowed, not altered. No clause on scraping or automated extraction.
- grandvalira.com has no separate terms-of-use page (footer: cookie policy, data protection, social media policy, internal ski rules at skiandorra.ad).
- robots.txt (https://www.grandvalira.com/robots.txt): Drupal default (User-agent *). Disallows /core/, /profiles/, admin/search/user paths, media-centre and PDF folders, some query patterns, taxonomy term paths, FAQ search. **/en/resort/open-slopes and /en/resort/weather are not disallowed.** No Crawl-delay seen.
- Verdict: **restricts reuse** (no open licence). 
- Policy per owner rule (plan section 7): **once a day at most, or not at all.** Recommend: not at all until the owner asks Grandvalira Resorts for written permission (owner to ask). Technically the page is server-rendered HTML with `cache-control: max-age=60`, so a 10-minute read would be easy, but that is not allowed under the rule.

## meteo.ad (Servei Meteorologic Nacional, Govern d'Andorra)
- Legal warning https://meteo.ad/en/legal: site "owned by the Government of Andorra", prepared by the Ministry of Economy. No reuse or licence terms found on the page.
- JSON service (https://www.meteo.ad/en/json): forecast data in numerical form, **access by permission only** (survey asking page of use, contact, fixed IP, reason). Page mentions no avalanche/snow JSON.
- Verdict for the avalanche bulletin: **no stated licence, no feed**. Do not scrape. Use the EAWS aggregate (below) or Meteo-France.

## EAWS / avalanche.report aggregate (static.avalanche.report)
- AD feed file exists: https://static.avalanche.report/eaws_bulletins/2026-12-06/2026-12-06-AD.json (one GET). Provider field says SMA, https://www.meteo.ad/en/snowstate. Licence for the aggregate not read: **confirm** (Paradiski E5 already relies on the FR file).

## Meteo-France BRA
- Licence Ouverte 2.0 (already credited in app/avalanche.js per the Paradiski note).

## Buses
- bus.ad / govern.ad PDF: no reuse terms read, no open data or GTFS linked (see live_and_transport.md). Times in transport.json are our own transcription of a Govern PDF: **confirm** permission only if the owner wants to ship them (facts, small risk).
