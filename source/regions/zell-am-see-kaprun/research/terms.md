# Terms check: live status, Schmittenhöhe (schmitten.at) and Kitzsteinhorn/Maiskogel (kitzsteinhorn.at)

**Date checked:** 7 Dec 2026. Nothing signed up for, accepted or paid. Nobody contacted. One request to the Schmitten page (`live_sample.md`); none to any feed.

## Schmittenhöhebahn AG (schmitten.at)
- **Where:** https://www.schmitten.at/en/Winter-on-the-mountain/Skiing/Open-slopes-facilities. Status is in the server-rendered HTML (no JSON feed seen). The interactive map uses winter.intermaps.com: not used.
- **robots.txt** (https://www.schmitten.at/robots.txt): `User-agent: *`; disallows only URLs with `?type`, `?ref`, `?amp`, `?sa`, `?pimcore_preview`. The page is not disallowed.
- **Imprint, "Copyright"** (https://www.schmitten.at/en/Imprint): contents are protected by copyright and "meant for purely personal use"; further use, "in particular the saving in data bases, copying and all forms of commercial exploitation, as well as passing on the information" to third parties needs permission; framing single pages is prohibited. General business terms (https://www.schmitten.at/en/General-business-terms) are short ticket terms with nothing on data.
- **Verdict: `restricted`.**

## Gletscherbahnen Kaprun AG (kitzsteinhorn.at, incl. Maiskogel)
- **Where:** https://www.kitzsteinhorn.at/en/winter/information/ski-map-opening-times; the status is an iframe from `winter.intermaps.com/kitzsteinhorn?show=lifts,slopes`. No operator JSON or "Verbund Kaprun feed" seen in the page's links or script list.
- **robots.txt kitzsteinhorn.at:** `Disallow: /gutscheine` only. **winter.intermaps.com/robots.txt:** `Disallow: /*/`, Allow only `/*/detail-info-*`, `/*/tipp-*`, `/*/gallery-*`. Per the plan rule (intermaps blocks): recorded and stopped, no request to intermaps.
- **Imprint** (https://www.kitzsteinhorn.at/en/imprint): "Information presented is purely for personal use. Any further use, especially storage in databases, reproduction, any form of commercial use as well as dissemination to third-parties ... is prohibited without the expressed permission"; framing prohibited. GTC (https://www.kitzsteinhorn.at/en/gtc): no data clause found.
- **Verdict: `restricted`** and the data source is robots-blocked.

## Polling decision (owner's rule)
**No live lift/run status for Zell am See-Kaprun. Do not poll either operator.** Both imprints bar database storage and onward use; Kitzsteinhorn's data is only reachable through an intermaps path blocked by robots.txt. Show scheduled lift hours (E2) and link to the two operator pages. Even a once-a-day read is not recommended: the same text applies. Owner call: ask Schmittenhöhebahn AG (schmitten@schmitten.at) and Gletscherbahnen Kaprun (office@kitzsteinhorn.at) whether a feed may be used. Not contacted.
