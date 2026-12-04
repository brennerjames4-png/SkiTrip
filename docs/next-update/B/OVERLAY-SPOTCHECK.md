# Slope overlay: spot-check against run facts (all five areas)

Made by `python source/pipeline/slope_check.py <slug>` (2 Dec 2026). Method in that script's header and in OVERLAY.md.

### Campiglio Dolomiti (Skirama) (pat-lidar2009)

29 named runs over 300 m follow the fall line (within 30° for 70% of their length); the 10 steepest and gentlest:

| Run | Colour | Run facts avg % (angle) | Grid mean slope along it | Diff | Run facts aspect | Grid aspect | Diff | Cells by band (<30/30-35/35-40/>40) | Agree |
|---|---|---|---|---|---|---|---|---|---|
| Pancugolo (5 Laghi) | K | 47% (25.4°) | 27.7° | +2.3° | E 105° | E 104° | -1° | 30/4/5/0 | yes |
| Plaza (Pinzolo) | B | 44% (24.0°) | 28.9° | +4.9° | NE 23° | NE 27° | +4° | 60/42/9/0 | no |
| Provetti (Folgarida) | K | 37% (20.5°) | 21.2° | +0.8° | E 81° | E 78° | -3° | 34/4/0/0 | yes |
| Tulot (Pinzolo) | K | 36% (20.1°) | 22.5° | +2.4° | W 289° | W 290° | +1° | 159/26/0/0 | yes |
| Miramonti (5 Laghi) | K | 36% (19.6°) | 20.6° | +1.0° | E 84° | E 83° | -1° | 43/0/0/0 | yes |
| Corna Rossa (Grostè) | R | 19% (10.9°) | 11.5° | +0.6° | NW 313° | NW 311° | -2° | 98/0/0/0 | yes |
| Cima Grostè (Grostè) | R | 19% (10.8°) | 11.6° | +0.8° | NW 296° | NW 297° | +1° | 105/0/0/0 | yes |
| Mastellina (Folgarida) | B | 18% (10.1°) | 11.6° | +1.5° | N 6° | N 359° | -7° | 86/0/0/0 | yes |
| Biancaneve (Marilleva) | B | 17% (9.8°) | 11.3° | +1.4° | NW 328° | NW 326° | -2° | 25/0/0/0 | yes |
| Larici (Pradalago) | B | 14% (8.0°) | 10.4° | +2.4° | E 98° | E 95° | -3° | 40/0/0/0 | yes |

Agree: **9 of 10** shown; all 29 fall-line runs: 28 (97%); angle difference median +1.1°, 90% within ±2.3°.

Flat places (the biggest OSM car parks, squares and lakes in the village boxes, at their centre): water 5.8 ha at (-4640, 6526): 7.9°; water 1.2 ha at (103, 288): 0.4°; car park 0.9 ha at (783, -866): 4.4°; car park 0.6 ha at (-4724, 7339): 2.4°; car park 0.5 ha at (10, 286): 6.0°; car park 0.4 ha at (-4676, 7242): 2.2°.

### Livigno (lombardia-dtm5)

33 named runs over 300 m follow the fall line (within 30° for 70% of their length); the 10 steepest and gentlest:

| Run | Colour | Run facts avg % (angle) | Grid mean slope along it | Diff | Run facts aspect | Grid aspect | Diff | Cells by band (<30/30-35/35-40/>40) | Agree |
|---|---|---|---|---|---|---|---|---|---|
| Larice - FIS (Sitas–Tagliede) | K | 36% (20.0°) | 22.2° | +2.3° | E 73° | E 72° | -1° | 41/3/0/0 | yes |
| Scoiattolo (Mottolino) | K | 36% (19.8°) | 20.3° | +0.5° | NW 299° | NW 299° | +0° | 28/0/0/0 | yes |
| Mottolino Snowpark (Flow Park, Natural Pipe) (Mottolino) | P | 36% (19.7°) | 20.8° | +1.1° | NW 322° | NW 322° | +0° | 37/0/0/0 | yes |
| Canalino (Carosello 3000) | K | 36% (19.6°) | 20.6° | +0.9° | E 94° | E 94° | -0° | 35/0/0/0 | yes |
| Zuelli (Carosello 3000) | K | 36% (19.5°) | 20.1° | +0.6° | E 102° | E 102° | -0° | 199/7/0/0 | yes |
| Rondinella (Mottolino) | R | 16% (8.9°) | 8.9° | +0.0° | N 13° | N 9° | -4° | 34/0/0/0 | yes |
| Delle Cime (Mottolino) | B | 15% (8.8°) | 10.0° | +1.3° | NE 49° | NE 50° | +1° | 76/0/0/0 | yes |
| Baby (Carosello 3000) | B | 15% (8.7°) | 9.8° | +1.1° | S 187° | S 186° | -1° | 27/0/0/0 | yes |
| San Rocco Nord (Village nursery) | B | 11% (6.5°) | 7.6° | +1.1° | E 94° | E 95° | +1° | 36/0/0/0 | yes |
| San Rocco (Village nursery) | B | 11% (6.4°) | 7.4° | +1.0° | E 108° | E 109° | +1° | 33/0/0/0 | yes |

Agree: **10 of 10** shown; all 33 fall-line runs: 31 (94%); angle difference median +1.1°, 90% within ±2.5°.

Flat places (the biggest OSM car parks, squares and lakes in the village boxes, at their centre): car park 0.6 ha at (407, -70): 0.2°; car park 0.6 ha at (2206, -46): 2.9°; car park 0.5 ha at (107, -101): 0.5°; car park 0.5 ha at (-959, 1862): 6.5°; car park 0.4 ha at (100, 1283): 4.8°; car park 0.4 ha at (2753, 835): 13.3°.

### Ski Arlberg (glo30, approximate)

69 named runs over 300 m follow the fall line (within 30° for 70% of their length); the 10 steepest and gentlest:

| Run | Colour | Run facts avg % (angle) | Grid mean slope along it | Diff | Run facts aspect | Grid aspect | Diff | Cells by band (<30/30-35/35-40/>40) | Agree |
|---|---|---|---|---|---|---|---|---|---|
| Untere Schweinströge (St. Anton – St. Christoph – Stuben) | U | 52% (27.6°) | 28.2° | +0.6° | SE 155° | SE 155° | -0° | 20/11/2/0 | yes |
| Schindlerkar Steilhang (St. Anton – St. Christoph – Stuben) | U | 48% (25.7°) | 27.4° | +1.6° | S 172° | S 173° | +1° | 29/15/0/0 | yes |
| Seekopf Run (Lech – Oberlech – Zürs) | U | 47% (25.3°) | 24.7° | -0.6° | E 92° | E 89° | -3° | 15/6/0/0 | yes |
| Bachseite (St. Anton – St. Christoph – Stuben) | U | 44% (23.9°) | 25.4° | +1.4° | NE 29° | NE 30° | +1° | 31/6/7/0 | yes |
| Tobelroute (St. Anton – St. Christoph – Stuben) | U | 43% (23.4°) | 24.2° | +0.8° | W 279° | W 281° | +2° | 32/0/0/0 | yes |
| Flühen (Lech – Oberlech – Zürs) | B | 19% (10.7°) | 11.8° | +1.1° | NW 331° | NW 330° | -1° | 24/0/0/0 | yes |
| Rauztobel (St. Anton – St. Christoph – Stuben) | B | 19% (10.5°) | 10.9° | +0.3° | SW 236° | SW 235° | -1° | 23/0/0/0 | yes |
| Valfagehr (St. Anton – St. Christoph – Stuben) | B | 18% (10.5°) | 11.1° | +0.6° | SW 228° | SW 234° | +6° | 30/0/0/0 | yes |
| Übungswiese (St. Anton – St. Christoph – Stuben) | B | 18% (10.4°) | 11.9° | +1.5° | W 257° | W 260° | +3° | 25/0/0/0 | yes |
| Piste Nassereinlift (St. Anton – St. Christoph – Stuben) | B | 14% (8.2°) | 9.3° | +1.1° | E 93° | E 98° | +5° | 34/0/0/0 | yes |

Agree: **10 of 10** shown; all 69 fall-line runs: 69 (100%); angle difference median +1.1°, 90% within ±2.0°.

Flat places (the biggest OSM car parks, squares and lakes in the village boxes, at their centre): water 3.2 ha at (-5907, -7304): 0.5°; water 2.4 ha at (-4832, -8723): 1.6°; water 1.8 ha at (5333, 7100): 26.0°; car park 1.1 ha at (-4438, -9030): 3.7°; car park 1.0 ha at (-2995, -9021): 6.3°.

### Les 3 Vallées (ign-rgealti)

123 named runs over 300 m follow the fall line (within 30° for 70% of their length); the 10 steepest and gentlest:

| Run | Colour | Run facts avg % (angle) | Grid mean slope along it | Diff | Run facts aspect | Grid aspect | Diff | Cells by band (<30/30-35/35-40/>40) | Agree |
|---|---|---|---|---|---|---|---|---|---|
| Couloir Tournier Vertical Xperience (Méribel) | K | 51% (26.9°) | 27.4° | +0.5° | W 282° | W 285° | +3° | 26/10/13/2 | yes |
| Combe des Pylônes (Courchevel) | K | 48% (25.7°) | 26.4° | +0.6° | N 338° | NW 337° | -1° | 39/9/0/0 | yes |
| M (Courchevel) | K | 44% (23.5°) | 25.5° | +2.0° | N 19° | N 22° | +3° | 69/3/0/0 | yes |
| Grande Rosière (Méribel) | K | 39% (21.5°) | 23.0° | +1.5° | W 261° | W 261° | +0° | 94/0/0/0 | yes |
| Mur Rouge (Les Menuires) | R | 39% (21.4°) | 22.7° | +1.4° | E 94° | E 88° | -6° | 25/0/0/0 | yes |
| Pâturages Haut (Les Menuires) | B | 15% (8.8°) | 9.2° | +0.4° | S 194° | S 193° | -1° | 26/0/0/0 | yes |
| Gentiane (Val Thorens) | B | 14% (8.0°) | 8.7° | +0.6° | N 5° | N 11° | +6° | 137/0/0/0 | yes |
| Lac Ariondaz (Courchevel) | B | 13% (7.3°) | 8.3° | +1.0° | N 20° | N 18° | -2° | 48/0/0/0 | yes |
| Blanchot (Méribel) | G | 12% (7.1°) | 7.9° | +0.8° | NW 325° | NW 328° | +3° | 123/0/0/0 | yes |
| Courchevel Aventure (Courchevel) | P | 10% (5.9°) | 7.1° | +1.3° | NE 47° | NE 25° | -22° | 25/0/0/0 | yes |

Agree: **10 of 10** shown; all 123 fall-line runs: 123 (100%); angle difference median +1.1°, 90% within ±1.9°.

Flat places (the biggest OSM car parks, squares and lakes in the village boxes, at their centre): water 2.0 ha at (-1030, -13675): 10.2°; water 1.4 ha at (3568, -8770): 0.1°; car park 1.2 ha at (-1635, 3596): 3.9°; water 1.1 ha at (-3571, 1928): 0.1°.

### Tignes–Val d'Isère (ign-rgealti)

53 named runs over 300 m follow the fall line (within 30° for 70% of their length); the 9 steepest and gentlest:

| Run | Colour | Run facts avg % (angle) | Grid mean slope along it | Diff | Run facts aspect | Grid aspect | Diff | Cells by band (<30/30-35/35-40/>40) | Agree |
|---|---|---|---|---|---|---|---|---|---|
| Œillet (Aiguille Percée) | K | 42% (22.6°) | 24.9° | +2.3° | SE 144° | SE 145° | +1° | 47/10/2/0 | yes |
| Marmottons (Solaise) | K | 40% (21.7°) | 23.1° | +1.4° | W 274° | W 277° | +3° | 80/9/0/0 | yes |
| Campanules (Tovière) | K | 39% (21.2°) | 22.2° | +1.0° | SW 229° | SW 227° | -2° | 63/8/0/0 | yes |
| Rocs (Tovière) | R | 38% (20.9°) | 22.5° | +1.5° | E 76° | E 74° | -2° | 29/0/0/0 | yes |
| Forêt (Le Fornet) | K | 37% (20.1°) | 21.9° | +1.8° | NW 326° | NW 327° | +1° | 73/6/0/0 | yes |
| Pays Désert (Pissaillas) | B | 16% (9.2°) | 10.8° | +1.5° | S 200° | SW 217° | +17° | 48/0/0/0 | yes |
| Génépy (Bellevarde) | G | 16% (9.0°) | 9.6° | +0.6° | NE 59° | NE 56° | -3° | 44/0/0/0 | yes |
| Lavachet (Tovière) | G | 15% (8.3°) | 8.5° | +0.2° | N 338° | N 348° | +10° | 25/0/0/0 | yes |
| Village (Solaise) | G | 13% (7.2°) | 8.0° | +0.8° | NW 316° | NW 321° | +5° | 32/0/0/0 | yes |

Agree: **9 of 9** shown; all 53 fall-line runs: 53 (100%); angle difference median +1.3°, 90% within ±2.4°.

Flat places (the biggest OSM car parks, squares and lakes in the village boxes, at their centre): water 24.2 ha at (-4642, -678): 0.0°; water 3.1 ha at (-2853, -4475): 17.5°; water 1.1 ha at (-3246, -5118): 6.9°; car park 0.8 ha at (-5091, 209): 1.0°; car park 0.6 ha at (222, 59): 7.4°.

