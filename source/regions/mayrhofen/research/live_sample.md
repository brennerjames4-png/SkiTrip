# Live sample (Mayrhofen): rendered page snapshot, not a feed response

Taken 6 Dec 2026 (one read of the page, via a fetch tool, plus one browser load that showed the data comes from /graphql). The page is https://www.mayrhofen.at/de/mountopolis/winter/pistenplan-geoeffnete-anlagen . The lift data is NOT in the page HTML: it is loaded by the browser from `https://www.mayrhofen.at/graphql`, which robots.txt disallows (see terms.md). So no feed response was saved. Below is what the rendered page showed (facts only):

- Penken-Horberg: 0 of 19 facilities open, 0 of 20 pistes open.
  Cable cars: Penkenbahn, Horbergbahn, Moeslbahn, Kombibahn.
  Lifts: 6SB Penken Express, 4SB Laerchwald, 6SB Knorren, SL Penkenkuli, SL Babylift Penken, UebungsLand Penken, UebungsLand Laerchwald, 8SB Tappenalm, 6SB Schneekar, 6SB Gerent, 6SB Unterbergalm, 4SB Sun-Jet, SL Mittertrett, Horberg Shuttle, UebungsLand Moesl.
- Ahorn: 0 of 7 facilities open, 0 of 8 pistes open.
  Cable car: Ahornbahn. Lifts: 8SB Ahorn, 6SB Ebenwald, SL Filzenlift, SL Filzenalmlift, SL Uebungslift, UebungsLand Ahorn.
- Each item: "Geoeffnet" or "Geschlossen"; each area shows a "last valley run" time (17:00 most cable cars, 16:30 Kombibahn). No update timestamp is shown. Everything was closed (pre-season; Penken opens 4 Dec per other sources, so this snapshot may lag: confirm).
- Names use E2-style labels ("6SB Penken Express"), no numeric ids visible.
