# Terms check: Tignes–Val d'Isère live status (Lumiplan Lumiplay; tignes.net fallback)

**Date checked:** 2 Dec 2026 (all pages below read on that date)

## Sources and paths the app reads
1. Primary: `GET https://public.lumiplay.link/interactive-map/v1/map/2c0c9c6c-8f92-47e1-9840-c150288250ff/dynamicPoiData?lang=en` (Lumiplan's Lumiplay map feed, both resorts).
2. Fallback: `POST https://www.tignes.net/wp-admin/admin-ajax.php` with `action=get_lumiplan_data_pistes`.
- Use: trip API reads at most once per 10 minutes, parses lift/run open/closed and hours (facts only, no text or images), caches, shows a credit.

## 1. Lumiplay feed (public.lumiplay.link), operator Lumiplan SAS

### robots.txt
- https://public.lumiplay.link/robots.txt returns **HTTP 404** (no robots.txt). https://lumiplay.link/robots.txt returns the web app's HTML page, not a robots file. So no robots rule applies to our path.
- For reference, https://www.lumiplan.com/robots.txt disallows only `/wp-admin/`, `/wp-includes/`, `/wp-content/` on lumiplan.com itself.

### Terms
- No public terms, API licence or legal notice was found for lumiplay.link or public.lumiplay.link. `https://lumiplay.link/` is a login-based customer app; `https://public.lumiplay.link/` returns 404. The app's code links to terms ("CGU") at `lumiplay.link/auth/realms/lumiserveur/lumiplayterms/content/<version>/<lang>`, where the version comes from the signed-in user's account; it is not publicly readable (test reads return "Unable to download the file"). A web search found no published Lumiplay terms.
- Lumiplan's site terms: https://www.lumiplan.com/mentions-legales ("Conditions générales d'utilisation et politique de confidentialité"). They say a visitor must make **"usage personnel et non commercial"** of the information on "the Site", and that reproducing the Site or its elements (text, photos, videos, marks) without written consent is unlawful. "The Site" is defined as www.lumiplan.com only.

### Clause about data / reuse
- Lumiplan's personal, non-commercial-use clause is a data-use limit, but it is written for www.lumiplan.com. It is **unclear** whether it, or the unpublished Lumiplay CGU, covers the public map feed.

### Verdict (Lumiplay)
`confirm`. There is no robots.txt and no public terms for the feed, but Lumiplan's own site terms limit its information to personal, non-commercial use, and the Lumiplay terms that may cover the feed cannot be read without an account.

## 2. Fallback: tignes.net admin-ajax, publisher Tignes Développement

### robots.txt
- URL: https://www.tignes.net/robots.txt (HTTP 200, read 2 Dec 2026)
- Exact rules for `User-Agent: *`:
  - `Disallow: /wp-admin/`
  - `Allow: /wp-admin/admin-ajax.php`
  - `Allow: /wp-content/uploads/`
  - `Disallow: /wp-includes/`
  - `Disallow: /search/`
  - `Disallow: /?setcolor*`
  - `Disallow: *?id=*`
- Our path `/wp-admin/admin-ajax.php` is inside the disallowed `/wp-admin/`, but the more specific `Allow: /wp-admin/admin-ajax.php` matches it, and the longer rule wins. Our call has no `?id=` query. **Allowed.**

### Terms
- Legal notice: https://www.tignes.net/mentions-legales (section 5, "Droit d'auteur et propriété intellectuelle"). It says the site's multimedia content belongs to Tignes Développement as author, and that without its written permission any use of the works other than **"la reproduction et la consultation individuelle et privée"** is forbidden. Where reproduction is allowed, it asks for the credit "contenu extrait du site officiel de Tignes Développement". Photos, videos and illustrations need prior written permission. Linking is allowed with conditions (no framing, name the source).
- Also read: https://www.tignes.net/activites/my-tignes/conditions-acces (activity booking conditions; nothing on data).
- No clause on databases, extraction, scraping or automated access was found.

### Clause about data / reuse
- The clause is framed as copyright over the site's "works" and multimedia content, not as a database or data clause. But it limits use to private, individual use without written permission, which matches the "personal use only" kind of restriction. It is **unclear** whether it reaches bare open/closed facts.

### Verdict (tignes.net)
`confirm`. robots.txt allows the admin-ajax path, but the legal notice limits use of the site's content to private use without written permission, and it is ambiguous whether that covers lift/run status facts.

## Overall verdict for the area
`confirm`. Both sources carry wording that limits use to personal or private use (Lumiplan site terms, tignes.net legal notice), and for each it is unclear whether that wording covers the status feed we read; the owner should decide, or treat it as a restriction (once-a-day limit) until confirmed.
