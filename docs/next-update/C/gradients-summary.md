# Published gradients: W1 summary (2 Dec 2026)

These files hold published gradient figures, so F can check the gradients it computes for run facts. There is one file per area, at `source/regions/<slug>/research/gradients.json`.

**Fields:** `name` / `no` / `colour` / `sub_area` are the app's own values (from `data.json`) when the run is matched. `match` holds the same values, or `null` when no app run fits; the source's own name, number and colour are in `source_name` / `source_no` / `source_colour`. `avg_pct`, `max_pct`, `avg_deg` and `max_deg` are given in both units. Degrees were converted as tan(deg)×100, and `note` says which value was converted. The other fields are `len_m`, `vert_m`, `published_unit`, `source_url`, `note` and `confirm`. `published: false` marks rows where I worked out the average myself as official drop ÷ official length. Those rows are not a published gradient and are only good for checking the average.

**Read before comparing:**
- Sources define "average" differently. Some use drop ÷ slope length, which is close to the sine; others use drop ÷ horizontal distance, which is the tan. On a 30% slope the two differ by about 1.5 points, so allow ±2 before calling a mismatch.
- Race-course homologation sheets (FFS / FIS) cover the race line between the stated start and finish. That line can be shorter than the marked piste, or partly off it. Compare over the same altitude range, using `note`, which gives top and bottom.
- "Max" on homologation sheets and resort pages is the steepest short pitch. Our `max` uses a 20 m window and a 30 m DEM, so it will tend to read low (PLAN §12).

| Area | Rows | Published, matched to an app run (distinct runs) | With avg | With max | Derived only | `confirm` |
|---|---|---|---|---|---|---|
| campiglio-dolomiti | 10 | 8 (8) | 2 | 7 | 0 | 6 |
| livigno | 43 | 40 (40) | 40 | 20 | 0 | 7 |
| ski-arlberg | 9 | 1 (1) | 0 | 1 | 7 | 2 |
| les-3-vallees | 27 | 21 (18) | 18 | 19 | 5 | 16 |
| tignes-val-disere | 18 | 14 (11) | 13 | 14 | 0 | 9 |

## Livigno: target met (40 runs)
- **Best sources:** the operators' own tables. Carosello 3000 / Sitas gives average **and** max % for 22 runs (carosello3000.com ski-pistes page). Mottolino gives one "Pendenza %" per run for 21 runs (mottolino.com piste page; the page itself blocks curl but WebFetch works). The Mottolino figure is an average, since it equals drop ÷ length; there is no Mottolino max.
- **Gaps:** there are no max figures for Mottolino runs. Verdolin (#11), Valle and Costaccia are official runs that are not in the app. Name matches to check: Lac Salin → "Lac Salin destra", Federia → "Federia destra", Blesaccia → "Blesaccia II", Larici → "Larice - FIS", Le Zete → "Zeta".
- **Flags:** the operator lists **Gessi** as black, but the app has it red. The Paramountains drop on the Mottolino page is a typo (550 m; the altitudes give 215 m).

## Les 3 Vallées: target met (18 runs)
- **Best source:** the **Comité de Ski de Savoie homologation sheets** (FFS inspection reports with average, max and min %, start/finish, length). The index is `https://www.comiteskisavoie.fr/la-boite-a-outils.html`, and the PDFs are under `/images/homologation-pistes/<year>/`; the old `/homologation/2022/` links that search engines return are 404. These sheets cover Eclipse, Roc de Fer, Stade E. Allais, Les Rochers, Stade de l'Aigle, Val Thorens (Y. Richard, Adrien Théaux, Béranger, Trolles, Chalets), Les Menuires (4 Vents, Combes, Petits Creux, Stade de Slalom) and Orelle (Peyron). Other sources: les3vallees.com experience pages (Grand Couloir 33°/39°, Vertical Experience 30°/37°, Ibex 33°, Eclipse 30%), meribel.net iconic pistes (Grand Couloir 85%, Couloir Tournier ~75%, Jockeys 45% average) and Wikipedia race-course infoboxes.
- **Gaps:** no published figures for ordinary blue or red runs, apart from race stadiums and Anémone-type courses. Some app lines are much shorter than the source run (Jockeys 213 m vs 1.5 km; Peyron 155 m vs a 1.9 km course).
- **Flags:** the Adrien Théaux sheet's 11.6% average is a typo (450 m over 1960 m is about 23%). The official Léo Lacroix figures (955 m drop over 1.6 km) cannot both be right. The Vertical Experience (Saulire) figures don't agree with each other. The app's Roc de Fer is the blue tourist run, not the downhill line.

## Tignes – Val d'Isère: target met (11 runs)
- **Best sources:** the same Savoie homologation sheets (Lognan, Tovière, Crocus, Double M, Anémone, Grande Motte stadium, OK, Orange-OK, Joseray, G, Diebold-OK, Stade Olympique de Bellevarde, Plan des Eaux), plus worldcup-valdisere.com (Face 71% max / 32.1% average; OK 52% max) and Wikipedia.
- **Gaps:** almost nothing has been published for Tignes's tourist runs. Tignes.net and Lumiplan give length and drop for 82 runs but no gradients; F can derive averages from `runs_official.json` if it wants more checks. These courses have no clear app run: Tovière GS (possibly Johan Clarey), Plan des Eaux, and the Grande Motte glacier stadium. The Stade Olympique → "Grand Stade" match is a guess.
- **Flags:** Double M race lines reach max 78–88% on a run the app has as red. The OK max is 52% on the World Cup site and Wikipedia, but 42% on the 2025 FFS downhill sheet. The World Cup site's 32% average for OK doesn't fit its own drop and length.

## Campiglio: short (8 runs, all black, mostly max only)
- **Best sources:** campigliodolomiti.it run pages and its "6 top black runs" page (Canalone Miramonti 27%/60%, Spinale Direttissima 70%, Amazzonia 60 or 67%, Pancugolo 69%, Tulot 69–70%, Plaza 36% average, Dolomitica Star/Tour averages). The Val di Sole tourist office "top slopes" page gives Little Grizzly 69.4% and Nera Folgarida 63%.
- **Gaps:** there are no published gradients for reds or blues, and only 2 averages. ski.it and visitvaldisole.it run tables give length and drop only. The FISI form PDFs I found are blank templates. The next thing to try is FIS race programmes or homologation sheets for Miramonti, Spinale and Folgarida, if they turn up.
- **Flags:** **Plaza** is new for 2026/27 and listed among the black runs at 1,682 m, but the app has Plaza as blue and 1,375 m long. Tulot (2.6 km / 900 m) and Pancugolo (950 m vs 490 m) have conflicting official lengths.

## Ski Arlberg: gap (1 published run)
- **Found:** Langer Zug (#215), steepest section 80% (official Lech Zürs page). The Karl-Schranz-Piste World Cup course has max 78% (38°), but no app run is matched to it. Seven runs have averages derived from official length and drop (White Ring legs, Zürser Täli, Langer Zug whole descent), all marked `published: false`.
- **Why:** skiarlberg.at run tables give number, name, difficulty and status only. The press "Data and facts" and "Ski Guide" PDFs are now 404. Third-party "steepest runs" lists disagree wildly; the Langer Zug alone is quoted at anywhere from "not quite 70%" to 142%, so I used none of them. FIS homologation certificates give drop and length but no gradients. A 2013 FIS race programme with full gradients (avg 34%, max 78%) is no longer served.
- **Next options, if needed:** the current FIS course profile for the Karl-Schranz-Piste, ÖSV homologation papers, or derived averages for more runs if official lengths and drops turn up.

## Sources not used
I didn't use Intermaps. I also didn't use skiresort.info, trailforks, onthesnow or other aggregators whose terms restrict reuse, or whose figures come from GPS tracks rather than the resort. Facts only; no text was copied.
