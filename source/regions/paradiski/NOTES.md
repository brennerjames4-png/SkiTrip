# Paradiski: region notes

<!-- build_region:start -->
## Build report (build_region.py)

Generated 07 Dec 2026 03:54 UTC by `python3 source/pipeline/build_region.py paradiski` in 2 s. Everything between the build_region markers is rewritten on every build; notes outside them are kept.

### Sources and attribution

- **Terrain:** produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Tiles: Copernicus_DSM_COG_10_N45_00_E006_00_DEM (AWS open data, `copernicus-dem-30m`). Sampled to the 50 m grid (no profile fitting; gradients are the DEM's). Copernicus GLO-30 is a surface model, so trees and buildings are included in it.
- **Forests:** © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium (CC BY 4.0). Class 10 (tree cover), averaged per grid cell into `forest.txt`.
- **Pistes, lifts, peaks, roads, village buildings and streets:** © OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright). Overpass (https://maps.mail.ru/osm/tools/overpass/api/interpreter), fetched 2026-12-06 19:06 UTC, OSM data as of 2026-12-06T19:03:51Z.
- **Official run and lift tables, huts, town spots, buses:** the research files in `research/` (each fact has its source URL there).

### Terrain

- Grid 500 × 412 = 206,000 nodes at 50 m over bbox s 45.44 w 6.615 n 45.625 e 6.935.
- Height range 623–3717 m. `hm.txt` is Uint16 of (h − 500) × 10, so it covers 500–7053 m: no clipping.
- Tree cover by height band (WorldCover): 600: 53%; 700: 58%; 800: 62%; 900: 81%; 1000: 82%; 1100: 73%; 1200: 71%; 1300: 72%; 1400: 69%; 1500: 66%; 1600: 68%; 1700: 64%; 1800: 61%; 1900: 53%; 2000: 33%; 2100: 10%; 2200: 2%; 2300: 1%; 2400: 0%; 2500: 0%; 2600: 0%; 2700: 0%; 2800: 0%; 2900: 0%; 3000: 0%; 3100: 0%; 3200: 0%; 3300: 0%; 3400: 0%; 3500: 0%.
- Fast load (`build.json` fastLoad): 26,087 of 51,045 2 × 2 blocks lie more than 1000 m from every run, lift, hut, town, peak and village box and are stored on the 100 m grid (their inner nodes on the block's two triangles); the app draws them with 2 triangles instead of 8 and paints them at half resolution. Nodes near the map keep their 50 m heights.

### Lifts: official altitudes vs terrain

116 of 128 official lifts drawn from OSM. 199 of 228 stations are within ±15 m of the official altitude; 20 lifts have a station further off. 1 drawn the wrong way in OSM (flipped). Terrain = the 50 m grid at the OSM end point, as the app shows it.

| No | Lift | Type | Official base | Terrain base (Δ) | Official top | Terrain top (Δ) | Flags |
|---|---|---|---|---|---|---|---|
|  | Col de Forcle | s | 2060 | 2039 (-21) | 2288 | 2249 (-39) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Funiplagne Grande Rochette | g | 1990 | 1988 (-2) | 2500 | 2495 (-5) | ride time estimated |
|  | Adrets | c | 1800 | 1797 (-3) | 1986 | 1971 (-15) | top off > 15 m, ride time estimated |
|  | Blanchets | c | 1934 | 1936 (+2) | 2372 | 2362 (-10) | ride time estimated |
|  | Inversens | c | 2204 | 2206 (+2) | 2716 | 2706 (-10) | ride time estimated |
|  | Roche | c | 1522 | 1523 (+1) | 2121 | 2112 (-9) | ride time estimated |
|  | Golf | c | 1990 | 1987 (-3) | 2123 | 2118 (-5) | ride time estimated |
|  | Stade | s | 2079 | 2082 (+3) | 2120 | 2124 (+4) | ride time estimated |
|  | Chalet de Bellecôte | c | 2278 | 2282 (+4) | 2565 | 2564 (-1) | ride time estimated |
|  | Droset | c | 2120 | 2123 (+3) | 2346 | 2343 (-3) | ride time estimated |
|  | Marmottes | c | 2020 | 2025 (+5) | 2205 | 2201 (-4) | ride time estimated |
|  | Saint-Jacques | c | 2120 | 2119 (-1) | 2235 | 2233 (-2) | ride time estimated |
|  | Varet | g | 2120 | 2120 (+0) | 2675 | 2671 (-4) | ride time estimated |
|  | Vagère | c | 1713 | 1713 (-0) | 2275 | 2276 (+1) | ride time estimated |
|  | Derby | c | 1935 | 1934 (-1) | 2330 | 2320 (-10) | ride time estimated |
|  | Vallandry | g | 1565 | 1566 (+1) | 2140 | 2132 (-8) | ride time estimated |
|  | Peisey | c | 1610 | 1611 (+1) | 2085 | 2083 (-2) | ride time estimated |
|  | Grand Col | c | 2450 | 2449 (-1) | 2830 | 2827 (-3) | ride time estimated |
|  | Aiguille Rouge | g | 2670 | 2665 (-5) | 3210 | 3190 (-20) | top off > 15 m, ride time estimated |
|  | Bois de l'Ours | c | 2020 | 2021 (+1) | 2410 | 2405 (-5) | ride time estimated |
|  | Arcabulle | c | 2145 | 2186 (+41) | 2540 | 2539 (-1) | base off > 15 m, ride time estimated |
|  | Funiculaire Arc-en-Ciel (Les Arcs Express) | g | 809 | 809 (-0) | 1619 | 1619 (+0) | no official altitude: terrain used |
|  | Mont Blanc | c | 1628 | 1630 (+2) | 2272 | 2264 (-8) | ride time estimated |
|  | Cachette | c | 1622 | 1624 (+2) | 2170 | 2169 (-1) | ride time estimated |
|  | Dos Rond | c | 2116 | 2118 (+2) | 2341 | 2329 (-12) | ride time estimated |
|  | Salla | c | 2196 | 2194 (-2) | 2349 | 2340 (-9) | ride time estimated |
|  | Plagne 1800 | c | 1800 | 1818 (+18) | 2003 | 2015 (+12) | base off > 15 m, ride time estimated |
|  | Crêtes | s | 2330 | 2334 (+4) | 2405 | 2388 (-17) | top off > 15 m, ride time estimated |
|  | Grenouilles | s | 1940 | 1943 (+3) | 1969 | 1965 (-4) | ride time estimated |
|  | Replat | s | 2289 | 2288 (-1) | 2290 | 2291 (+1) | reversed in OSM, ride time estimated |
|  | Aollets | s | 2074 | 2069 (-5) | 2292 | 2276 (-16) | top off > 15 m, ride time estimated |
|  | Chevrette | s | 2055 | 2066 (+11) | 2110 | 2116 (+6) | ride time estimated |
|  | Verdons Sud | c | 1830 | 1827 (-3) | 2480 | 2473 (-7) | ride time estimated |
|  | Grizzly | c | 1615 | 1613 (-2) | 2280 | 2271 (-9) | ride time estimated |
|  | Montchavin | c | 1250 | 1213 (-37) | 1709 | 1664 (-45) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Pierres Blanches | c | 1660 | 1666 (+6) | 2122 | 2121 (-1) | ride time estimated |
|  | Plan Bois | c | 1376 | 1374 (-2) | 1881 | 1876 (-5) | ride time estimated |
|  | Coches | g | 1225 | 1220 (-5) | 1442 | 1435 (-7) | ride time estimated |
|  | Patinoire | s | 1937 | 1436 (-501) | 1944 | 1448 (-496) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Vanoise Express | g | 1548 | 1547 (-1) | 1612 | 1606 (-6) |  |
|  | 2300 | c | 2020 | 2023 (+3) | 2195 | 2189 (-6) | ride time estimated |
|  | Petit Sauget | s | 1430 | 1429 (-1) | 1515 | 1513 (-2) | ride time estimated |
|  | Plagnettes | c | 2245 | 2249 (+4) | 2540 | 2537 (-3) | ride time estimated |
|  | Arpette | c | 2030 | 2026 (-4) | 2415 | 2400 (-15) | top off > 15 m, ride time estimated |
|  | Comborcière | c | 1829 | 1827 (-2) | 2316 | 2311 (-5) | ride time estimated |
|  | Lanchettes | c | 2130 | 2140 (+10) | 2495 | 2489 (-6) | ride time estimated |
|  | Cabriolet | g | 2055 | 2055 (+0) | 2130 | 2125 (-5) | ride time estimated |
|  | Cabri | s | 2027 | 2028 (+1) | 2080 | 2077 (-3) | ride time estimated |
|  | Snowpark | s | 2085 | 2084 (-1) | 2230 | 2231 (+1) | ride time estimated |
|  | Clocheret | c | 2030 | 2028 (-2) | 2375 | 2370 (-5) | ride time estimated |
|  | Bergerie | c | 1948 | 1951 (+3) | 2184 | 2178 (-6) | ride time estimated |
|  | Mélèzes | c | 1841 | 1849 (+8) | 1952 | 1951 (-1) | ride time estimated |
|  | Plateau de Carella | s | 1929 | 2410 (+481) | 1935 | 2412 (+477) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Solu | s | 2050 | 2052 (+2) | 2060 | 2061 (+1) | ride time estimated |
|  | Boulevard | c | 1946 | 1954 (+8) | 2000 | 2011 (+11) | ride time estimated |
|  | 1Er Virages | s | 2125 | 2126 (+1) | 2150 | 2155 (+5) | ride time estimated |
|  | Télémetro | g | 1968 | 1979 (+11) | 2100 | 2104 (+4) | ride time estimated |
|  | Gentil | s | 1539 | 1540 (+1) | 1612 | 1608 (-4) | ride time estimated |
|  | Borseliers III | s | 1955 | 1956 (+1) | 2100 | 2097 (-3) | ride time estimated |
|  | Eterlou | s | 1980 | 1972 (-8) | 2065 | 2055 (-10) | ride time estimated |
|  | Télébus | g | 1960 | 1973 (+13) | 2041 | 2054 (+13) | ride time estimated |
|  | Rhodos | s | 2115 | 2124 (+9) | 2135 | 2129 (-6) | ride time estimated |
|  | Éterlou | s | 2180 | 2185 (+5) | 2190 | 2186 (-4) | ride time estimated |
|  | Parchey | c | 1665 | 1656 (-9) | 1760 | 1759 (-1) | ride time estimated |
|  | Praconduit | s | 1823 | 1829 (+6) | 1847 | 1851 (+4) | ride time estimated |
|  | Télévillage | g | 1311 | 1309 (-2) | 1596 | 1597 (+1) | ride time estimated |
|  | Sucette de Montchavin | s | 1242 | 1200 (-42) | 1248 | 1210 (-38) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Tyrolien | s | 2097 | 2078 (-19) | 2140 | 2124 (-16) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Bauches | c | 1791 | 1793 (+2) | 2081 | 2079 (-2) | ride time estimated |
|  | Biquet | s | 2045 | 2050 (+5) | 2055 | 2060 (+5) | ride time estimated |
|  | Combettes | c | 1613 | 1623 (+10) | 1755 | 1754 (-1) | ride time estimated |
|  | Tommelet | s | 1615 | 1619 (+4) | 1665 | 1671 (+6) | ride time estimated |
|  | Rhonaz | s | 1800 | 1807 (+7) | 1850 | 1821 (-29) | top off > 15 m, ride time estimated |
|  | Vezaille | s | 1740 | 1734 (-6) | 1815 | 1817 (+2) | ride time estimated |
|  | Millerette | s | 1220 | 1222 (+2) | 1260 | 1258 (-2) | ride time estimated |
|  | Aiglon | s | 1971 | 1973 (+2) | 1990 | 1998 (+8) | ride time estimated |
|  | Plan Leschaux | s | 2100 | 2114 (+14) | 2273 | 2282 (+9) | ride time estimated |
|  | Ecureuils | s | 1825 | 1824 (-1) | 1891 | 1895 (+4) | ride time estimated |
|  | Quillis | c | 2300 | 2307 (+7) | 2366 | 2361 (-5) | ride time estimated |
|  | Jardin Alpin | c | 1675 | 1672 (-3) | 1770 | 1768 (-2) | ride time estimated |
|  | Charmettoger | c | 1745 | 1744 (-1) | 2120 | 2120 (+0) | ride time estimated |
|  | Dromadaires | s | 2018 | 2001 (-17) | 2100 | 2096 (-4) | base off > 15 m, ride time estimated |
|  | France | s | 1980 | 1995 (+15) | 1995 | 2003 (+8) | ride time estimated |
|  | 1ers Virages 1800 | s | 1827 | 1826 (-1) | 1832 | 1831 (-1) | ride time estimated |
|  | Dou du Praz | s | 2065 | 2065 (+0) | 2139 | 2135 (-4) | ride time estimated |
|  | Villards | g | 1707 | 1709 (+2) | 1826 | 1824 (-2) | ride time estimated |
|  | Montalbert | g | 1359 | 1360 (+1) | 1979 | 1973 (-6) | ride time estimated |
|  | Dahu | g | 1717 | 1714 (-3) | 1815 | 1805 (-10) | ride time estimated |
|  | Carreley | c | 1795 | 1795 (-0) | 2389 | 2383 (-6) | ride time estimated |
|  | Plan Vert | s | 2292 | 2294 (+2) | 2300 | 2298 (-2) | ride time estimated |
|  | Grangette | s | 1356 | 1358 (+2) | 1615 | 1615 (+0) | ride time estimated |
|  | Aime-La Plagne | s | 2060 | 2075 (+15) | 2094 | 2106 (+12) | base off > 15 m, ride time estimated |
|  | Envers | c | 1795 | 1799 (+4) | 2126 | 2121 (-5) | ride time estimated |
|  | Pré-Saint-Esprit | c | 1830 | 1831 (+1) | 2300 | 2297 (-3) | ride time estimated |
|  | Lac des Combes | s | 2120 | 2128 (+8) | 2155 | 2154 (-1) | ride time estimated |
|  | Lac Noir | g | 1440 | 1436 (-4) | 1886 | 1883 (-3) | ride time estimated |
|  | Télébuffette | g | 1376 | 1378 (+2) | 1439 | 1434 (-5) | ride time estimated |
|  | Bécoin | c | 1990 | 1997 (+7) | 2341 | 2330 (-11) | ride time estimated |
|  | Colorado | c | 1984 | 1991 (+7) | 2292 | 2294 (+2) | ride time estimated |
|  | Belle Plagne (tapis) | s | 2066 | 1930 (-136) | 2086 | 2070 (-16) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Colosses | c | 1936 | 1936 (+0) | 2254 | 2243 (-11) | ride time estimated |
|  | Arpette | c | 1935 | 1935 (-0) | 2346 | 2340 (-6) | ride time estimated |
|  | Carella | c | 2294 | 2300 (+6) | 2710 | 2711 (+1) | ride time estimated |
|  | Rossa | c | 2080 | 2063 (-17) | 2395 | 2373 (-22) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Borseliers | c | 1820 | 1823 (+3) | 2104 | 2101 (-3) | ride time estimated |
|  | Champagny | g | 1244 | 1247 (+3) | 1959 | 1954 (-5) | ride time estimated |
|  | Crozats | c | 2066 | 2061 (-5) | 2377 | 2368 (-9) | ride time estimated |
|  | Bijolin | c | 1818 | 1827 (+9) | 2285 | 2283 (-2) | ride time estimated |
|  | Lovatière | c | 2124 | 1996 (-128) | 2480 | 2468 (-12) | base off > 15 m, ride time estimated |
|  | Glaciers 1 - retour Roche de Mio | g | 2508 | 2508 (+0) | 2715 | 2715 (-0) | ride time estimated, no official altitude: terrain used |
|  | Glaciers 2 | g | 2734 | 2509 (-225) | 3080 | 3047 (-33) | base off > 15 m, top off > 15 m, ride time estimated |
|  | Transarc 2 | g | 2108 | 2105 (-3) | 2540 | 2542 (+2) | ride time estimated |
|  | Transarc 1 | g | 1707 | 1714 (+7) | 2108 | 2105 (-3) | ride time estimated |
|  | Villaroger | g | 1200 | 1201 (+1) | 2119 | 2116 (-3) | ride time estimated |
|  | Roche de Mio 1 | g | 1938 | 1934 (-4) | 2277 | 2270 (-7) | ride time estimated |
|  | Roche de Mio 2 | g | 2277 | 2275 (-2) | 2719 | 2707 (-12) | ride time estimated |

Missing from OSM (not drawn): Glaciers 1 - vers Live 3000, Petits Loups, Belle Plagne, Ange, Ourson, Indiens, Montalbert (surface lift), 1ère Glisse 1800, Eldorador, Flamme Olympique, 1ère Glisse, Azure

### Runs

- 1386 OSM run ways in the box; 1137 kept as run pieces (249 removed as phantoms or duplicates).
- 208 of 254 current official runs matched to OSM; 46 missing from OSM: Bergerie (Champagny-en-Vanoise), Levasset Bas (Champagny-en-Vanoise), Roc (Champagny-en-Vanoise), Tetras (Champagny-en-Vanoise), Rochu (Glacier / Live 3000), Bijolin (Montchavin – Les Coches), Mouflon (Montchavin – Les Coches), Retour Lac Noir (Montchavin – Les Coches), Edmond Blanchoz Bas (Aime 2000), Sapins (Aime 2000), Coqs (Aime 2000), Belle Plagne Debutant (Plagne Bellecôte), Indiens (Plagne Centre), Les Croes (Plagne Centre), Mira Bas (Plagne Centre), Carina (Plagne Centre), Jarsey (Montalbert), Montalbert Haut (Montalbert), Fornelet Bas (Montalbert), Piste Des Animaux (Arc 1600), Vezaille (Arc 1600), Belvedere 4 (Arc 1600), Traversee 1 (Arc 1600), 1Ere Glisse 1800 (Arc 1800), 1Ers Virages 1800 (Arc 1800), Piste Des Minis (Arc 1800), Arpette 3 (Arc 1800), L'alpage (Arc 1800), Maitaz (Arc 1800), Traversee 2 (Arc 1800), Reches 2 (Arc 1800), 1Ere Glisse 2000 (Arc 2000), 1Ers Virages (Bas Kl) (Arc 2000), Bosse De La Flamme (Arc 2000), Lac Des Combes (Arc 2000), Piste À Stef (Arc 2000), Vallee De L'arc 4 (Arc 2000), Arandelieres 2 (Arc 2000), 1Ere Glisse Vallandry (Peisey-Vallandry), 1Ers Virages Vallandry (Peisey-Vallandry), Cabri (Peisey-Vallandry), Belvedere 1 (Peisey-Vallandry), Foret 2 (Peisey-Vallandry), Parchey (Peisey-Vallandry), Perdrix (Peisey-Vallandry), 1Ere Glisse Villaroger (Villaroger).
- Named OSM runs not on the official list (kept with OSM colour): Accès Arc 1600, Accès Arc 2000, Accès Arcabulle, Accès Centre de vacances Jean Franco, Accès Colorado, Accès Peisey-Vallandry, Accès Plan-Peisey, Accès Stade de Slalom, Accès Transarc, Accès Village des Deux Têtes, Aiglon / Bergerie, Allée du Mont Blanc, Apocalypse Park, Arc 1950, Bas KL, Belvédère, Boarder Cross, Boardercross, Boardercross Plan Leschaux, Camp Filleuil, Charmettes, Chemin de Blanche Murée, Chemin de la Maitaz, Chemin du Front de Neige, Chemin du Mont Jovet, Combe des Veaux, Cornegidouille, Creux de Formeïan, Crêt Serru du Bas, Crêt Serru du Haut, Deux-Têtes, Dou de l'homme, Départ MMV, Easy Border, Eldorador, Espace Cross Champagny, Foglietta, Fun Slope, Galopins, Grand Soliet, Half-Pipe Tignes Val Claret, Impasse de la Source, KL, Kilometre Lance, L'Aiguille, L'Arpettaz, La Chapelle, La Combe, La Jaccotaz, La Mio, La Route Bleue, La Savonnette, La Vallée de la Mort, Le Rochu, Le Toboggan, Legend, Les Cabanes, Les Charmettes, Les Dolines, Les Laines, Les Pelées, Les Étroits, Liaison Grizzly, Liaison Mélèzes, Liaison Plan des Veaux, Liaison Plan des Violettes, Marsupilami, Natur' Découverte Grand Bois, Natur'Renard, Natur’ Crystal Dark, Natur’ Morion, Natur’ Shaper's Paradise, Ninja, Passage Facile des Blanchets, Pavot, Piste à Steph, Pitots, Plan des Veaux, Planay, Pramecou, Premiers Virages, Pré, Retour Bataillettaz, Retour Lagrange Vacances - Aspen, Retour MMV, Retour Plan Peisey, Route de Courbaton, Route des Chalets de l'Arc, Route des Espagnols, Route des Lanchettes, Route des Lys, Route du Rey, Route du Tommelet, Rue de la Piste des Étoiles, Rêches, Signal, Ski de bosses, Ski tranquille, Snow Park, Stade, Stade Slalom Peisey, Stade Vezaille, Stade de Ballet, Stade de Bosses, Stade de Saut, Stade de Slalom de Champagny, Stade de la Buffette, Stade de slalom Jean-Luc Crétier, SuperSlalom, The Big Bosses, Tommelet, Vallée Perdue, Vallée de l'Arc, Varet, Variante Emile Allais, Variante Mont de la Guerre - Liaison Les Bois, Vers Arc 1800, Vers Crêtes, Violettes, Woodstock.
- Piste length on the map by kind: B 247.3 km, G 9.6 km, K 53.4 km, P 9.6 km, R 108.1 km, U 15.3 km.

### Validation runs (official length and drop vs the model; target ±5%)

Model length = the app's run length (pieces joined, duplicates not summed, slope distance); plan length = the OSM pieces' map length summed; model drop and top–bottom = the ends of the OSM run on the terrain grid. Where the model's top or bottom differs from the official one, the OSM line does not cover the whole run (compare the lift-station check above, which tests the terrain itself).

| Run | Area | Official length | Model length | Δ | Plan length (pieces summed) | Official drop | Model drop | Δ | Official top–bottom | Model top–bottom | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Mont Blanc | Montchavin – Les Coches | 7693 | 7771 | +1.0% | 8461 | 1125 | 1108 | -1.5% | 2335–1210 | 2329–1220 | within 5% |
| Mont de la Guerre | Champagny-en-Vanoise | 6895 | 6125 | -11.2% | 5952 | 1010 | 1075 | +6.5% | 2260–1250 | 2322–1247 | outside 5% |
| Combe | Glacier / Live 3000 | 3662 | 2997 | -18.1% | 2937 | 595 | 533 | -10.5% | 3110–2515 | 3047–2515 | outside 5% |
| Bozelet | Champagny-en-Vanoise | 4318 | 3504 | -18.9% | 3755 | 650 | 641 | -1.4% | 2475–1825 | 2472–1832 | outside 5% |
| Aiguille Rouge (summit to Villaroger) | Arc 2000 | 7000 | — | — | — | 2000 | — | — | — | — | not on the map |

### Huts

| Hut | Published m | Terrain m |
|---|---|---|
| Chalet de la Grande Rochette | 2482 | 2492 |
| Chalet des Dolines | 2104 | 2105 |
| La Bergerie | 2148 | 2157 |
| Le Dou du Praz | 2119 | 2121 |
| L'Arpette | 2140 | 2144 |
| Le Bonnet | 1950 | 1952 |
| La Roche de Mio | 2695 | 2708 |
| Les Inversens | 2630 | 2639 |
| Live 3000 'Le Sixième Ciel' | 3019 | 3042 |
| Le Biollet | 2299 | 2310 |
| Le Chalet | 2066 | 2063 |
| Le Chalet de la Roche | 1526 | 1522 |
| Le 360° | 1969 | 1971 |
| Le Forperet | 1592 | 1595 |
| Le Joli Bois | 1537 | 1544 |
| Le Chalet du Friolin | 1798 | 1794 |
| Le Cristal des Neiges | 1881 | 1877 |
| Le Poste | 1807 | 1812 |
| Les Pierres Blanches | 2114 | 2117 |
| Le Carroley | 2108 | 2110 |
| Chalet du Plan Bois 'Chez Laurette' | 1824 | 1824 |
| Les Borseliers | 1807 | 1815 |
| Roc des Blanchets | 2086 | 2087 |
| Restaurant la Rossa | 1955 | 1962 |
| Les Killis | 2298 | 2304 |
| Le Chalet des Verdons Sud | 1973 | 1983 |
| La Folie Douce des Arcs | 1808 | 1813 |
| La Fruitière (Folie Douce) | 1810 | 1815 |
| Les Chalets de l'Arc | 2160 | 2168 |
| Bulle Café | 2186 | 2189 |
| Le Spot | 2538 | 2540 |
| Belliou la Fumée | 1831 | 1832 |
| Chalet Pré Saint-Esprit | 1832 | 1831 |
| Le Sanglier qui Fume | 1691 | 1696 |
| Chalet Grillette | 1891 | 1898 |
| l'Arpette (Arcs) | 2041 | 2051 |
| L'Altiport | 2080 | 2086 |
| Aux Enfants Terribles | 2118 | 2123 |
| Blanche Murée | 2015 | 2020 |
| Les 3 Saveurs | 2091 | 2098 |
| La Fragola di Neve | 1927 | 1927 |
| Brasserie des Pistes | 1637 | 1639 |

### Villages (OSM buildings per box)

| Village box | Buildings | Streets | Areas | Box (s, w, n, e) |
|---|---|---|---|---|
| Plagne Centre | 164 | 167 | 34 | 45.502, 6.6715, 45.5085, 6.68 |
| Aime 2000 | 10 | 4 | 0 | 45.505, 6.663, 45.5095, 6.6715 |
| Plagne 1800 | 162 | 28 | 19 | 45.5105, 6.6745, 45.515, 6.682 |
| Plagne Villages and Soleil | 92 | 43 | 10 | 45.5055, 6.683, 45.5105, 6.692 |
| Plagne Bellecôte | 48 | 28 | 10 | 45.5115, 6.6945, 45.516, 6.699 |
| Belle Plagne | 34 | 14 | 5 | 45.5075, 6.6995, 45.5125, 6.707 |
| Montchavin | 190 | 113 | 15 | 45.5575, 6.7335, 45.5625, 6.74 |
| Les Coches | 159 | 36 | 22 | 45.5515, 6.7295, 45.5565, 6.735 |
| Montalbert | 230 | 73 | 4 | 45.532, 6.631, 45.538, 6.64 |
| Champagny-en-Vanoise | 799 | 211 | 21 | 45.45, 6.686, 45.462, 6.7 |
| Arc 1600 | 100 | 105 | 13 | 45.5915, 6.79, 45.5965, 6.799 |
| Arc 1800 | 150 | 215 | 29 | 45.57, 6.77, 45.5775, 6.784 |
| Arc 1950 and Arc 2000 | 170 | 126 | 21 | 45.569, 6.824, 45.575, 6.835 |
| Plan Peisey and Vallandry | 439 | 107 | 16 | 45.553, 6.757, 45.56, 6.769 |
| Peisey-Nancroix | 292 | 54 | 5 | 45.544, 6.752, 45.549, 6.759 |
| Villaroger | 143 | 20 | 4 | 45.589, 6.87, 45.594, 6.879 |
| Bourg-Saint-Maurice | 1032 | 455 | 152 | 45.615, 6.764, 45.622, 6.777 |

### Transport links

2 bus and 2 walk links between lift bottom stations (roads.json). 0 links of suspended shuttles kept in `suspendedLinks`, not routed.

### Data sizes

| File | Bytes |
|---|---|
| data.json | 382,567 |
| hm.txt | 549,336 |
| osm_towns.json | 843,592 |
| spots.json | 13,176 |
| roads.json | 126,076 |
| patches.json | 32,372 |
| runs_official.json | 12,300 |
| lifts_official.json | 44,328 |
| forest.txt | 274,668 |

### Mismatch log

- **lift / altitude-from-terrain** (2)
  - Funiculaire Arc-en-Ciel (Les Arcs Express): no official base/top altitude, terrain heights used
  - Glaciers 1 - retour Roche de Mio: no official base/top altitude, terrain heights used
- **lift / missing-from-osm** (12)
  - official lift Glaciers 1 - vers Live 3000 has no OSM line: not drawn
  - official lift Petits Loups has no OSM line: not drawn
  - official lift Belle Plagne has no OSM line: not drawn
  - official lift Ange has no OSM line: not drawn
  - official lift Ourson has no OSM line: not drawn
  - official lift Indiens has no OSM line: not drawn
  - official lift Montalbert (surface lift) has no OSM line: not drawn
  - official lift 1ère Glisse 1800 has no OSM line: not drawn
  - official lift Eldorador has no OSM line: not drawn
  - official lift Flamme Olympique has no OSM line: not drawn
  - official lift 1ère Glisse has no OSM line: not drawn
  - official lift Azure has no OSM line: not drawn
- **lift / name-only** (12)
  - OSM 805795424 station 'Montalbert': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 484946751 station 'Mélèzes': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 224261269 station 'Arpette': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 4295887 drag_lift 'Montalbert': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 805795429 station 'Montalbert': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 90827455 station 'Arpette': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 1155416294 rope_tow 'Replat': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 23139443 chair_lift 'Mont Blanc': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 625504018 magic_carpet 'Patinoire': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 711283833 magic_carpet 'Vallandry': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 908460167 magic_carpet 'Mélèzes': same name as an official lift that has its own OSM way: not that lift, left out
  - OSM 224982632 magic_carpet 'Marmottes': same name as an official lift that has its own OSM way: not that lift, left out
- **lift / osm-not-official** (46)
  - OSM 23137723 chair_lift 'Grand Plan' not in the official list: left out
  - OSM 23137724 chair_lift 'Arpettaz' not in the official list: left out
  - OSM 23137725 chair_lift 'Aiguille' not in the official list: left out
  - OSM 23137727 chair_lift 'Marquise' not in the official list: left out
  - OSM 23139235 gondola 'TCD10 des Boisses' not in the official list: left out
  - OSM 23139348 chair_lift 'Aiguille Percée' not in the official list: left out
  - OSM 23139442 chair_lift 'Tommeuses' not in the official list: left out
  - OSM 23139559 gondola 'Tovière' not in the official list: left out
  - OSM 23139602 chair_lift 'TSD6 Bollin' not in the official list: left out
  - OSM 23139614 chair_lift 'Tufs' not in the official list: left out
  - OSM 23139636 chair_lift 'TSD6 Tichot' not in the official list: left out
  - OSM 23139639 chair_lift 'TSD6 Grattalu' not in the official list: left out
  - OSM 23139700 chair_lift 'Merles' not in the official list: left out
  - OSM 23139705 platter 'Lavachet' not in the official list: left out
  - OSM 23139769 chair_lift 'Palafour' not in the official list: left out
  - OSM 23139845 chair_lift 'TSD6 Chaudannes' not in the official list: left out
  - OSM 23139849 chair_lift 'Grand Huit' not in the official list: left out
  - OSM 23139903 chair_lift 'Lanches' not in the official list: left out
  - OSM 23656200 chair_lift 'Petit Bois' not in the official list: left out
  - OSM 46658412 chair_lift 'Rosset' not in the official list: left out
  - OSM 46786154 chair_lift 'TSF3 Col des Vés' not in the official list: left out
  - OSM 46820982 t-bar 'Slalom' not in the official list: left out
  - OSM 47374114 platter 'TKD1 Chardonnet' not in the official list: left out
  - OSM 47377051 platter 'Combe Folle' not in the official list: left out
  - OSM 47377058 chair_lift 'TSD6 Aiguille Rouge' not in the official list: left out
  - OSM 47377567 chair_lift 'Almes' not in the official list: left out
  - OSM 47478616 platter 'TKD1 Col du Palet' not in the official list: left out
  - OSM 52115230 chair_lift 'Paquis' not in the official list: left out
  - OSM 57382041 chair_lift 'Borsat' not in the official list: left out
  - OSM 223966482 platter 'Raffort' not in the official list: left out
  - OSM 232155745 platter 'Manège Club Med' not in the official list: left out
  - OSM 263347888 rope_tow 'Tétras' not in the official list: left out
  - OSM 620140257 gondola 'TCD8 des Brévières' not in the official list: left out
  - OSM 768853503 drag_lift 'TKE Grande Parei' not in the official list: left out
  - OSM 818116169 cable_car 'Vanoise Express 2' not in the official list: left out
  - OSM 1080049565 rope_tow '' not in the official list: left out
  - OSM 1080050654 rope_tow '' not in the official list: left out
  - OSM 1097016894 chair_lift 'Fresse' not in the official list: left out
  - OSM 1106804050 t-bar 'Snow Park' not in the official list: left out
  - OSM 1201464682 rope_tow '' not in the official list: left out
  - OSM 1201464683 rope_tow '' not in the official list: left out
  - OSM 1246919965 gondola 'Glaciers' not in the official list: left out
  - OSM 1253287509 platter '' not in the official list: left out
  - OSM 1310602047 chair_lift 'TSD6 Marais' not in the official list: left out
  - OSM 1361150095 rope_tow 'Tétras' not in the official list: left out
  - OSM 1445270082 gondola 'Roche de Mio' not in the official list: left out
- **lift / skipped** (39)
  - OSM 30769977 magic_carpet Centre (magic carpet: not drawn)
  - OSM 155711859 magic_carpet Eldorador (magic carpet: not drawn)
  - OSM 220861154 magic_carpet Flamme Olympique (magic carpet: not drawn)
  - OSM 224261272 magic_carpet Ourson (magic carpet: not drawn)
  - OSM 224982633 magic_carpet Galopins (magic carpet: not drawn)
  - OSM 246488265 magic_carpet Jardin d'Enfants Plagne Villages (magic carpet: not drawn)
  - OSM 256983046 magic_carpet Oxygène (magic carpet: not drawn)
  - OSM 262850177 magic_carpet Tapis 1 Tignes 1800 (magic carpet: not drawn)
  - OSM 380399497 magic_carpet Belle Plagne (magic carpet: not drawn)
  - OSM 508694377 magic_carpet Blanchot (magic carpet: not drawn)
  - OSM 711283834 magic_carpet École (magic carpet: not drawn)
  - OSM 769755493 magic_carpet Ange 2 (magic carpet: not drawn)
  - OSM 908460165 magic_carpet Ourson (magic carpet: not drawn)
  - OSM 908460168 magic_carpet Sifflote (magic carpet: not drawn)
  - OSM 927135330 magic_carpet Mini Club (magic carpet: not drawn)
  - OSM 931397055 magic_carpet Pente École (magic carpet: not drawn)
  - OSM 931397061 magic_carpet 1ere glisse 1800 (magic carpet: not drawn)
  - OSM 931397064 magic_carpet Jackson (magic carpet: not drawn)
  - OSM 931397065 magic_carpet Bougnette (magic carpet: not drawn)
  - OSM 931397072 magic_carpet Ange (magic carpet: not drawn)
  - OSM 1019781471 magic_carpet Oursons Plagne Montalbert (magic carpet: not drawn)
  - OSM 1019781474 magic_carpet Piou Piou (magic carpet: not drawn)
  - OSM 1019781482 magic_carpet Cap Vacances (magic carpet: not drawn)
  - OSM 1019781484 magic_carpet Petits Loups (magic carpet: not drawn)
  - OSM 1019781485 magic_carpet Planchamps (magic carpet: not drawn)
  - OSM 1019781486 magic_carpet Club Med (magic carpet: not drawn)
  - OSM 1080097949 magic_carpet  (magic carpet: not drawn)
  - OSM 1097016895 magic_carpet Club Méditerrannée (magic carpet: not drawn)
  - OSM 1097016897 magic_carpet Club PiouPiou (magic carpet: not drawn)
  - OSM 1101507799 magic_carpet Val Claret (magic carpet: not drawn)
  - OSM 1103904251 magic_carpet Tapis 2 Tignes 1800 (magic carpet: not drawn)
  - OSM 1104054309 magic_carpet Snowtubing (magic carpet: not drawn)
  - OSM 1150711147 magic_carpet Premières Glisses (magic carpet: not drawn)
  - OSM 1152407522 magic_carpet  (magic carpet: not drawn)
  - OSM 1158635340 magic_carpet  (magic carpet: not drawn)
  - OSM 1216895900 magic_carpet  (magic carpet: not drawn)
  - OSM 1226559324 magic_carpet Aiguillette (magic carpet: not drawn)
  - OSM 1226559325 magic_carpet Petit Chemin (magic carpet: not drawn)
  - OSM 1346357315 magic_carpet  (magic carpet: not drawn)
- **lift / type** (1)
  - Belle Plagne (tapis): OSM gondola, official magic carpet: official kept
- **run / area** (78)
  - OSM 23139341 'Poney' sits by a Arc 2000 lift; official sub-area Peisey-Vallandry used
  - OSM 42838067 'Plan Bois' sits by a Arc 1800 lift; official sub-area Montchavin – Les Coches used
  - OSM 42838076 'Lac' sits by a Arc 1800 lift; official sub-area Arc 2000 used
  - OSM 47374116 'Combe' sits by a Arc 2000 lift; official sub-area Glacier / Live 3000 used
  - OSM 47419359 'Golf' sits by a Glacier / Live 3000 lift; official sub-area Aime 2000 used
  - OSM 48230173 'Arpette' sits by a Arc 2000 lift; official sub-area Plagne Bellecôte used
  - OSM 48830855 'Réservoir' sits by a Villaroger lift; official sub-area Aime 2000 used
  - OSM 49802722 'Droset' sits by a Villaroger lift; official sub-area Arc 2000 used
  - OSM 50118203 'Bois de l'Ours' sits by a Arc 1600 lift; official sub-area Arc 2000 used
  - OSM 53224372 'Barmont' sits by a Arc 1800 lift; official sub-area Peisey-Vallandry used
  - OSM 156079435 'Réservoir' sits by a Villaroger lift; official sub-area Aime 2000 used
  - OSM 156813862 'Gollet' sits by a Arc 1800 lift; official sub-area Arc 1600 used
  - OSM 218242131 'Verdons' sits by a Champagny-en-Vanoise lift; official sub-area Plagne Centre used
  - OSM 220712920 'Villaroger' sits by a Arc 2000 lift; official sub-area Villaroger used
  - OSM 220721134 'Fond Blanc' sits by a Arc 2000 lift; official sub-area Arc 1600 used
  - OSM 220758949 'Bois de Saule' sits by a Bourg-Saint-Maurice lift; official sub-area Arc 1600 used
  - OSM 220758950 'Bois de Saule' sits by a Bourg-Saint-Maurice lift; official sub-area Arc 1600 used
  - OSM 221981324 'Lac' sits by a Glacier / Live 3000 lift; official sub-area Arc 2000 used
  - OSM 224256812 'Hara Kiri' sits by a Plagne Centre lift; official sub-area Champagny-en-Vanoise used
  - OSM 224982631 'Marmottes' sits by a Villaroger lift; official sub-area Montchavin – Les Coches used
  - OSM 224984290 'Plan Bois' sits by a Villaroger lift; official sub-area Montchavin – Les Coches used
  - OSM 227760148 'Bozelet' sits by a Plagne Centre lift; official sub-area Champagny-en-Vanoise used
  - OSM 262845949 'Bois de Saule' sits by a Bourg-Saint-Maurice lift; official sub-area Arc 1600 used
  - OSM 339795003 'Poney' sits by a Arc 2000 lift; official sub-area Peisey-Vallandry used
  - OSM 367871543 'Col des Frettes' sits by a Arc 1600 lift; official sub-area Arc 1800 used
  - OSM 377283185 'Lac' sits by a Arc 1800 lift; official sub-area Arc 2000 used
  - OSM 399259147 'Gavotte' sits by a Plagne Centre lift; official sub-area Aime 2000 used
  - OSM 399721194 'Les Coqs' sits by a Aime 2000 lift; official sub-area Arc 1800 used
  - OSM 583583811 'Edelweiss' sits by a Arc 1800 lift; official sub-area Arc 2000 used
  - OSM 676919403 'Bosses' sits by a Plagne Centre lift; official sub-area Champagny-en-Vanoise used
  - OSM 682829747 'Malgovert' sits by a Arc 2000 lift; official sub-area Arc 1600 used
  - OSM 818116177 'Émile Allais' sits by a Montalbert lift; official sub-area Aime 2000 used
  - OSM 818116178 'Golf' sits by a Montalbert lift; official sub-area Aime 2000 used
  - OSM 819154052 'Malgovert' sits by a Arc 2000 lift; official sub-area Arc 1600 used
  - OSM 819156171 'Barmont' sits by a Arc 1800 lift; official sub-area Peisey-Vallandry used
  - OSM 819361573 'Gollet' sits by a Arc 1800 lift; official sub-area Arc 1600 used
  - OSM 819361581 'Gollet' sits by a Arc 1800 lift; official sub-area Arc 1600 used
  - OSM 819361582 'Gollet' sits by a Arc 1800 lift; official sub-area Arc 1600 used
  - OSM 819371485 'Rhonaz' sits by a Arc 2000 lift; official sub-area Villaroger used
  - OSM 819371486 'Rhonaz' sits by a Arc 2000 lift; official sub-area Villaroger used
  - OSM 819532429 'Gollet' sits by a Arc 1800 lift; official sub-area Arc 1600 used
  - OSM 819541902 'Réservoir' sits by a Villaroger lift; official sub-area Aime 2000 used
  - OSM 822092032 'Bois de Saule' sits by a Bourg-Saint-Maurice lift; official sub-area Arc 1600 used
  - OSM 822092038 'Bois de Saule' sits by a Bourg-Saint-Maurice lift; official sub-area Arc 1600 used
  - OSM 822323453 'Edmond Blanchoz' sits by a Montalbert lift; official sub-area Aime 2000 used
  - OSM 822323457 'Edmond Blanchoz' sits by a Montalbert lift; official sub-area Aime 2000 used
  - OSM 973151498 'Bois de Saule' sits by a Bourg-Saint-Maurice lift; official sub-area Arc 1600 used
  - OSM 1014472473 'Golf' sits by a Montalbert lift; official sub-area Aime 2000 used
  - OSM 1057120201 'Edmond Blanchoz' sits by a Montalbert lift; official sub-area Aime 2000 used
  - OSM 1057120202 'Edmond Blanchoz' sits by a Montalbert lift; official sub-area Aime 2000 used
  - OSM 1080055023 'Grand Renard' sits by a Arc 2000 lift; official sub-area Arc 1800 used
  - OSM 1080304355 'Arpette' sits by a Arc 2000 lift; official sub-area Plagne Bellecôte used
  - OSM 1084242275 'Barmont' sits by a Arc 1800 lift; official sub-area Peisey-Vallandry used
  - OSM 1084242276 'Barmont' sits by a Arc 1800 lift; official sub-area Peisey-Vallandry used
  - OSM 1084242283 'Barmont' sits by a Arc 1800 lift; official sub-area Peisey-Vallandry used
  - OSM 1131286340 'Grand Renard' sits by a Arc 2000 lift; official sub-area Arc 1800 used
  - OSM 1152667581 'Barmont' sits by a Arc 1800 lift; official sub-area Peisey-Vallandry used
  - OSM 1152667583 'Barmont' sits by a Arc 1800 lift; official sub-area Peisey-Vallandry used
  - OSM 1154342601 'Combe' sits by a Arc 2000 lift; official sub-area Glacier / Live 3000 used
  - OSM 1158361973 'Malgovert' sits by a Arc 2000 lift; official sub-area Arc 1600 used
  - OSM 1172594938 'Plan Bois' sits by a Villaroger lift; official sub-area Montchavin – Les Coches used
  - OSM 1172594939 'Plan Bois' sits by a Villaroger lift; official sub-area Montchavin – Les Coches used
  - OSM 1172594941 'Plan Bois' sits by a Villaroger lift; official sub-area Montchavin – Les Coches used
  - OSM 1172594942 'Plan Bois' sits by a Arc 2000 lift; official sub-area Montchavin – Les Coches used
  - OSM 1172594943 'Plan Bois' sits by a Arc 2000 lift; official sub-area Montchavin – Les Coches used
  - OSM 1172594945 'Plan Bois' sits by a Villaroger lift; official sub-area Montchavin – Les Coches used
  - OSM 1188067513 'Route des Bauches' sits by a Vanoise Express lift; official sub-area Montchavin – Les Coches used
  - OSM 1198951429 'Gollet' sits by a Arc 1800 lift; official sub-area Arc 1600 used
  - OSM 1223734603 'Marmottes' sits by a Villaroger lift; official sub-area Montchavin – Les Coches used
  - OSM 1246822944 'Ours' sits by a Vanoise Express lift; official sub-area Plagne Bellecôte used
  - OSM 1273544395 'Malgovert' sits by a Arc 2000 lift; official sub-area Arc 1600 used
  - OSM 1352703242 'Écartée' sits by a Plagne Bellecôte lift; official sub-area Plagne Centre used
  - OSM 1421522653 'Lac' sits by a Arc 1800 lift; official sub-area Arc 2000 used
  - OSM 1429956447 'Plan Bois' sits by a Villaroger lift; official sub-area Montchavin – Les Coches used
  - OSM 1429956450 'Marmottes' sits by a Villaroger lift; official sub-area Montchavin – Les Coches used
  - OSM 1489984675 'Aigle' sits by a Arc 2000 lift; official sub-area Peisey-Vallandry used
  - OSM 1512019697 'Plan Bois' sits by a Arc 2000 lift; official sub-area Montchavin – Les Coches used
  - OSM 1549150468 'Dérochoir' sits by a Plagne Bellecôte lift; official sub-area Glacier / Live 3000 used
- **run / clipped** (14)
  - OSM 23139444 'Moutons' runs past the terrain box: clipped
  - OSM 23139471 'Borsat' runs past the terrain box: clipped
  - OSM 23139905 'Génépy' runs past the terrain box: clipped
  - OSM 30721468 'Les Tines' runs past the terrain box: clipped
  - OSM 47374117 'Edelweiss' runs past the terrain box: clipped
  - OSM 56681460 'Vallée Perdue' runs past the terrain box: clipped
  - OSM 94376859 'Double M' runs past the terrain box: clipped
  - OSM 238067705 'Pylônes' runs past the terrain box: clipped
  - OSM 257128546 'Marcassin' runs past the terrain box: clipped
  - OSM 330283967 'Fresse' runs past the terrain box: clipped
  - OSM 330481983 'Fresse' runs past the terrain box: clipped
  - OSM 330486926 'Creux' runs past the terrain box: clipped
  - OSM 330765567 'Isolée' runs past the terrain box: clipped
  - OSM 1223734603 'Marmottes' runs past the terrain box: clipped
- **run / colour** (66)
  - Java: OSM U, official R (OSM 42654806)
  - Combe: OSM B, official R (OSM 47374116)
  - Golf: OSM U, official B (OSM 47419359)
  - Pelees: OSM B, official K (OSM 48064235)
  - Aiguille Rouge: OSM R, official K (OSM 48830853)
  - Lanches: OSM U, official K (OSM 48830858)
  - Droset: OSM U, official K (OSM 49802722)
  - Bois De L'ours: OSM U, official K (OSM 50118203)
  - Génépi: OSM U, official K (OSM 50118208)
  - Combes: OSM U, official K (OSM 50118209)
  - Bovet: OSM B, official R (OSM 146202425)
  - Chalets: OSM B, official G (OSM 155877924)
  - Les Coqs: OSM B, official R (OSM 156782324)
  - Derochoir: OSM U, official K (OSM 199569715)
  - Morbleu: OSM U, official K (OSM 199571318)
  - Grande Pente: OSM U, official K (OSM 218242113)
  - Gavotte: OSM B, official R (OSM 218242134)
  - Jardin Millerette: OSM B, official G (OSM 220758948)
  - Lac: OSM B, official R (OSM 221981323)
  - Lac: OSM B, official R (OSM 221981324)
  - Bellecote: OSM U, official K (OSM 222285833)
  - Marmottes: OSM G, official R (OSM 224982631)
  - Rouelles: OSM U, official K (OSM 225831772)
  - Tuffes: OSM U, official R (OSM 226708644)
  - Rossa : OSM R, official B (OSM 227635037)
  - Combes: OSM B, official K (OSM 227757713)
  - Combes: OSM B, official K (OSM 230767954)
  - Comborciere: OSM U, official K (OSM 241935033)
  - Robert Blanc: OSM U, official K (OSM 249184743)
  - Malatray: OSM U, official K (OSM 266605337)
  - Grands Melezes: OSM B, official R (OSM 367871537)
  - Palsembleu: OSM U, official K (OSM 383420441)
  - Les Coqs: OSM U, official R (OSM 399721194)
  - Chalets: OSM B, official G (OSM 583583820)
  - Les Bois: OSM B, official K (OSM 644064010)
  - Frisbee: OSM U, official K (OSM 676919406)
  - Malgovert: OSM U, official K (OSM 682829747)
  - Muguet: OSM U, official R (OSM 710263084)
  - Rossa : OSM R, official B (OSM 733981342)
  - Pavane: OSM R, official B (OSM 762726245)
  - Aiguille Rouge: OSM K, official R (OSM 803838368)
  - Malgovert: OSM U, official K (OSM 819154052)
  - Les Lys: OSM R, official B (OSM 819371482)
  - Chalets: OSM B, official G (OSM 819542775)
  - Chalets: OSM B, official G (OSM 819542776)
  - Aiguille Rouge: OSM R, official K (OSM 819545404)
  - Ecureuils: OSM U, official K (OSM 1080295481)
  - Grands Melezes: OSM B, official R (OSM 1080443413)
  - Grands Melezes: OSM B, official R (OSM 1080443414)
  - Coches: OSM B, official R (OSM 1097038375)
  - Rossa : OSM R, official B (OSM 1128274195)
  - Les Bois: OSM B, official K (OSM 1130885264)
  - Chalets: OSM B, official G (OSM 1148139756)
  - Combe: OSM B, official R (OSM 1154342601)
  - Malgovert: OSM U, official K (OSM 1158361973)
  - Montchavin: OSM B, official R (OSM 1247311308)
  - Malgovert: OSM U, official K (OSM 1273544395)
  - Marmottes: OSM G, official R (OSM 1429956450)
  - Combes: OSM B, official K (OSM 1429956457)
  - Pentue: OSM U, official K (OSM 1487758109)
  - Fond Blanc: OSM B, official K (OSM 1544588709)
  - Ecureuils: OSM U, official K (OSM 1544590173)
  - Ecureuils: OSM U, official K (OSM 1544591445)
  - Gavotte: OSM U, official R (OSM 1544598000)
  - Derochoir: OSM U, official K (OSM 1549150468)
  - Cretes: OSM U, official K (OSM 1557581191)
- **run / missing-from-osm** (46)
  - Champagny-en-Vanoise  Bergerie (green): on the official list, not in OSM
  - Champagny-en-Vanoise  Levasset Bas (blue): on the official list, not in OSM
  - Champagny-en-Vanoise  Roc (red): on the official list, not in OSM
  - Champagny-en-Vanoise  Tetras (red): on the official list, not in OSM
  - Glacier / Live 3000  Rochu (black): on the official list, not in OSM
  - Montchavin – Les Coches  Bijolin (blue): on the official list, not in OSM
  - Montchavin – Les Coches  Mouflon (blue): on the official list, not in OSM
  - Montchavin – Les Coches  Retour Lac Noir (blue): on the official list, not in OSM
  - Aime 2000  Edmond Blanchoz Bas (blue): on the official list, not in OSM
  - Aime 2000  Sapins (blue): on the official list, not in OSM
  - Aime 2000  Coqs (black): on the official list, not in OSM
  - Plagne Bellecôte  Belle Plagne Debutant (green): on the official list, not in OSM
  - Plagne Centre  Indiens (green): on the official list, not in OSM
  - Plagne Centre  Les Croes (blue): on the official list, not in OSM
  - Plagne Centre  Mira Bas (blue): on the official list, not in OSM
  - Plagne Centre  Carina (red): on the official list, not in OSM
  - Montalbert  Jarsey (blue): on the official list, not in OSM
  - Montalbert  Montalbert Haut (blue): on the official list, not in OSM
  - Montalbert  Fornelet Bas (red): on the official list, not in OSM
  - Arc 1600  Piste Des Animaux (green): on the official list, not in OSM
  - Arc 1600  Vezaille (green): on the official list, not in OSM
  - Arc 1600  Belvedere 4 (blue): on the official list, not in OSM
  - Arc 1600  Traversee 1 (blue): on the official list, not in OSM
  - Arc 1800  1Ere Glisse 1800 (green): on the official list, not in OSM
  - Arc 1800  1Ers Virages 1800 (green): on the official list, not in OSM
  - Arc 1800  Piste Des Minis (green): on the official list, not in OSM
  - Arc 1800  Arpette 3 (blue): on the official list, not in OSM
  - Arc 1800  L'alpage (blue): on the official list, not in OSM
  - Arc 1800  Maitaz (blue): on the official list, not in OSM
  - Arc 1800  Traversee 2 (blue): on the official list, not in OSM
  - Arc 1800  Reches 2 (red): on the official list, not in OSM
  - Arc 2000  1Ere Glisse 2000 (green): on the official list, not in OSM
  - Arc 2000  1Ers Virages (Bas Kl) (green): on the official list, not in OSM
  - Arc 2000  Bosse De La Flamme (blue): on the official list, not in OSM
  - Arc 2000  Lac Des Combes (blue): on the official list, not in OSM
  - Arc 2000  Piste À Stef (blue): on the official list, not in OSM
  - Arc 2000  Vallee De L'arc 4 (blue): on the official list, not in OSM
  - Arc 2000  Arandelieres 2 (red): on the official list, not in OSM
  - Peisey-Vallandry  1Ere Glisse Vallandry (green): on the official list, not in OSM
  - Peisey-Vallandry  1Ers Virages Vallandry (green): on the official list, not in OSM
  - Peisey-Vallandry  Cabri (green): on the official list, not in OSM
  - Peisey-Vallandry  Belvedere 1 (blue): on the official list, not in OSM
  - Peisey-Vallandry  Foret 2 (blue): on the official list, not in OSM
  - Peisey-Vallandry  Parchey (blue): on the official list, not in OSM
  - Peisey-Vallandry  Perdrix (red): on the official list, not in OSM
  - Villaroger  1Ere Glisse Villaroger (green): on the official list, not in OSM
- **run / osm-not-official** (403)
  - OSM 23137947 'La Chapelle' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 23137956 'Crêt Serru du Bas' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 23137972 'Liaison Plan des Veaux' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 23137974 'Combe des Veaux' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 23138146 'Natur’ Morion' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23139336 'Chardons' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23139342 'Sache' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23139444 'Moutons' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23139471 'Borsat' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23139637 'Carline' (B, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 23139702 'Accès Merles' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23139706 'Retour Lavachet' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23139770 'Saxifrage' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23139771 'Lys' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23139905 'Génépy' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 23950193 'Fun Slope' (B, Plagne Bellecôte) is not on the official list: kept with OSM colour
  - OSM 23950900 'Les Laines' (B, Montchavin – Les Coches) is not on the official list: kept with OSM colour
  - OSM 30708757 'Pavot' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 30721437 'Bruyères' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 30721460 'Perce-Neige' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 30721468 'Les Tines' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 32062371 'Lavachet' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 44645881 'Stade de la Buffette' (R, Montchavin – Les Coches) is not on the official list: kept with OSM colour
  - OSM 46658406 'Combe Folle' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 46771222 'Mélézes' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 47374115 'Anemone' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 47374118 'Almes' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 47377047 'Merles' (R, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 47377057 'Epilobes' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 47377207 'Ancolie' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 47377208 'Beau Plan' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 47378133 'Double M' (R, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 47378415 'Campanules' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 47478366 'Airelles' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 47478625 'Signal' (B, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 48044862 'Les Pelées' (U, Montchavin – Les Coches) is not on the official list: kept with OSM colour
  - OSM 50056812 'Retour Plan Peisey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 50056818 'Chemin de la Maitaz' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 50056826 'Accès Arcabulle' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 51044554 'Les Dolines' (B, Plagne Centre) is not on the official list: kept with OSM colour
  - OSM 51045644 'Les Étroits' (U, Aime 2000) is not on the official list: kept with OSM colour
  - OSM 52876767 'Envers de Campanules' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 53224369 'Premiers Virages' (G, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 53224371 'Accès Peisey-Vallandry' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 56681448 'Violettes' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 56681460 'Vallée Perdue' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 56681479 'Rocs' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 56681483 'Stade de Slalom' (R, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 56681499 'Snow Park' (P, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 56681511 'Joubarbe' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 56681526 'Mur' (R, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 56681531 'Pâquerettes' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 56681536 'Aiguille Percée' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 77821670 'Chemin de Blanche Murée' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 77821678 'Chemin de Blanche Murée' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 77821680 'Route du Rey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 77833336 'Route des Espagnols' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 89475180 'Cyclamen' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 89475234 'Grattalu' (B, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 89746230 'Henri' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 89758076 'Chemin vers le Lavachet (piste non répertoriée)' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 90410016 'Snow Park' (P, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 90410069 'Lavachet' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 90421613 'Digues' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 90427321 'Fresse' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 90440220 'Prémou' (B, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 94376859 'Double M' (R, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 124116473 'Natur'Renard' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 126049346 'Route des Chalets de l'Arc' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 148902804 'Colchique' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 150203852 'Œillet' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 156260477 'Accès Transarc' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 156821267 'Deux-Têtes' (U, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 157005785 'La Jaccotaz' (B, Montchavin – Les Coches) is not on the official list: kept with OSM colour
  - OSM 160407236 'Route des Chalets de l'Arc' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 189016298 'Route des Lys' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 210266230 'Creux' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 210270363 'Carline' (B, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 211972399 'Myosotis' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 211984753 'Rosset' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 211984755 'Trolles' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 220115651 'Bollin' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 220721127 'Accès Plan-Peisey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 220758943 'Accès Village des Deux Têtes' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 220758945 'Accès Arc 1600' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 220758947 'Violettes' (R, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 220863529 'Accès Arc 2000' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 220869851 'Vers Crêtes' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 220869859 'Kilometre Lance' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 222285535 'Varet' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 222285834 'Le Rochu' (U, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 223966491 'Variante Mont de la Guerre - Liaison Les Bois' (K, Champagny-en-Vanoise) is not on the official list: kept with OSM colour
  - OSM 223966499 'Variante Mont de la Guerre - Liaison Les Bois' (G, Champagny-en-Vanoise) is not on the official list: kept with OSM colour
  - OSM 224526986 'Boardercross Plan Leschaux' (P, Montchavin – Les Coches) is not on the official list: kept with OSM colour
  - OSM 224982638 'Galopins' (G, Villaroger) is not on the official list: kept with OSM colour
  - OSM 224982640 'Retour Bataillettaz' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 224984292 'La Savonnette' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 225131894 'Les Charmettes' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 225131907 'Grand Soliet' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 225131908 'L'Aiguille' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 225131912 'Creux de Formeïan' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 225131913 'Plan des Veaux' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 225133134 'Natur’ Shaper's Paradise' (U, Villaroger) is not on the official list: kept with OSM colour
  - OSM 225133142 'Natur’ Crystal Dark' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 225134458 'Le Toboggan' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 225134459 'Foglietta' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 225146618 'Natur' Découverte Grand Bois' (U, Villaroger) is not on the official list: kept with OSM colour
  - OSM 225146625 'Crêt Serru du Haut' (K, Villaroger) is not on the official list: kept with OSM colour
  - OSM 226698296 'Crocus' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 226698299 'Lavachet' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 226698303 'Lavachet' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 226698304 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 226698306 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 226698309 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 226837864 'Belvédère' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 227757711 'L'Arpettaz' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 227757717 'The Big Bosses' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 227971861 'Chemin de Blanche Murée' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 236569049 'Liaison Myrtilles Pitots' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 236569507 'Pitots' (P, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 236569508 'Pavot' (P, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 236569509 'Pitots' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 238067705 'Pylônes' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 243173640 'Tommelet' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 243173641 'Tommelet' (U, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 243173642 'Route des Espagnols' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 243663382 'Impasse de la Source' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 245614125 'Trolles' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 245614126 'Johan Clarey' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 245615656 'Liaison Plan des Violettes' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 245615659 'Planay' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 245657827 'Anémone' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 245658732 'Gentiane' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 245659062 'Stade de Lognan-Compétitions' (K, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 245659065 'Cafo' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 245660040 'Anciens téléskis de Grande Balme' (U, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 247506390 'Grattalu' (B, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 247506391 'Cirse' (R, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 247653900 'Half-Pipe Tignes Val Claret' (P, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 247653901 'Carline' (B, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 247846542 'Guerlain Chicherit' (U, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 247846545 'Pramecou' (K, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 247848809 'Bleuets' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 247848810 'Rhododendron' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 248017546 'Mélèzes' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 252917307 'Centre' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 252924292 'Asters' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 255697305 'Violettes' (R, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 255697307 'Violettes' (R, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 256863936 'Vallons de la Sache' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 256982368 'Liaison Mélèzes' (G, Aime 2000) is not on the official list: kept with OSM colour
  - OSM 257128546 'Marcassin' (U, Villaroger) is not on the official list: kept with OSM colour
  - OSM 260730378 'Cornegidouille' (B, Aime 2000) is not on the official list: kept with OSM colour
  - OSM 262750869 'Apocalypse Park' (P, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 262750872 'Tommelet' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 262750874 'Stade Vezaille' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 263009655 'Ski tranquille' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 263347883 'Vers Arc 1800' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 263350059 'Easy Border' (P, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 263350060 'Boarder Cross' (P, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 317190375 'Charmettes' (U, Montalbert) is not on the official list: kept with OSM colour
  - OSM 317821505 'Les Cabanes' (G, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 330226999 'Variante Emile Allais' (R, Aime 2000) is not on the official list: kept with OSM colour
  - OSM 330283967 'Fresse' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 330481983 'Fresse' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 330486920 'Henri' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 330486926 'Creux' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 330586538 'Route des Ruines' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 330663604 'Tracé de l'ancien téléski des Leitchoums' (U, Plagne Bellecôte) is not on the official list: kept with OSM colour
  - OSM 330663605 'Liaison tracé de l'ancien téléski des Leitchoums' (U, Plagne Centre) is not on the official list: kept with OSM colour
  - OSM 330765567 'Isolée' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 330765569 'Prariond' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 330765573 'Boïu' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 339795006 'Silène' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 363932956 'Les Cabanes' (G, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 367871544 'Snow Park' (P, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 367871545 'Apocalypse Park' (P, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 370345623 'Creux de Formeïan' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 377280402 'Accès Centre de vacances Jean Franco' (R, Montalbert) is not on the official list: kept with OSM colour
  - OSM 392527956 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 392527965 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 399259145 'Chemin du Mont Jovet' (B, Montalbert) is not on the official list: kept with OSM colour
  - OSM 402770892 'Stade' (R, Montalbert) is not on the official list: kept with OSM colour
  - OSM 405324095 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 430185446 'Chemin de Blanche Murée' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 430866692 'Snow Park' (P, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 438141189 'Vallée de l'Arc' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 450066147 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 450066148 'Primevères' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 461730312 'Chemin vers le Lavachet (piste non répertoriée)' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 508690356 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 555704362 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 555726068 'Rue de la Piste des Étoiles' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 555726070 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 555744872 'Rue de la Piste des Étoiles' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 555744873 'Rue de la Piste des Étoiles' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 555744874 'Rue de la Piste des Étoiles' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 574212950 'Stade de Ballet' (P, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 574213541 'Stade de Saut' (P, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 574213542 'Stade de Bosses' (P, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 583583816 'Route des Chalets de l'Arc' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 583583818 'Route des Lanchettes' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 583583821 'Route des Chalets de l'Arc' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 585966794 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 628969887 'Arcosses' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 668301881 'La Vallée de la Mort' (U, Plagne Centre) is not on the official list: kept with OSM colour
  - OSM 668715509 'Variante Emile Allais' (B, Aime 2000) is not on the official list: kept with OSM colour
  - OSM 668766671 'Fun Slope' (B, Plagne Bellecôte) is not on the official list: kept with OSM colour
  - OSM 668766672 'Fun Slope' (B, Plagne Bellecôte) is not on the official list: kept with OSM colour
  - OSM 669187508 'Ski de bosses' (K, Champagny-en-Vanoise) is not on the official list: kept with OSM colour
  - OSM 677132965 'Stade de slalom Jean-Luc Crétier' (R, Aime 2000) is not on the official list: kept with OSM colour
  - OSM 682634857 'Pré' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 686242349 'Mélèzes' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 686242350 'Mélèzes' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 686242351 'Mélèzes' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 686242352 'Chardons' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 686242354 'Mélèzes' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 686242357 'Arcosses' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 686244261 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 686311055 'Perce-Neige' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 686311056 'Lys' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 711280803 'Route des Espagnols' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 721242669 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 721242670 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 751028423 'Henri' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 770747421 'Stade Slalom Peisey' (R, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 770748267 'La Combe' (U, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 784766551 'SuperSlalom' (B, Aime 2000) is not on the official list: kept with OSM colour
  - OSM 784766553 'Retour MMV' (B, Aime 2000) is not on the official list: kept with OSM colour
  - OSM 784766554 'Départ MMV' (B, Aime 2000) is not on the official list: kept with OSM colour
  - OSM 805795418 'Retour Lagrange Vacances - Aspen' (B, Plagne Centre) is not on the official list: kept with OSM colour
  - OSM 805795422 'Accès Colorado' (B, Plagne Centre) is not on the official list: kept with OSM colour
  - OSM 805795428 'Stade' (R, Montalbert) is not on the official list: kept with OSM colour
  - OSM 819142767 'Retour Plan Peisey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 819144439 'Route des Espagnols' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 819144440 'Route des Espagnols' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 819144443 'Liaison Grizzly' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 819146854 'Route des Espagnols' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 819156170 'Chemin de Blanche Murée' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 819361576 'Vers Arc 1800' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 819371490 'Planay' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 819371491 'Route des Lys' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 819371492 'Route des Lys' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 819372686 'Route des Lys' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 819375533 'Route des Lys' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 819375534 'Route des Lys' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 819377312 'Route de Courbaton' (B, Bourg-Saint-Maurice) is not on the official list: kept with OSM colour
  - OSM 819377314 'Route de Courbaton' (B, Bourg-Saint-Maurice) is not on the official list: kept with OSM colour
  - OSM 819532428 'Route des Espagnols' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 819532431 'Route des Espagnols' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 819532438 'Ski tranquille' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 819532439 'Route des Espagnols' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 819532440 'Route du Tommelet' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 819541910 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 819541912 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 819541914 'Allée du Mont Blanc' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 819541915 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 819542774 'Piste à Steph' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 820205610 'Marsupilami' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 820205614 'Route du Rey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 820205615 'Route du Rey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 821729129 'Retour Plan Peisey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 821735361 'Accès Transarc' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 822092034 'Route de Courbaton' (B, Bourg-Saint-Maurice) is not on the official list: kept with OSM colour
  - OSM 822092035 'Route de Courbaton' (B, Bourg-Saint-Maurice) is not on the official list: kept with OSM colour
  - OSM 822092037 'Route de Courbaton' (B, Bourg-Saint-Maurice) is not on the official list: kept with OSM colour
  - OSM 822317309 'Henri' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 822317310 'Henri' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 822323459 'Cornegidouille' (B, Montalbert) is not on the official list: kept with OSM colour
  - OSM 822323460 'Chemin du Mont Jovet' (K, Montalbert) is not on the official list: kept with OSM colour
  - OSM 837890331 'La Chapelle' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 850577187 'Aiglon / Bergerie' (G, Champagny-en-Vanoise) is not on the official list: kept with OSM colour
  - OSM 850577188 'Stade de Slalom de Champagny' (R, Champagny-en-Vanoise) is not on the official list: kept with OSM colour
  - OSM 850577189 'Accès Stade de Slalom' (K, Champagny-en-Vanoise) is not on the official list: kept with OSM colour
  - OSM 850577192 'La Route Bleue' (B, Champagny-en-Vanoise) is not on the official list: kept with OSM colour
  - OSM 850577198 'La Route Bleue' (B, Champagny-en-Vanoise) is not on the official list: kept with OSM colour
  - OSM 894504235 'Joubarbe' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 894504236 'Smoothie' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 906642345 'Centre' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 931397068 'Belvédère' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 970166537 'Accès Arcabulle' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 970386245 'Piste à Steph' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 970386249 'Rêches' (R, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 970426796 'Legend' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 970432931 'Les Cabanes' (G, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 970965989 'Route des Espagnols' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 970974409 'Accès Transarc' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 971113610 'Accès Transarc' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 971113617 'Accès Transarc' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 971761839 'Route des Lys' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 971762773 'Route des Lys' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1030803015 'Retour Plan Peisey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1030803016 'Retour Plan Peisey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1030803018 'Piste à Steph' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1030803019 'Route des Chalets de l'Arc' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1081323837 'Woodstock' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1081391322 'Corniche' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1084222790 'Ski tranquille' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 1084222791 'Ski tranquille' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 1084248511 'Planay' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1084248512 'Planay' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1084248513 'Planay' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1084248514 'Planay' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1084248515 'Planay' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1084248521 'Pré' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1084248522 'Pré' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1094443088 'Camp Filleuil' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1103904262 'Digues' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1131149808 'Route des Chalets de l'Arc' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1131153875 'Route de Courbaton' (B, Bourg-Saint-Maurice) is not on the official list: kept with OSM colour
  - OSM 1131153876 'Route de Courbaton' (B, Bourg-Saint-Maurice) is not on the official list: kept with OSM colour
  - OSM 1131264165 'Route du Rey' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 1131285530 'Chemin de la Maitaz' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1131285531 'Route du Rey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1131285532 'Route du Rey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1148133463 'Route du Rey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1148133464 'Route du Rey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1148133465 'Route du Rey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1148133466 'Chemin de la Maitaz' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1148317812 'Route des Chalets de l'Arc' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1148319655 'Chemin de Blanche Murée' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1149651052 'Route des Espagnols' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 1150433857 'Boardercross' (R, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 1150437944 'Arc 1950' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1150961556 'Ninja' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1151213289 'Route des Espagnols' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 1151213290 'Route des Espagnols' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 1151213304 'Chemin du Front de Neige' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 1152667582 'Accès Transarc' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 1154342600 'Bec Rouge' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154342605 'Joubarbe' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154364278 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154364280 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843713 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843714 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843715 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843717 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843719 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843720 'Digues' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843724 'Digues' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843725 'Lavachet' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843726 'Digues' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843727 'Centre' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843728 'Crocus' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843730 'Johan Clarey' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843731 'Johan Clarey' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843733 'Crocus' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1154843735 'Henri' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1155416296 'Lys' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1155416298 'Centre' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1155611051 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1155900536 'Perce-Neige' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1155900538 'Perce-Neige' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1155900539 'Perce-Neige' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1158480919 'Bas KL' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1158480920 'Bas KL' (G, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1158609382 'Espace Cross Champagny' (P, Champagny-en-Vanoise) is not on the official list: kept with OSM colour
  - OSM 1158732257 'Ski tranquille' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 1160764232 'La Mio' (U, Plagne Bellecôte) is not on the official list: kept with OSM colour
  - OSM 1231955829 'Creux de Formeïan' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1252364706 'Eldorador' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1303856670 'La Chapelle' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1311601659 'Route du Tommelet' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 1311708245 'Piste à Steph' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1311708253 'Route des Espagnols' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 1311711761 'Route des Espagnols' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1311711765 'Route des Espagnols' (B, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 1313949182 'Route du Rey' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1358091882 'Boardercross' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 1382225842 'Couloir de petite balme' (U, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 1382225843 'couloir de grande balme' (U, Glacier / Live 3000) is not on the official list: kept with OSM colour
  - OSM 1416847932 'Henri' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1416847933 'Henri' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1416956630 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1416956631 'Petit Col' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1417231632 'Mélèzes' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1417231633 'Mélèzes' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1417231634 'Chardons' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1418514379 'Arcosses' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1418514381 'Mélèzes' (R, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1418630143 'Lys' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1421785766 'Vers Arc 1800' (B, Arc 1800) is not on the official list: kept with OSM colour
  - OSM 1424529645 'Accès Transarc' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1424529646 'Accès Transarc' (B, Peisey-Vallandry) is not on the official list: kept with OSM colour
  - OSM 1425289532 'Grand Soliet' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1429956456 'Creux de Formeïan' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1429956458 'L'Aiguille' (R, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1429956459 'Grand Soliet' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1429956460 'La Chapelle' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1429956461 'La Chapelle' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1429956463 'Grand Soliet' (B, Villaroger) is not on the official list: kept with OSM colour
  - OSM 1484821621 'Ninja' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1484821622 'Ninja' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1484821623 'Ninja' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1484821624 'Ninja' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1484821625 'Ninja' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1488184078 'Passage Facile des Blanchets' (B, Plagne Bellecôte) is not on the official list: kept with OSM colour
  - OSM 1488184079 'Passage Facile des Blanchets' (B, Plagne Bellecôte) is not on the official list: kept with OSM colour
  - OSM 1512019698 'Natur'Renard' (B, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1544584162 'KL' (K, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1550317203 'Violettes' (R, Arc 1600) is not on the official list: kept with OSM colour
  - OSM 1557581190 'Dou de l'homme' (U, Arc 2000) is not on the official list: kept with OSM colour
  - OSM 1580218801 'Rhododendron' (B, Arc 2000) is not on the official list: kept with OSM colour
- **run / removed** (249)
  - OSM 23139336 'Chardons' 436 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139341 'Poney' 803 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139342 'Sache' 2812 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139444 'Moutons' 155 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139471 'Borsat' 240 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139637 'Carline' 1602 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139638 '' 33 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139702 'Accès Merles' 337 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139706 'Retour Lavachet' 260 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139770 'Saxifrage' 707 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139771 'Lys' 874 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139772 '' 270 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 23139905 'Génépy' 1219 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 30708757 'Pavot' 1206 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 30721437 'Bruyères' 669 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 30721460 'Perce-Neige' 340 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 30721468 'Les Tines' 219 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 32062371 'Lavachet' 310 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 46658406 'Combe Folle' 666 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 46771222 'Mélézes' 1275 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47374115 'Anemone' 2203 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47374116 'Combe' 738 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47374117 'Edelweiss' 845 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47374118 'Almes' 523 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47377047 'Merles' 1074 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47377057 'Epilobes' 465 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47377206 '' 216 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47377207 'Ancolie' 606 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47377208 'Beau Plan' 403 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47378133 'Double M' 417 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47378415 'Campanules' 884 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47419359 'Golf' 1286 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 47478366 'Airelles' 470 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 52876767 'Envers de Campanules' 1138 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 56681448 'Violettes' 468 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 56681479 'Rocs' 354 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 56681483 'Stade de Slalom' 874 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 56681511 'Joubarbe' 572 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 56681526 'Mur' 415 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 56681531 'Pâquerettes' 351 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 56681536 'Aiguille Percée' 891 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 89475180 'Cyclamen' 1187 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 89475234 'Grattalu' 1056 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 89746230 'Henri' 334 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 89758076 'Chemin vers le Lavachet (piste non répertoriée)' 257 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 90410021 '' 74 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 90410038 '' 680 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 90410040 '' 426 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 90410069 'Lavachet' 30 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 90421613 'Digues' 320 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 90421625 '' 48 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 90427321 'Fresse' 198 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 90440220 'Prémou' 399 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 94376859 'Double M' 1392 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 94388674 '' 156 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 148902804 'Colchique' 508 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 148902805 '' 24 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 149701279 '' 19 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 149701281 '' 167 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 150203852 'Œillet' 732 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 210266228 'Crêtes' 334 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 210266230 'Creux' 77 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 210270363 'Carline' 150 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 210270365 '' 147 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 210270367 '' 153 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 211972399 'Myosotis' 880 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 211984753 'Rosset' 325 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 211984755 'Trolles' 171 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 220115651 'Bollin' 608 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 221981323 'Lac' 145 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 221981324 'Lac' 1542 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 226698296 'Crocus' 519 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 226698299 'Lavachet' 14 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 226698303 'Lavachet' 87 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 226698304 'Petit Col' 417 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 226698306 'Petit Col' 18 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 226698309 'Petit Col' 35 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 236569049 'Liaison Myrtilles Pitots' 125 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 236569509 'Pitots' 333 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 238067705 'Pylônes' 660 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 245614125 'Trolles' 46 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 245614126 'Johan Clarey' 865 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 245657827 'Anémone' 527 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 245658732 'Gentiane' 213 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 245659062 'Stade de Lognan-Compétitions' 1643 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 245659065 'Cafo' 156 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 245660040 'Anciens téléskis de Grande Balme' 779 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 247506390 'Grattalu' 525 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 247506391 'Cirse' 545 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 247653901 'Carline' 151 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 247846542 'Guerlain Chicherit' 784 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 247848809 'Bleuets' 854 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 247848810 'Rhododendron' 766 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 248017546 'Mélèzes' 315 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 248017547 '' 298 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 252917307 'Centre' 270 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 252924292 'Asters' 659 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 256863936 'Vallons de la Sache' 3871 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 257128546 'Marcassin' 480 m: OSM piste in the terrain box but in inside La Rosière / Espace San Bernardo (45.60, 6.83, 45.70, 6.95), not Paradiski
  - OSM 262850178 '' 318 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330283961 '' 98 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330283967 'Fresse' 674 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330481983 'Fresse' 20 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330486920 'Henri' 211 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330486926 'Creux' 1108 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330586538 'Route des Ruines' 2684 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330589168 '' 80 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330663604 'Tracé de l'ancien téléski des Leitchoums' 346 m: old lift line / track of a removed lift, not a run
  - OSM 330663605 'Liaison tracé de l'ancien téléski des Leitchoums' 224 m: old lift line / track of a removed lift, not a run
  - OSM 330765567 'Isolée' 936 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330765569 'Prariond' 1808 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 330765573 'Boïu' 709 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 339795003 'Poney' 391 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 339795006 'Silène' 1204 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 392527956 'Petit Col' 40 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 392527965 'Petit Col' 18 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 450066147 'Petit Col' 65 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 450066148 'Primevères' 290 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 461730312 'Chemin vers le Lavachet (piste non répertoriée)' 86 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 508690356 'Petit Col' 820 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 620140256 '' 130 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 628969887 'Arcosses' 459 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 686242349 'Mélèzes' 97 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 686242350 'Mélèzes' 191 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 686242351 'Mélèzes' 380 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 686242352 'Chardons' 558 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 686242354 'Mélèzes' 443 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 686242357 'Arcosses' 334 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 686244261 'Petit Col' 1130 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 686311055 'Perce-Neige' 137 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 686311056 'Lys' 509 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 751028423 'Henri' 60 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 767659103 '' 148 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 822317309 'Henri' 1776 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 822317310 'Henri' 303 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 894504235 'Joubarbe' 34 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 894504236 'Smoothie' 390 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 906642345 'Centre' 16 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1081391322 'Corniche' 604 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1103904243 '' 143 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1103904262 'Digues' 155 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1103904264 '' 100 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1104054306 '' 62 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154342600 'Bec Rouge' 606 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154342601 'Combe' 35 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154342602 '' 45 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154342605 'Joubarbe' 10 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154342607 '' 46 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154364278 'Petit Col' 133 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154364280 'Petit Col' 125 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843713 'Petit Col' 220 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843714 'Petit Col' 28 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843715 'Petit Col' 180 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843717 'Petit Col' 4 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843719 'Petit Col' 180 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843720 'Digues' 6 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843724 'Digues' 18 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843725 'Lavachet' 54 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843726 'Digues' 60 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843727 'Centre' 79 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843728 'Crocus' 310 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843729 '' 184 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843730 'Johan Clarey' 276 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843731 'Johan Clarey' 417 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843732 '' 56 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843733 'Crocus' 63 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843734 '' 111 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154843735 'Henri' 72 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154851034 '' 19 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1154852961 '' 35 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1155416296 'Lys' 100 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1155416297 '' 17 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1155416298 'Centre' 58 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1155456078 '' 118 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1155456079 '' 9 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1155611051 'Petit Col' 38 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1155900536 'Perce-Neige' 207 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1155900538 'Perce-Neige' 253 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1155900539 'Perce-Neige' 53 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1223734603 'Marmottes' 549 m: OSM piste in the terrain box but in inside La Rosière / Espace San Bernardo (45.60, 6.83, 45.70, 6.95), not Paradiski
  - OSM 1312931128 '' 13 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1312931129 '' 17 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1382225842 'Couloir de petite balme' 189 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1382225843 'couloir de grande balme' 71 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1416847932 'Henri' 30 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1416847933 'Henri' 54 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1416956630 'Petit Col' 65 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1416956631 'Petit Col' 13 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1417231632 'Mélèzes' 31 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1417231633 'Mélèzes' 100 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1417231634 'Chardons' 99 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1418514379 'Arcosses' 120 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1418514381 'Mélèzes' 36 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1418630143 'Lys' 39 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1489984675 'Aigle' 796 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1580218801 'Rhododendron' 260 m: OSM piste in the terrain box but in inside Tignes (45.40, 6.87, 45.51, 6.95), not Paradiski
  - OSM 1148133465 'Route du Rey' 10 m: duplicate of OSM 77821680 'Route du Rey'
  - OSM 1311507264 '' 5 m: duplicate of OSM 1247317977 'Villaroger'
  - OSM 819837101 'Droset' 8 m: duplicate of OSM 1227204202 ''
  - OSM 1247201434 '' 16 m: duplicate of OSM 23950900 'Les Laines'
  - OSM 224256815 '' 37 m: duplicate of OSM 52755190 'Mira'
  - OSM 263344680 'Belle Plagne' 7 m: duplicate of OSM 263344679 'Belle Plagne'
  - OSM 1489192844 '' 20 m: duplicate of OSM 383420440 'Montalbert Bas'
  - OSM 819146858 'Belvédère' 7 m: duplicate of OSM 819148800 'Belvedere 2'
  - OSM 1421785766 'Vers Arc 1800' 12 m: duplicate of OSM 263347883 'Vers Arc 1800'
  - OSM 668766672 'Fun Slope' 13 m: duplicate of OSM 668766671 'Fun Slope'
  - OSM 407568054 '' 20 m: duplicate of OSM 366653099 'Gentil'
  - OSM 972045672 '' 40 m: duplicate of OSM 583583811 'Edelweiss'
  - OSM 625542954 '' 7 m: duplicate of OSM 157010698 'Replat'
  - OSM 1246461324 '' 8 m: duplicate of OSM 367871544 'Snow Park'
  - OSM 1429956463 'Grand Soliet' 16 m: duplicate of OSM 1425289532 'Grand Soliet'
  - OSM 1311711765 'Route des Espagnols' 8 m: duplicate of OSM 77833336 'Route des Espagnols'
  - OSM 1149732617 'Petit Renard' 6 m: duplicate of OSM 227974226 'Petit Renard'
  - OSM 1432306838 'Jean-Marie' 10 m: duplicate of OSM 146183845 'Jean Marie'
  - OSM 668715721 '' 8 m: duplicate of OSM 146225809 'Reservoir'
  - OSM 850577190 'Liaison Verdons' 8 m: duplicate of OSM 644064009 ''
  - OSM 1128274195 'Rossa bas' 65 m: duplicate of OSM 733981342 'Rossa '
  - OSM 1080055987 'Grand Col' 5 m: duplicate of OSM 1080299170 'Grand Col'
  - OSM 1489192843 '' 14 m: duplicate of OSM 1489192839 'Prajourdan'
  - OSM 1489192847 '' 11 m: duplicate of OSM 1487756045 'Ourson'
  - OSM 1130904066 '' 10 m: duplicate of OSM 733981343 'Bouquetins'
  - OSM 1540976576 'Les Halles' 6 m: duplicate of OSM 822323455 'Halles'
  - OSM 644064010 '' 10 m: duplicate of OSM 668114816 ''
  - OSM 805795430 'École Montalbert' 9 m: duplicate of OSM 146188253 'Ecole Montalbert'
  - OSM 819361582 'Gollet' 11 m: duplicate of OSM 819361581 'Gollet'
  - OSM 1544588706 '' 12 m: duplicate of OSM 620138797 ''
  - OSM 1080447632 '' 13 m: duplicate of OSM 1080443416 'Maitaz'
  - OSM 1150711150 '' 25 m: duplicate of OSM 819113268 ''
  - OSM 1549150468 'Dérochoir' 168 m: duplicate of OSM 1549150467 ''
  - OSM 1547517530 'Belvédère' 9 m: duplicate of OSM 970965992 'Belvedere 2'
  - OSM 1227863874 '' 8 m: duplicate of OSM 1227863873 ''
  - OSM 1081064868 '' 11 m: duplicate of OSM 1081064864 ''
  - OSM 438166566 '' 13 m: duplicate of OSM 971777839 ''
  - OSM 1081323847 '' 12 m: duplicate of OSM 126049346 'Route des Chalets de l'Arc'
  - OSM 819146859 'Belvédère' 10 m: duplicate of OSM 819146855 'Belvedere 2'
  - OSM 1252364705 '' 8 m: duplicate of OSM 156076305 ''
  - OSM 1313864619 'Le Gentil' 11 m: duplicate of OSM 1313864618 'Gentil'
  - OSM 1158635342 '' 8 m: duplicate of OSM 334484749 ''
  - OSM 1347377309 '' 6 m: duplicate of OSM 155877929 ''
  - OSM 1347377308 '' 12 m: duplicate of OSM 1347377307 ''
  - OSM 1150437944 'Arc 1950' 8 m: duplicate of OSM 555704362 'Arc 1950'
  - OSM 970432931 'Les Cabanes' 6 m: duplicate of OSM 317821505 'Les Cabanes'
  - OSM 819542777 '' 20 m: duplicate of OSM 819542772 ''
  - OSM 1080732172 'Charmettoger' 10 m: duplicate of OSM 1080732171 'Charmettoger'
  - OSM 1148304584 'Gollet' 8 m: duplicate of OSM 819532442 'Gollet'
  - OSM 156260477 'Accès Transarc' 16 m: duplicate of OSM 1148133457 ''
  - OSM 1084222790 'Ski tranquille' 12 m: duplicate of OSM 1158732257 'Ski tranquille'
  - OSM 1148135787 'Belvédère' 7 m: duplicate of OSM 819146860 'Belvedere 2'
  - OSM 970386253 '' 12 m: duplicate of OSM 970386252 ''
- **spot / not-placed** (19)
  - Igloo Igloo Bar
  - Le Cosy Club
  - Fort Colorado
  - Monica's Pub
  - Bar Le 5 à 7 Siete
  - Vins & Un
  - Le Saloon
  - La Bodega
  - Le Bowling Bar
  - Camp de Base Café
  - Club 1950
  - George Brown's Wine Bar
  - Whistler's Dream
  - The Igloo Village
  - El Latino Loco
  - Apokalypse
  - L'Abreuvoir
  - We Ski Bar
  - The Flying Squirrel
- **town / gap** (1)
  - Aime 2000: only 10 OSM buildings in its box
<!-- build_region:end -->

## Builder notes (card F, rounds 1 and 2, 6 Dec 2026)

Everything below is written by hand; the report above is generated by `build_region.py`. Rebuild: `python3 source/regions/paradiski/prep_research.py` (writes the decisions below into `research/*`), then `python3 source/regions/paradiski/build.py` (area-local wrapper, see Decisions), then `run_facts.py paradiski`, `slope_grid.py paradiski`, `mk_region_r2.py` (region.json: bookingTowns, weather, camera, gpsExclude, live) and `assemble.py`.

### Sources
- La Plagne: en.la-plagne.com (restaurants, lift and run lists, season dates); Lumiplay map feed `e6302a83-ce5b-4717-bab8-4f282b1083d7` (lift and run ids, status). Les Arcs: lesarcs.com live page (sectors, lifts, runs, opening times) and its shop and restaurant pages. Geometry: OpenStreetMap (full-planet Overpass, cached in `source/.cache/osm/`); terrain Copernicus GLO-30 for the map surface, IGN RGE ALTI for run gradients (`BEST['paradiski']`). Details per field are in `research/*.json` (`<field>_research`, `builder_edits`).

### Decisions
- **Area-local `build.py`** (no shared code changed): (1) full-planet Overpass endpoints only (overpass.osm.ch answered 121 elements for this box); (2) the Arc-en-Ciel funicular is `railway=funicular` (way 15220104), fetched with one extra query and tagged `aerialway=funicular`; (3) same-name non-official aerialways are hidden ("name-only" rule), because a Montalbert drag lift had taken the gondola's place.
- **Run matching**: by OSM way id (`osm_ids` written by `prep_research.assign_runs`), then name; 208 of 254 official runs matched (was 173). 199 OSM ways removed through `patches.json removeRuns` (Tignes and La Rosiere pistes inside the terrain box, old lift lines, tracks that are not pistes). Run ids: La Plagne runs carry the Lumiplay id (`lumiplan_id`); Les Arcs runs have none (the page has no ids).
- **Lifts**: 116 of 128 official lifts drawn; 17 OSM ids chosen by hand (the two "Arpette" lifts differ: Plagne Bellecote way 818116187, Arc 1600 way 48229729). 12 official lifts have no OSM line (carpets and the like).
- **Routing**: `lift_access` groups (Cachette, Villards, Funiplagne Grande Rochette, Plagne 1800, Roche de Mio 1, Telemetro) give the bus and walk links (4 links). `rideDown` on the Vanoise Express and the funicular so a skier can come back.
- **Live status policy (owner Q1 not answered, so the cautious option)**: read once a day, after 09:45 Paris time, by the trip API only (`LIVE_SOURCES.paradiski`, `every: daily`), never from the phone. Reason: both tourist offices' terms restrict reuse (plan section 7), as for Les 3 Vallees. If the owner gets permission, only `every`/`after` in region.json and the API entry change.
- GPS: `gpsExclude` boxes for Tignes (SE corner) and the foot of La Rosiere (NE), which lie inside the terrain box but are not drawn.

### Validation
- **Run lengths vs the operator's lengths (Lumiplay staticPoiData, `research/lumiplay_static.json`; VERIFY.md D7)**: of 114 official runs with a length and drawn pieces, **21 are within 5%** (plan length of the drawn pieces summed by name and sub-area), 43 are more than 5% short and 50 more than 5% long (the long ones mostly carry extra same-name pieces; the operator's length is probably along the slope, a few % more than plan length). The earlier claim 'most within 5%' rested on the 4 validation runs only and was wrong. Cause of the short ones: OSM draws only part of the run under its name (e.g. Laines 25 m of 3270, Leitchoums 781 of 2017, Geisha 2248 of 3015; Combe's line stops about 60 m below the official top) and the rest is unnamed, differently named or not mapped. `prep_research.py` now adds, from the OSM reply, a way of the same name in a neighbouring area or the only unnamed downhill way that joins the run's end, when the total stays within +5% of the operator's length: 8 ways added to 7 runs (Les Bois, Coches, Montchavin, Crozats, Pavane, Capella, Fornelet; listed as `osm_ids_added` in `research/runs_official.json`). Nothing else was added: closing the rest would mean guessing which branch the official run takes. Still outside 5%: Mont de la Guerre, Combe, Bozelet, Geisha, Les Bois, Hara-kiri (see STATUS.md); "Aiguille Rouge (summit to Villaroger)" is not on the map. Runs whose drawn direction is uphill: 9 pieces (Pelees, Pravendue, Route des Lys, Verdons, Plan Bois, Lac and 3 unnamed); `run_facts.py` reads them downhill so the cards are right; the drawn direction arrows on those pieces were not checked or flipped.
- Routing (checks/islands.py, `checks/islands.txt`, run 7 Dec 2026 after the D8 fixes): **115 of 116 lifts reachable from the hub (Bottom of Funiplagne Grande Rochette) and back** (was 112). The glacier trio is fixed: OSM way 1187199368 (Roche de Mio station to the glacier plateau, 1026 m) is the operator's 'Glaciers 1 - retour Roche de Mio' leg, not the 'vers Live 3000' row (2734 to 3080 m, same altitudes as Glaciers 2), which has no OSM line of its own and is not drawn; the operator lists the gondola as two rows, so it is ridden both ways (`rideDown`, marked confirm). **Millerette (Arc 1600) stays a dead end and that is the real OSM situation**: its way 220758954 ends touch only 'Jardin Millerette' (a green loop back to the same base) and 'Bois de Saule' (ends at the base); the nearest other pistes are Violettes 76 m and Les Granges 63 m away, and OSM has no path or road link there. No link was invented. All 9 town endpoints checked reach both ways. **Les Arcs <-> La Plagne over the Vanoise Express: proven both ways.**
- Live (D1): the Lumiplay `dynamicPoiData` was served in two shapes on 6 Dec 2026 (`{poi:[...]}` at 17:11 UTC, `{items:[{id,openingStatus,operating}],totals}` from the evening, 556 pois including the 52 Les Arcs lifts). `paradiskiLumi` reads both; Les Arcs lifts now carry the operator's Lumiplay id (`lumiplan_id`, joined by name from `research/lumiplay_static.json`: 51 of 52) and are matched by id, the lesarcs.com page fills what has no id and gives the Les Arcs runs; the API's guard is 250 Lumiplay rows and 40 Les Arcs lifts. Tests use real samples of both shapes. `tests/live/paradiski.test.mjs` (9 tests, pass): parsers on real samples (Lumiplay 297 rows, 77 lifts; lesarcs.com 167 rows, 52 lifts and 115 runs in 5 sectors), 69 of 69 lift ids and 238 of 238 run ids are on the feed, 47 of 47 Les Arcs/Peisey/Villaroger lifts and about 350 runs match by sector and name, once-a-day rule holds (no request to either source when the database is out of reach or before 09:45). The Les Arcs page's value for an open item is NOT verified (6 Dec is before the season: all "closed"); "open" is read as open and anything else as no information. Lumiplay shows 7 lifts and 21 runs OPEN already (Glacier side). The Vanoise Express has no live source.
- Ski day lap (`checks/skiday_lap.mjs`): PASS (2 lifts, 2 runs, 39 min hut stop).
- Seed SQL `db/seed_paradiski.sql`: 119 places (42 huts, 60 spots with a position, 17 towns), 14 areas, re-runnable, not applied.
- Screenshots (iPhone 390 x 844, clock faked to Fri 15 Jan 2027 11:30 Paris, seeded) in `source/shots/paradiski/` (git-ignored); three kept in `docs/five-more-areas/screens/paradiski/` (overview, run card Geisha, hut card Le Chalet des Verdons Sud). Overview camera is centred on the area. The weather chip says "unavailable" (the harness blocks outside requests).

### Section 2 checklist
- [x] Build, hm/forest/roads/buildings (4214 buildings), 3D terrain overview (screenshot).
- [x] Runs from OSM against the official list: 208 of 254 matched. [ ] 46 official runs not matched (the list is in the build report above; the causes were not analysed one by one).
- [x] Lifts: type, direction checked (1 reversed and fixed), 116 of 128. Altitudes: La Plagne from the operator's own data; the 51 Les Arcs / Peisey / Villaroger lifts now use the operator's Lumiplay figures too (they were terrain estimates; VERIFY.md D3), except the funicular (station altitudes as researched). The Arc 1600 Arpette (2030 to 2415 m, 09:10 to 16:20) is fixed (D2). [ ] 12 official lifts missing from OSM.
- [x] Run cards: colour, length, drop, gradient, sun window (Geisha viewed). Gradients from IGN RGE ALTI (`ign-rgealti`).
- [ ] Direction arrows on the 9 uphill-drawn pieces not checked.
- [x] Huts (42) and spots (60 with a position); hut card viewed. Phones/hours of 7 huts checked by the verifier; Plan Bois phone corrected (D4). The 18 Les Arcs huts carry no phone (hidden on the pages). [ ] 19 research spots without a position (no exact-name OSM match; L'Abreuvoir is ambiguous).
- [x] Routing graph: islands test (115 of 116), both ways Les Arcs <-> La Plagne, glacier trio joined. [ ] Millerette is a dead end in OSM (documented, not linked). "No blacks" and "Easiest" modes not run.
- [x] Live status: adapter, parsers (both Lumiplay shapes), API source, fixtures of the real shapes, tests (tests with real-shape fixtures: shape A, shape B, the lesarcs.com page). [ ] Not run against the live sites from the page; Les Arcs "open" value unverified; the shape of the feed changed within hours on 6 Dec, so it may change again.
- [x] Weather points (10, on lift stations, `confirm: true`) and camera. [ ] Weather chip with data not seen (offline harness).
- [ ] Advanced Plus brief and Day Planner screenshots: not taken (budget). 
- [x] Ski day check PASS. GPS `gpsExclude` set.
- [ ] My places / apres check / route home, Plans and pins in the trip DB, offline (`sw.js`), iOS bundle, `perf_bench.mjs`: not exercised.
- [ ] Catalogue entry: `source/app/index.html` is NOT committed with the area; the entry comes from `publish.py` / `assemble.py` at the end (by design; running `assemble.py` lists it as hidden). [x] Seed SQL (not applied).
