# Snow rules for `snowrules.js` (W3 research)

Worker W3, 2 Dec 2026. Research only. This is the rule table for the pure function in PLAN §5.4, used by B (the snow-quality-by-aspect-and-time table in the Advanced Plus brief) and C (the Day Planner's snow label per loop).

Everything below is paraphrased from the sources listed in §1. No text is copied. Where a number is a published figure, the source is given. Where it is my judgement (most timing and threshold numbers), the rule says `tunable: true`, and the constants table in §4 says why that value was chosen. Rules marked `confirm: true` rest on reasoning rather than a published statement and should be checked against real days in the backtest.

**What this is not.** These labels describe how the snow is likely to *feel to ski*. They are not an avalanche assessment and never imply that a slope is safe. Section 7 of the plan still governs: the bulletin is the only source of danger information. Some rules set a descriptive `flag` (`wet-snow`, `drift-deposits`) so B can point at the bulletin's matching avalanche problem *if the bulletin lists it*. The flag never says anything about danger on its own.

---

## 1. Sources

| Key | What | Link |
|---|---|---|
| EAWS-P | EAWS standard: the five typical avalanche problems (new snow, wind slab, persistent weak layers, wet snow, gliding snow) | https://www.avalanches.org/standards/avalanche-problems/ |
| EAWS-G | EAWS glossary. Entries used, by anchor: `#transported-snow`, `#wind-speed`, `#critical-depth-of-new-fallen-snow`, `#sastrugi`, `#wind-crust`, `#crust`, `#breakable-crust`, `#melt-freeze-crust`, `#melt-freeze-metamorphism`, `#corn-snow`, `#settlement`, `#sintering`, `#incoming-radiation`, `#outgoing-longwave-radiation`, `#snowfall-level`, `#zero-degree-level`, `#shady-slope`, `#sunny-slope`, `#lee-slope`, `#windward-slope`, `#altitudes`, `#isothermal-snow-cover`, `#thoroughly-wet-snow`, `#daytime-changes-during-the-course-of-the-day`, `#new-fallen-snow`, `#very-light-new-snow`, `#blowing-snow`, `#snowdrift-accumulations-snowdrift-deposit`. Most entries are credited to the Avalanche Warning Service Tyrol; `#sastrugi` is credited to AINEVA. | https://www.avalanches.org/glossary/ |
| SLF-IG | SLF *Avalanche Bulletin Interpretation Guide* (EN, PDF). Sections used: "Double map" (aspect timing of wet snow in spring), "Shady and sunny slopes", "Wind-loaded slopes", "Definitions of altitudes" (incl. tree line and the ±200 m marginal band), decision notes on wind slab (gale > 100 km/h) | https://www.slf.ch/files/user_upload/SLF/Lawinenbulletin_Schneesituation/Wissen_zum_Lawinenbulletin/Interpretationshilfe/Interpretationshilfe_EN.pdf |
| SLF-WET | SLF, typical avalanche problems: wet snow | https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/about-the-avalanche-bulletin/typical-avalanche-problems/wet-snow-avalanches/ |
| SLF-WIND | SLF, typical avalanche problems: wind slabs | https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/about-the-avalanche-bulletin/typical-avalanche-problems/wind-slabs/ |
| SLF-NEW | SLF, typical avalanche problems: new snow | https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/about-the-avalanche-bulletin/typical-avalanche-problems/new-snow/ |
| SLF-TR | SLF, snow transport (light powder moves in light winds; a wind crust resists erosion; hard wind crusts are only a few cm thick) | https://www.slf.ch/en/snow/snowpack/snow-transport/ |
| AR-DP | Euregio / Lawinenwarndienst Tirol, avalanche.report: the 10 danger patterns. Used: dp.3 rain on snow, dp.5 snowfall after a long cold period, dp.6 loose snow and wind, dp.10 springtime situation | https://avalanche.report/education/danger-patterns (static copy: https://avalanche.report/content/education/danger-patterns/en.html) |
| AR-AP | avalanche.report: avalanche problems (wet snow: clear cold nights vs warm overcast nights) | https://avalanche.report/education/avalanche-problems |
| MF | Météo-France, *Guide avalanche 2025* (PDF): density of recent dry snow (mostly < 200 kg/m³) vs wet snow (350–500 kg/m³); wind slabs form during or after snowfall from wind-broken crystals; "is the refreeze good?" field check; be back early in warm spells | https://meteofrance.fr/sites/default/files/files/editorial/guide-avalanche-2025-meteo-france.pdf |
| AIN | AINEVA, *Neve e Valanghe* no. 94, article on the five typical avalanche problems (wet snow weakens during the day; the night frost forms refreeze crusts) | https://aineva.it/wp-content/uploads/Pubblicazioni/Rivista94/NV94_01.pdf |
| AVC-S | Avalanche Canada, spring conditions, scenario 2 (daily melt-freeze cycles: order in which aspects soften, a supportive crust is usually 10 cm or more, residual heat keeps the snow weak for several hours after the sun goes). Not an Alpine service, so used only as support for timing. | https://avalanche.ca/spring-conditions/scenarios/2 |
| AVC-F | Avalanche Canada blog, "Freeze… what is it good for?" (cloud cover and high freezing levels stop the refreeze; thin breakable crust means a weak refreeze) | https://avalanche.ca/blogs/freeze-what-is-it-good-for |

### Published numbers this table relies on

| Fact (paraphrased) | Number | Source |
|---|---|---|
| Loose snow starts to be moved by wind | above about 4 m/s (≈ 15 km/h) | EAWS-G `#transported-snow` |
| Denser (older, bonded) snow starts to be moved | above about 10 m/s (≈ 36 km/h) | EAWS-G `#transported-snow` |
| Drift amount grows roughly with the cube of wind speed; peak drift | 50–80 km/h; less drift above that | EAWS-G `#transported-snow` |
| Wind speed classes | low 0–20, moderate 20–40, strong 40–60, very strong 60–100, gale > 100 km/h | EAWS-G `#wind-speed` |
| Lee slopes can hold several times the average snow depth | (qualitative) | EAWS-G `#lee-slope`; SLF-IG "Wind-loaded slopes" |
| Wind can be turned by terrain, far from the main ridge, away from the prevailing direction | (qualitative) | SLF-IG "Wind-loaded slopes" |
| Critical new snow depth | 10–20 cm in unfavourable conditions (cold, strong wind, poor layering); 20–30 cm in favourable ones | EAWS-G `#critical-depth-of-new-fallen-snow` |
| Snowfall level vs zero-degree level | snowfall level usually about 300 m below the 0 °C level; up to 600 m below in heavy precipitation or closed valleys | EAWS-G `#snowfall-level` |
| Clear-sky night cooling of the snow surface | surface can be up to 20 °C colder than the air | EAWS-G `#outgoing-longwave-radiation` |
| Share of sunlight reflected by snow | up to about 90 %, depending on the snow; the rest warms and can moisten the top layers | EAWS-G `#incoming-radiation` |
| Melt-freeze snow is weak when wet and forms strong crusts when refrozen | 0 °C | EAWS-G `#melt-freeze-metamorphism` |
| Bonding (sintering) is faster at higher snow temperatures; settlement increases firmness | (qualitative) | EAWS-G `#sintering`, `#settlement` |
| Shady slopes are more common in Dec–Jan; settling and bonding take longer there; sunny slopes settle and bond faster | (qualitative) | SLF-IG "Shady and sunny slopes"; EAWS-G `#shady-slope` |
| In spring, wet snow danger rises during the morning on E slopes and later on W slopes | (qualitative order) | SLF-IG "Double map" |
| Clear, cold night → strong supporting crust, good in the morning; warm, overcast night → wet problem already there in the morning; rain on new snow → wet almost at once | (qualitative) | SLF-WET; AR-AP; EAWS-P |
| Altitude bands | low < 1000 m, intermediate 1000–2000, high 2000–3000, high alpine > 3000 m | EAWS-G `#altitudes`; SLF-IG |
| Tree line | about 2200 m in Central Valais and Engadine, about 2000 m in most other regions, about 1800 m in the Prealps | SLF-IG "Definitions of altitudes" |
| An altitude limit is a band of about ±200 m, not a line | ±200 m | SLF-IG "Marginal areas" |
| Wet snow density | 350–500 kg/m³; recent dry snow mostly < 200 kg/m³ | MF |
| Very light new snow | about 30 kg/m³ | EAWS-G `#very-light-new-snow` |
| Supportive melt-freeze crust | usually ≥ 10 cm thick | AVC-S |

---

## 2. Inputs

### 2.1 Direct inputs (listed in the W3 brief)

| Name | Meaning | Unit |
|---|---|---|
| `aspect` | direction the slope faces, downhill (0 = N, 90 = E, 180 = S, 270 = W) | degrees |
| `z` | altitude of the slope point being labelled (use the run's mid-height or each band) | m |
| `hour` | local time, decimal (10.5 = 10:30) | h |
| `T` | air temperature at `z` and `hour` (from E's profile) | °C |
| `FL` | freezing level (0 °C level) at `hour` | m |
| `hs24`, `hs48`, `hs72` | new snow, cumulative totals over the last 24 / 48 / 72 h (so `hs72 ≥ hs48 ≥ hs24`) | cm |
| `W`, `G`, `Wdir` | wind speed and gusts at `z` (model 10 m wind), and the direction the wind comes **from** (meteorological convention, as Open-Meteo gives it) | km/h, km/h, degrees |
| `C` | total cloud cover at `hour` | % |
| `sunH` | hours of direct sun this slope has had today up to `hour`, from our per-slope sun/shade geometry | h |
| `date` | the day | date |

### 2.2 Derived inputs the rules also need (all from E's 48 h hourly profile at `z`)

The brief's list is enough for "now" but the refreeze and wind-history rules need a little history. Every value below can be computed from the hourly profile E already keeps (PLAN §2E: 48 h of hourly data). If one is missing, the rules that use it run with confidence lowered one step (§5).

| Name | How to compute | Used by |
|---|---|---|
| `effSunH` | sum over today's hours up to `hour` of `inSunGeom × (1 − C/100)`. Plain `sunH` ignores cloud; this one doesn't. **Use `effSunH` wherever a rule says "sun hours".** Weighting is `tunable`. | R08, R16–R22, R24 |
| `inSun` | slope is in geometric sun now and `C < 60` | R08, R22 |
| `hShade` | hours since the slope was last in effective sun today (0 if in sun now) | R22 |
| `Tmin_n` | minimum `T` at `z` from 18:00 yesterday to 08:00 today | R14–R18, R21, R26 |
| `Cn` | mean cloud cover 22:00–06:00 | R14–R18, R26 |
| `FLmin_n` | lowest freezing level 22:00–06:00 | R15, R26 |
| `Tmax_y` | maximum `T` at `z` yesterday | R09, melt test |
| `meltY` | "yesterday's snow on this slope got wet": `Tmax_y ≥ +3`, or `Tmax_y ≥ −2` with yesterday's `effSunH ≥ SOFT_H(season)` on this aspect | R09, R14–R19, R21 |
| `Tmax48` | maximum `T` at `z` in the last 48 h (a proxy for "has the new snow been warmed since it fell") | R10, R11, R28 |
| `Wmax24`, `Wmax72` | maximum `W` at `z` in the last 24 / 72 h | R05, R06, R10–R12 |
| `rain3h`, `rain72` | liquid precipitation at `z`: precipitation in hours where `z < FL − 300` or `T ≥ +1` | R01, R02 |
| `invNight` | the profile showed an inversion overnight (warmer at `z` than at the area's base for ≥ 3 night hours). E already detects this (PLAN §2E). | R26 |

### 2.3 Helpers

- `angDiff(a, b)`: smallest angle between two bearings, 0–180.
- Aspect sectors: **shaded** = NW–N–NE (`aspect` 292.5–67.5); **E** = 45–135; **sunny** = SE–S–SW (112.5–247.5); **W** = 225–315. They overlap on purpose. A NE slope is both shaded and E-ish; rules say which they use.
- **Lee** slope: `angDiff(aspect, (Wdir + 180) % 360) ≤ LEE_DEG`. The slope faces where the wind is going.
- **Windward** slope: `angDiff(aspect, Wdir) ≤ LEE_DEG`. The slope faces into the wind.
- **Cross**: neither.
- `aboveTL`: `z ≥ TREELINE[area]`. Below the tree line, wind rules are skipped or weakened (SLF-IG: forest shelters from wind; SLF-WIND: wind slabs mostly above the tree line).
- **Season** (by date; `tunable`): `EARLY` 1 Nov–30 Nov, `MID` 1 Dec–10 Feb, `LATE` 11 Feb–10 Mar, `SPRING` 11 Mar–31 May.
- **Refreeze quality** (`tunable`, built on SLF-WET / AR-AP for the direction and on EAWS-G `#outgoing-longwave-radiation` for why a clear night can freeze the surface even when the air is a little above 0 °C):
  - `strong`: `Tmin_n ≤ −3` and `Cn ≤ 50`; or `Tmin_n ≤ −1` and `Cn ≤ 20`.
  - `weak`: not strong, and (`Tmin_n ≤ 0`, or `Tmin_n ≤ +2` with `Cn ≤ 30`).
  - `failed`: anything else (for example `Tmin_n > 0` with cloud, or `Tmin_n > +2`).

---

## 3. Labels

| Label | Meaning for the skier | Closest EAWS terms |
|---|---|---|
| `powder` | loose, dry, unbonded new or preserved cold snow | new fallen snow, very light new snow |
| `packed` | dry, settled, firm but edgeable snow; the usual on-piste and old-snow state | settlement, sintering |
| `soft` | top few cm thawed over a frozen base (corn) or lightly softened | corn snow (softened melt-freeze crust) |
| `heavy` | moist or wet, dense, sticky snow, or warm, dense new snow | thoroughly moist / thoroughly wet snow, wet snow problem |
| `crust` | a surface crust that may break under a skier (sun, melt-freeze, rain or a thin wind crust) | breakable crust, surface crust, melt-freeze crust |
| `icy` | hard refrozen or glazed surface that edges grip poorly | melt-freeze crust (thick, refrozen), crust after rain |
| `wind-affected` | snow moved by wind: scoured and hard on windward slopes, dense drifts on lee slopes, sastrugi | transported snow, wind crust, sastrugi, snowdrift accumulations |

**Piste vs off-piste.** I suggest one optional argument, `context: 'piste' | 'offpiste'` (C passes `piste`, B passes `offpiste`). On piste, a refrozen surface is `icy`, not `crust`, because grooming and traffic break and flatten crusts. Rules below give the off-piste label and say where piste differs.

---

## 4. Tunable constants

Every value is a judgement unless a source is given. Start with these and tune against the E backtest days and the owner's reports.

| Constant | Default | Why this value |
|---|---|---|
| `TREELINE` | Campiglio 2000, Arlberg 2000, Livigno 2200, French areas 2000 (m) | SLF-IG gives ≈2200 m for inner-alpine areas (Engadine borders Livigno), ≈2000 m elsewhere. Per area; confirm on the map. |
| `LEE_DEG` | 60° | Half of a 120° sector around downwind. Terrain turns the wind (SLF-IG), so wider than 45°. |
| `POWDER_24` | 10 cm | Below this, skis touch the old surface. It also sits at the low end of the EAWS "critical new snow" band (10–20 cm), which means the snow is a real layer. |
| `POWDER_KEEP_72` | 15 cm | Enough 3-day snow to stay a skiable powder layer on shaded slopes. |
| `T_POWDER` | −3 °C | New snow near 0 °C is dense. MF: dry new snow is mostly under 200 kg/m³ and wet snow is 350–500. |
| `T_KEEP` | −4 °C | Cold enough that slow settling on shaded slopes keeps the snow loose (SLF-IG, EAWS sintering). |
| `W_LOOSE` | 15 km/h | EAWS-G: loose snow moves above about 4 m/s. Published figure. |
| `W_DENSE` | 36 km/h | EAWS-G: denser snow moves above about 10 m/s. Published figure. |
| `W_MOD` / `W_STRONG` / `W_VSTRONG` | 20 / 40 / 60 km/h | EAWS-G wind-speed classes. Published figures. |
| `G_VSTRONG` | 80 km/h gusts | Judgement: gusts this strong usually go with blowing snow at ridge height. |
| `RAIN_MM` | 0.5 mm in 3 h (rain now); 2 mm in 72 h (rain crust) | Judgement: the smallest amount that wets the whole surface. |
| `SNOWLINE_OFFSET` | 300 m (600 m when precipitation ≥ 3 mm/h) | EAWS-G `#snowfall-level`. Published figure. |
| `SOFT_H(season)` | MID 2.5 h, LATE 1.5 h, SPRING 1.0 h of `effSunH` | Judgement. The sun is stronger and the snow warmer as spring comes. It matches the order "E softens in the morning, W later" (SLF-IG) and the published examples of spring corn timing (AVC-S). |
| `T_SOFT(season)` | MID ≥ 0 °C, LATE ≥ −2 °C, SPRING ≥ −4 °C | Judgement. In spring, strong sun can melt the surface while the air is still below 0 °C; in midwinter most sunlight is reflected (EAWS-G `#incoming-radiation`), so the air needs to be mild. |
| `CORN_H` | 2.0 h (SPRING), 1.5 h (LATE) | Judgement. Length of the corn window after softening starts. AVC-S describes the window as short and closing as the crust breaks down. |
| `STRONG_FREEZE_DELAY` | +0.5 h to `SOFT_H` when `Tmin_n ≤ −6` | Judgement. A thicker crust takes longer to thaw. |
| `T_WARM` / `T_HOT` | +3 / +6 °C | Judgement. Air warm enough to soften (+3) or soak (+6) the snow without sun. |
| `REFREEZE_LAG_H` | 1.0 h in shade with `T ≤ −1` | Judgement. AVC-S says the snow can stay weak for several hours after cooling; one hour is the earliest a skier feels a crust. |
| `HIGH_DRY_Z` | 2800 m | Judgement, inside the EAWS "high" band. Above this, shaded spring snow often stays dry. Tune per area. |
| Refreeze thresholds | see §2.3 | Judgement, built on SLF-WET, AR-AP and EAWS-G `#outgoing-longwave-radiation`. |
| Season dates | see §2.3 | Judgement. Could later depend on sun elevation instead of date. |
| `effSunH` cloud weighting | `1 − C/100`; `inSun` needs `C < 60` | Judgement. |

---

## 5. Evaluation order and confidence

1. Rules run **in id order; the first match wins**. The order is the priority: active rain, then new snow and wind, then the melt-freeze cycle, then dry old snow, then the fallback.
2. Confidence starts at the rule's value and drops one step (high → med → low, never below low) for each of these:
   - a derived history input the rule needs is missing;
   - `z` is within ±200 m of `FL` (or of `FL − SNOWLINE_OFFSET` for rain/snow rules). Altitude limits are bands, not lines (SLF-IG "Marginal areas");
   - the forecast hour is more than 24 h ahead.
3. Output: `{ label, confidence, reason, ruleId, flags? }`. `reason` is one plain line for the UI. Fill in numbers (`{hs24}`, `{effSunH}`). Never say "safe".
4. **Building B's table.** For each aspect sector (8) × altitude band (the area's bands, e.g. below/above the tree line, or 300 m steps), run the function for 08:00–17:00 every 30 min. Collapse runs of the same label into phrases: the first `soft` hour gives "softens 10:30"; the last `soft` hour before `heavy` gives "best before 12:00"; a label that never changes gives "all day". This produces lines like PLAN §2B's example.

---

## 6. Rules

Notation: thresholds name the constants in §4. "Sun hours" always means `effSunH`.

### A. Rain

**R01 `rain-on-snow`**
- When: `rain3h ≥ RAIN_MM` (it is raining at this altitude: precipitation with `z < FL − SNOWLINE_OFFSET` or `T ≥ +1`).
- Label: `heavy` · Confidence: high · Flag: `wet-snow`
- Reason: "Raining at this height: wet, heavy snow."
- Source: AR-DP dp.3 (rain loads the snowpack and it loses strength at once); EAWS-P / SLF-WET (rain wets every aspect below the rain line); EAWS-G `#snowfall-level`.
- Tunable: `RAIN_MM`, `SNOWLINE_OFFSET` (published) · confirm: no

**R02 `rain-crust`**
- When: `rain72 ≥ 2 mm` and `T ≤ −1` now and `hs24 < POWDER_24` (not buried yet).
- Label: `icy` if `Tmin_n ≤ −3`, else `crust` · Confidence: high (icy) / med (crust)
- Reason: "Rain then frost: hard, glazed crust." / "Rain-wetted snow has frozen into a crust."
- Source: EAWS-G `#melt-freeze-metamorphism` (wet snow forms strong crusts when refrozen), `#crust`; AR-DP dp.3.
- Tunable: true (the 2 mm and −3 °C split) · confirm: no
- Note: if 2–10 cm of new snow later covers it, R07 adds "over a hard crust" to its reason.

### B. New snow and wind during or just after snowfall

**R03 `storm-wind`**
- When: (`hs24 ≥ 5`, or it is snowing now) and `W ≥ W_STRONG` and `aboveTL`.
- Label: `wind-affected` · Confidence: high · Flag on lee slopes: `drift-deposits`
- Reason (windward or cross): "Strong wind is stripping the new snow: scoured and uneven." Reason (lee): "Strong wind is piling new snow here: deep, dense drifts."
- Source: EAWS-G `#transported-snow` (drift peaks at 50–80 km/h), `#wind-speed`, `#lee-slope`; SLF-WIND; AR-DP dp.6 (colder transported snow forms more brittle slabs); MF (wind breaks the crystals, which pack into cohesive slabs).
- Tunable: false (W_STRONG is published); `LEE_DEG` is tunable · confirm: no

**R04 `warm-new-snow`**
- When: `hs24 ≥ POWDER_24` and (`T ≥ −1` or `z < FL + 300`).
- Label: `heavy` · Confidence: med
- Reason: "{hs24} cm fell near the snow line: dense, heavy new snow."
- Source: EAWS-G `#snowfall-level` (snow falls down to about 300 m below the 0 °C level, so snow near that height is wet); MF (densities of dry vs wet snow).
- Tunable: true (`−1 °C`, `+300 m`) · confirm: no

**R05 `fresh-cold-powder`**
- When: `hs24 ≥ POWDER_24` and `T ≤ T_POWDER` and `Wmax24 < W_MOD`.
- Label: `powder` · Confidence: high (med if `hs24 < 20`)
- Reason: "{hs24} cm of cold new snow, little wind: powder."
- Source: EAWS-G `#new-fallen-snow`, `#very-light-new-snow`; SLF-TR (light powder is moved even by light winds, hence the low wind limit).
- Tunable: true (`POWDER_24`, `T_POWDER`) · confirm: no

**R06 `fresh-snow-moderate-wind`**
- When: `hs24 ≥ POWDER_24` and `T ≤ −1` and `W_MOD ≤ Wmax24 < W_STRONG`.
- Label: lee + `aboveTL` → `wind-affected` (flag `drift-deposits`), med. Windward + `aboveTL` → `wind-affected`, med. Cross slope, or below the tree line → `powder`, med.
- Reason (lee): "New snow drifted in by wind: deeper but dense and slabby." (windward): "Wind has thinned and packed the new snow." (other): "{hs24} cm new; sheltered from the wind: powder."
- Source: EAWS-G `#transported-snow` (loose snow moves above ≈15 km/h); EAWS-G `#wind-speed`; SLF-WIND (lee slopes, gullies, bowls, behind ridges, mostly above the tree line); SLF-IG (forest shelters from wind).
- Tunable: true (sector width, tree-line use) · confirm: no

**R07 `thin-new-snow`**
- When: `5 ≤ hs24 < POWDER_24` and `T ≤ T_POWDER` and `Wmax24 < W_MOD`.
- Label: `powder` · Confidence: low
- Reason: "Only {hs24} cm new: light powder over a firmer base." If R02's condition held before the snow fell: "...over a hard crust."
- Source: EAWS-G `#new-fallen-snow`. The 5–10 cm band is judgement.
- Tunable: true · confirm: no
- Note: with `hs24 < 5`, treat the snow as old snow (go on to later rules) and add "a dusting of new snow" to the reason.

**R08 `sun-on-new-snow`**
- When: `hs48 ≥ 5` and `inSun` and `effSunH ≥ 1` and (`T ≥ −3`, or season is `LATE`/`SPRING`), on sunny sector slopes, or on E/W slopes in `SPRING`.
- Label: `heavy` · Confidence: med
- Reason: "Sun on recent snow: turning moist and sticky."
- Source: EAWS-G `#incoming-radiation` (the sunlight snow absorbs warms and can moisten the top layer); MF (avoid steep sunny slopes at the start of a warm spell after snowfall); SLF-IG (sunny slopes settle faster).
- Tunable: true (`−3 °C`, 1 h) · confirm: no

**R09 `sun-crust`**
- When: `hs72 ≥ 5` and `meltY` (yesterday's sun or warmth wetted this aspect) and `Tmin_n ≤ −1` and today `effSunH < SOFT_H(season)`.
- Label: `crust` (piste: `icy`) · Confidence: med
- Reason: "Yesterday's sun wetted the new snow; it froze overnight into a crust."
- Source: EAWS-G `#breakable-crust` (surface crust from wind, sun or air temperature that breaks underfoot), `#melt-freeze-crust`; AIN (night frost forms refreeze crusts).
- Tunable: true · confirm: no

**R10 `cold-powder-kept`**
- When: `hs72 ≥ POWDER_KEEP_72` and `hs24 < POWDER_24` and `T ≤ T_KEEP` and `Tmax48 ≤ −2` and `Wmax72 < W_DENSE` and (shaded sector, or `effSunH ≤ 0.5` with season `MID`).
- Label: `powder` · Confidence: med (high if `hs72 ≥ 30` and `T ≤ −8`)
- Reason: "Shaded and cold since it snowed: powder kept."
- Source: SLF-IG "Shady and sunny slopes" (settling and bonding take a long time on shady slopes; there are more of them in midwinter); EAWS-G `#shady-slope`, `#sintering` (bonding is slower when cold).
- Tunable: true · confirm: no

**R11 `post-storm-wind`**
- When: `hs72 ≥ 5` and `hs24 < 5` and `Wmax24 ≥ W_LOOSE` and `Tmax48 ≤ 0` (still loose) and `aboveTL`; or the same with `Wmax24 ≥ W_DENSE` if `Tmax48 > 0`.
- Label: `wind-affected` · Confidence: med · Flag on lee slopes: `drift-deposits`
- Reason (lee): "Wind after the snowfall has drifted snow onto this slope." (windward): "Wind after the snowfall has scoured this slope."
- Source: EAWS-G `#transported-snow` (4 m/s for loose snow, 10 m/s for denser snow); SLF-WIND (forms during the drift, settles within a few days); AR-DP dp.5 (wind alone after a cold spell can build drifts without snowfall).
- Tunable: false for the wind numbers (published); `Tmax48` test is tunable · confirm: no

### C. Wind on old snow

**R12 `sastrugi-wind-crust`**
- When: `hs72 < 5` and `Wmax72 ≥ W_DENSE` and `aboveTL` and (windward or cross).
- Label: `wind-affected` · Confidence: med (low on lee slopes, where the label becomes "old drifts, firm and uneven")
- Reason: "Wind-hardened surface with ridges (sastrugi, wind crust)."
- Source: EAWS-G `#sastrugi` (erosion ridges along the wind), `#wind-crust`, `#transported-snow` (10 m/s for denser snow); SLF-TR (hard wind crusts are only a few cm thick; a wind crust resists further erosion).
- Tunable: true (72 h look-back) · confirm: no

**R13 `very-strong-wind-now`**
- When: (`W ≥ W_VSTRONG` or `G ≥ G_VSTRONG`) and `aboveTL`.
- Label: `wind-affected` · Confidence: med
- Reason: "Very strong wind now: blowing snow, wind-packed and scoured surfaces."
- Source: EAWS-G `#wind-speed` (very strong 60–100 km/h), `#blowing-snow`.
- Tunable: `G_VSTRONG` true · confirm: no
- Note: this rule sits after R03 so that a storm with new snow keeps R03's lee/windward reason.

### D. The melt-freeze (spring corn) cycle

These rules apply when there is no deciding new snow (`hs72 < 5`, or the new snow was already wetted, i.e. `meltY`).

**R14 `failed-refreeze`**
- When: `meltY` and refreeze is `failed` (§2.3).
- Label: `heavy` · Confidence: high · Flag: `wet-snow`
- Reason: "No overnight freeze (mild, cloudy night): wet and heavy from the start."
- Source: SLF-WET and AR-AP (after warm, overcast nights the wet snow problem is often there already in the morning); AVC-F (cloud traps heat and a high freezing level stops the refreeze).
- Tunable: true (refreeze thresholds) · confirm: no

**R15 `above-freezing-all-night`**
- When: `meltY` and `z < FLmin_n − 200` (the freezing level stayed above this slope all night, with a margin) and `Cn > 30`.
- Label: `heavy` · Confidence: high · Flag: `wet-snow`
- Reason: "The freezing level stayed above this height all night: no refreeze, slushy."
- Source: EAWS-G `#zero-degree-level`; AVC-F (high freezing levels prevent the refreeze); SLF-IG "Marginal areas" (±200 m band).
- Tunable: true · confirm: no
- Note: this is R14's outcome worked out from the freezing level instead of the night temperature. Use it when the night temperature series at `z` is missing, or as the stated reason when the freezing level is the clearer signal. It doesn't fire on clear nights (`Cn ≤ 30`), because the snow surface can still freeze by radiation (EAWS-G `#outgoing-longwave-radiation`).

**R16 `weak-refreeze`**
- When: `meltY` and refreeze is `weak` and `effSunH < SOFT_H(season)`.
- Label: `crust` (piste: `icy`, low) · Confidence: med
- Reason: "Only a light overnight freeze: thin crust that will soften early."
- Source: AVC-F (a thin, breakable crust means a weak refreeze); SLF-WET.
- Tunable: true · confirm: no
- Note: with a weak refreeze, use `0.5 × SOFT_H` as the start of R18 and `CORN_H − 0.5` as its length.

**R17 `refrozen-hard`**
- When: `meltY` and refreeze is `strong` and `effSunH < SOFT_H(season)` (+ `STRONG_FREEZE_DELAY` if `Tmin_n ≤ −6`).
- Label: `icy` (off-piste supportive crust: `crust`) · Confidence: high
- Reason: "Frozen hard overnight and not softened yet."
- Source: SLF-WET / AR-AP (a clear, cold night builds a strong supporting crust); EAWS-G `#melt-freeze-crust`; MF ("is the refreeze good?" as a field check); AVC-S (a supportive crust is usually ≥ 10 cm).
- Tunable: true · confirm: no

**R18 `corn-window`**
- When: `meltY` and refreeze is `strong` or `weak` and `SOFT_H ≤ effSunH < SOFT_H + CORN_H` and `T ≥ T_SOFT(season)`.
- Label: `soft` · Confidence: high (strong refreeze) / med (weak refreeze)
- Reason: "Frozen overnight, now softened on top: corn snow. Best now."
- Source: EAWS-G `#corn-snow` (corn is a melt-freeze crust softened on the surface), `#daytime-changes-during-the-course-of-the-day` (in spring, after a clear night conditions are best early and get worse with warming and sun); AR-DP dp.10 (springtime situation: good and bad conditions are close together in time); AVC-S.
- Tunable: true (`SOFT_H`, `CORN_H`, `T_SOFT`) · confirm: no
- What makes the window (for the UI's "why"): a melt day before (`meltY`), a clear or cold night (strong/weak refreeze), then direct sun on the slope. E slopes get sun first, then S, then W (SLF-IG "Double map"; AVC-S order). The window is shorter on a weak refreeze and later after a very hard freeze.

**R19 `past-corn`**
- When: `meltY`-type day (refreeze not `failed`) and `effSunH ≥ SOFT_H + CORN_H` and `T ≥ 0`.
- Label: `heavy` · Confidence: high · Flag: `wet-snow`
- Reason: "{effSunH} h of sun: crust has broken down, wet and heavy."
- Source: SLF-IG "Double map" (the wet-snow danger in spring rises through the day, earlier on E than on W); SLF-WET; MF (be back early during warm spells); AIN (wet snow weakens during the day).
- Tunable: true · confirm: no

**R20 `warm-air-melt`**
- When: `T ≥ T_WARM` for ≥ 2 of the last 3 h (sun or not).
- Label: `heavy` if `T ≥ T_HOT`, or if `C ≥ 80` and `T ≥ T_WARM` for ≥ 4 h; otherwise `soft` · Confidence: med · Flag (heavy): `wet-snow`
- Reason: "Air well above freezing at this height: snow softening even without sun." / "...: snow soaked and heavy."
- Source: SLF-WET / EAWS-P (melt depends on air temperature by elevation as well as on sun); EAWS-G `#isothermal-snow-cover` (once the whole snowpack is at 0 °C it loses firmness); MF (wet snow avalanches come with sun **or** strong warming).
- Tunable: true (`T_WARM`, `T_HOT`) · confirm: no
- Note: this catches shaded slopes and overcast days. It also catches north slopes, which never reach R18's sun test.

**R21 `overcast-stays-firm`**
- When: refreeze is `strong` or `weak` and `effSunH < 0.5` because of cloud (geometric `sunH ≥ SOFT_H` but `C ≥ 80` most of the day) and `T < +2`.
- Label: `icy` if refreeze `strong`, else `crust` · Confidence: med
- Reason: "Cloud has kept the sun off: still firm from the night."
- Source: EAWS-G `#incoming-radiation` (softening needs absorbed sunlight); SLF-WET (morning firmness after a cold night).
- Tunable: true · confirm: true (thick cloud also sends back heat; check on real overcast spring days)

**R22 `evening-refreeze`**
- When: season `LATE` or `SPRING`, and the slope was `soft` or `heavy` earlier today, and `hShade ≥ REFREEZE_LAG_H` and `T ≤ −1`.
- Label: `crust` (`icy` if `T ≤ −4` or on piste) · Confidence: med
- Reason: "Sun has left the slope and it's freezing: re-hardening."
- Source: EAWS-G `#melt-freeze-crust`; AVC-S (the snow stays weak for several hours after the sun goes, and only firms up as it starts to freeze).
- Tunable: true · confirm: no

### E. Dry and winter snow by aspect and altitude

**R23 `midwinter-sun-too-cold`**
- When: season `EARLY` or `MID`, sunny sector, `hs72 < 5`, `T ≤ −5`.
- Label: `packed` · Confidence: med
- Reason: "In the sun but too cold to soften: firm packed snow."
- Source: EAWS-G `#incoming-radiation` (most sunlight is reflected); SLF-IG (south slopes do get sun in midwinter, but it is low).
- Tunable: true · confirm: no

**R24 `midwinter-sun-mild`**
- When: season `EARLY` or `MID`, sunny sector, `z < 2000`, `T ≥ T_SOFT(MID)`, `effSunH ≥ SOFT_H(MID)`.
- Label: `soft` · Confidence: low
- Reason: "Low winter sun but mild: south slopes soften a little after midday."
- Source: SLF-IG (sunny slopes get regular sun even in midwinter); EAWS-G `#sunny-slope`. Numbers are judgement.
- Tunable: true · confirm: true
- Note: the next morning this slope is handled by R09/R17 (a crust).

**R25 `high-shaded-dry`**
- When: season `LATE` or `SPRING`, shaded sector, (`z ≥ HIGH_DRY_Z` or `z ≥ FL + 800` all day), and today's `T` at `z` stays `≤ −3`.
- Label: `powder` if `hs72 ≥ POWDER_24`, else `packed` · Confidence: med
- Reason: "High and north-facing: snow stays dry and wintry."
- Source: SLF-WET / EAWS-P (melt is limited to certain aspects and elevations); EAWS-G `#altitudes`, `#shady-slope`.
- Tunable: true (`HIGH_DRY_Z`, `+800 m`) · confirm: no

**R26 `inversion-night`**
- When: `invNight` and refreeze at `z` is `failed` (air at `z` stayed above 0 °C) while the area's base froze.
- Label: `heavy` (upper and middle slopes, from the morning), with `icy` kept on lower slopes through R17 · Confidence: med
- Reason: "Inversion: warmer up high overnight, so these slopes didn't freeze."
- Source: EAWS-G `#outgoing-longwave-radiation` (on clear nights the snow surface can cool far below the air, so check cloud before calling it failed: a clear inversion night can still freeze the surface); E's profile flags the inversion (PLAN §2E).
- Tunable: true · confirm: **true** (no published rule found for inversion nights and the corn cycle; this is physics reasoning, so test it in the backtest)
- Note: because of the clear-sky radiation effect, this rule only fires when `Cn > 30` or `Tmin_n > +2`. Otherwise the refreeze test in §2.3 already allows a surface freeze.
- **Order exception:** check R26 just before R14 when `invNight` is set. The outcome is the same as R14's, but R26 gives the more specific reason, and if it came after R14 it would never fire.

**R27 `new-snow-settled-mild`**
- When: `hs72 ≥ POWDER_KEEP_72` and `hs24 < 2` and `Tmax48 > −2` and not shaded sector.
- Label: `packed` · Confidence: med
- Reason: "Recent snow has settled fast in mild weather: firm, packed."
- Source: EAWS-G `#sintering` (bonding is faster when snow is warmer), `#settlement`; SLF-IG (sunny slopes settle faster); SLF-NEW (the new snow problem lasts during snowfall and for a few days after).
- Tunable: true · confirm: no

**R28 `old-settled-snow`**
- When: `hs72 < 5`, no wind rule matched, no melt-freeze signal (`meltY` false, `T < 0`).
- Label: `packed` · Confidence: med
- Reason: "No new snow for 3 days: settled, firm snow."
- Source: EAWS-G `#settlement`, `#sintering`.
- Tunable: false · confirm: no

**R29 `fallback`**
- When: nothing above matched.
- Label: `packed` · Confidence: low
- Reason: "No clear signal from the weather: probably firm, packed snow."
- Source: (default)
- Tunable: n/a

**Rule count: 29** (R01–R29).

---

## 7. Coverage against the brief

| Brief topic | Rules |
|---|---|
| Cold powder kept on shaded aspects | R05, R10, R25 |
| Sun softening by aspect and season (E mornings, S midday, W afternoon) | R08, R17–R19, R23, R24, with `SOFT_H(season)`; the order comes from the sun geometry (`effSunH`) per slope, as SLF-IG describes |
| Spring corn cycle: refreeze → corn window → heavy, and what makes the window | R16, R17, R18, R19, R22 (+ refreeze test §2.3) |
| Failed refreeze (cloudy or warm night) | R14, R15, R26 |
| Rain and melt crust | R01, R02, R09 |
| Wind loading and wind-affected snow (lee vs windward, speed limits) | R03, R06, R11, R13 |
| Sastrugi and wind crust | R12 |
| New snow settling over days | R10, R11, R27, R28 |
| High vs low altitude | R04, R15, R24, R25, tree-line gating in all wind rules |
| Temperature limits near 0 °C | R04 (−1 °C), R14–R16 (refreeze), R18 (`T_SOFT`), R19 (0 °C), R20 (+3/+6 °C) |
| Inversion nights | R26 (+ clear-sky surface cooling in §2.3) |

---

## 8. Worked examples (for the builder's tests)

All examples are on Campiglio-like terrain with a tree line at 2000 m.

| # | Situation | Expected |
|---|---|---|
| 1 | 15 Jan, N slope, 2300 m, 10:00; `hs24 = 25`, `T = −9`, `Wmax24 = 10` | R05 `powder`, high |
| 2 | Same day, S slope, 2300 m, `Wdir = 0` (N wind), `Wmax24 = 30` | R06, lee slope → `wind-affected`, med, flag `drift-deposits` |
| 3 | 20 Jan, NE slope, 2400 m, 14:00; `hs72 = 30`, `hs24 = 0`, `T = −8`, `Tmax48 = −6`, `Wmax72 = 15` | R10 `powder`, high |
| 4 | 25 Mar, E slope, 2200 m. Yesterday sunny, `Tmax_y = +5`; `Tmin_n = −5`, `Cn = 10` → strong refreeze. At 08:30 (`effSunH = 0.5`) | R17 `icy` (piste) / `crust`, high |
| 5 | Same E slope at 10:00 (`effSunH = 2.0`, `T = +1`) | R18 `soft`, high, "corn" |
| 6 | Same E slope at 12:30 (`effSunH = 4.5`, `T = +4`) | R19 `heavy`, high, flag `wet-snow` |
| 7 | 25 Mar, S slope, 1800 m. Night `Tmin_n = +3`, `Cn = 90`; 09:00 | R14 `heavy`, high, flag `wet-snow` |
| 8 | 25 Mar, N slope, 2900 m, `T` all day ≤ −4, `hs72 = 0` | R25 `packed`, med |
| 9 | 10 Feb, any slope, 1600 m, raining (`rain3h = 3 mm`, `FL = 2200`) | R01 `heavy`, high |
| 10 | Next morning, same slope, `T = −5`, `rain72 = 12 mm`, `hs24 = 0` | R02 `icy`, high |
| 11 | 5 Feb, W ridge slope, 2500 m, `hs72 = 0`, `Wmax72 = 55`, `Wdir = 270` (W wind, windward) | R12 `wind-affected`, med |
| 12 | 25 Mar, E slope as in #4, but 2400 m with `invNight`, `Tmin_n = +2` at `z`, `Cn = 60` | R14 (or R26) `heavy`, med (R26 is `confirm: true`) |

For B's table, run example days 4–8 across all eight sectors to check the result reads like PLAN §2B's example.

---

## 9. What the rules can't know (for the UI)

Suggested UI line: **"Snow feel is estimated from the weather forecast, not observed. It doesn't know about grooming, snowmaking, skier traffic or local wind, and it is not an avalanche assessment."**

The full list, so B and C can show the relevant ones:

1. **Grooming.** Pistes groomed overnight are smooth and packed (or hard) in the morning, whatever the rules say about crust. A groomed spring piste softens more evenly than natural snow.
2. **Snowmaking.** Machine snow is denser and turns icy more easily; the rules assume natural snow.
3. **Skier traffic.** Busy pistes get scraped to ice or pushed into moguls by afternoon. Off-piste powder gets tracked out within hours on popular slopes. The rules can't see this.
4. **Local wind.** Terrain turns and channels the wind (SLF-IG). The model's 10 m wind at a point can be far from what a gully or ridge gets. Lee/windward is a guess from one wind direction.
5. **Small-scale shade and steepness.** Trees, rocks and gullies smaller than our terrain grid change sun and shade. Sun intensity also depends on how steep the slope is relative to the sun, which `effSunH` only roughly covers.
6. **Forecast error.** Temperature, cloud, freezing level, precipitation type and new snow amounts are forecasts. The rain/snow line has a spread of 300–600 m (EAWS-G `#snowfall-level`). Night cloud is often the least certain input, and it drives the refreeze rules.
7. **History beyond 72 h.** Older crusts, buried layers, earlier rain crusts or long dry spells aren't in the inputs.
8. **Snow depth and cover.** Thin cover, rocks, early-season bare patches and glacier surfaces aren't known.
9. **Other surface effects.** Saharan dust (faster melt), surface hoar, graupel, fog and rime aren't modelled.
10. **Avalanche danger.** None of these labels says anything about stability. Wet or drifted snow can come with avalanche danger, but only the bulletin says so (PLAN §7). The `wet-snow` / `drift-deposits` flags only let B show the bulletin's own matching problem when there is one.
11. **Season dates.** Season is taken from the calendar. A cold late March or a warm January breaks that; the temperature tests catch part of it.

---

## 10. Gaps and notes for HB / BB

- **Extra inputs.** Rules R02, R09, R14–R19, R22 and R26 need the derived history values in §2.2 (night minimum, night cloud, yesterday's maximum, wind maximum, rain). E's 48 h hourly profile has them; BB needs to compute them once per area per day. Without them those rules fall back with confidence lowered.
- **`effSunH` vs `sunH`.** The brief's `sunH` comes from geometry only. Weight it by cloud (§2.2), or overcast spring days will be labelled corn.
- **Piste context.** Add the optional `context` argument (§3) so C gets `icy` where B gets `crust`.
- **Not found.** I found no Alpine service page that publishes clock times or sun-hour counts for when each aspect softens, or numbers for how thick a refreeze is after a given night. The Alpine services give the order (E before W) and the direction of the effects only. All timing constants are therefore `tunable` and should be calibrated: the owner's own days in Campiglio, plus the E backtest's station data (snow surface temperature, where stations have it), are the best checks.
- **Météo-France and AINEVA** don't have English public education pages at the depth of SLF and Tyrol. Their facts here come from the Météo-France 2025 avalanche guide (PDF) and AINEVA's *Neve e Valanghe* no. 94. Both agree with SLF and EAWS; neither adds new numbers.
- **Avalanche Canada** (AVC-S, AVC-F) is outside the brief's list of services. It is used only to support timing, and no rule depends on it alone.
