# Terms for the live source: portes-du-soleil

Checked 3 Dec 2026.

## Source: en.portesdusoleil.com per-resort pages

- **robots.txt** (`https://en.portesdusoleil.com/robots.txt`): one `User-agent: *` group, no Allow lines. Disallows `/wp/`, `/r/`, files ending `.php/.twig/.inc`, feed/comment URLs, URLs with `page_id=`, `preview=`, `query=`, `/api/myaccount`, `/api/content/ts/*/sheets`, `/wp-json/woody/crop-url/*`, `/woody_model/`. The path `/in-winter/openings-slopes-and-lifts/<resort>/` matches none of them. The site's sitemap lists these pages.
- **Legal information** (`https://en.portesdusoleil.com/legal-information/`, machine-translated, French is the reference): all site elements are protected and are the exclusive property of the Portes du Soleil International Association; reproducing, displaying, distributing or modifying any part needs its prior express consent. The page says nothing about database rights, automated access or scraping. French law applies. No data provider is credited.
- **Verdict: restricted / unclear.** The page is public and robots allows it, but the legal page claims all content and reuse needs consent. Policy says restricted terms get a once-a-day read. **Suggest once a day and ask the operator for permission before a more frequent read.** Not tested for server-side fetch.

## Source: Intermaps map (winter.intermaps.com/portes_du_soleil)

- robots.txt: `User-Agent: *`, `Disallow: /*/`, with Allow only for `/*/detail-info-*`, `/*/tipp-*`, `/*/gallery-*`. The map's data call is `/portes_du_soleil/data`, which falls under the disallow. **Verdict: do not read.** Terms page not read.

## Others (not fully checked)
- lesgets.com robots.txt: `User-agent: *`, disallows `/wp/`, `/r/`, `/woody_model/` and query-style URLs; `/live/` is not disallowed. Terms not read. The site runs on the same platform as the PdS site (same robots template, "Woody").
- regiondentsdumidi.ch lifts page: robots and terms not read.
- Official offers pages used for huts and spots (`/offers/...`): same robots file and legal page apply. Only names, coordinates and phone numbers were taken. **Flag for the operator:** these are public business listings but the legal page covers the whole site.
