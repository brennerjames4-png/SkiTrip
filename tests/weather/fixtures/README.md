# Weather fixtures (Open-Meteo multi-point responses)

Saved by W4 on 2 Dec 2026 for workstream E (see `docs/next-update/E/sources.md`).

- **Format:** each file is the raw JSON body of one Open-Meteo historical-forecast request: a JSON **array**, one object per sample point, in the same order as the points in `sources.md` (and the `latitude`/`elevation` lists in the URL).
- Each object holds `latitude`/`longitude` (the grid cell Open-Meteo picked, not the requested point), `elevation` (echoes the requested elevation), `location_id` (missing on the first object, 1…9 on the rest), `hourly` (24 values, local time) and `minutely_15` (96 values, temperature only).
- **Model:** default (`best_match`); no `models=` parameter. Endpoint: `https://historical-forecast-api.open-meteo.com/v1/forecast` (archived past forecasts, same parameters as the live forecast API).
- **Times:** local time of the area (`timezone=` in each URL).
- **Licence:** Open-Meteo data, CC BY 4.0, free tier is non-commercial only (https://open-meteo.com/en/terms).
- **How the days were picked:** one request per area for 1 Dec 2025 to 15 Mar 2026 (temperature, snowfall, cloud cover at the same points); *inversion* = a day where, at 08:00, a lower point was clearly colder than a higher one; *normal* = dry day whose 08:00 and 14:00 fit is closest to 6.5 °C per km cooling with height and no inversion. Campiglio days were moved into 1 Feb–16 Mar 2026, the only window with free station data there.

| File | Date | What 08:00 shows (model) | Station check, same morning |
|---|---|---|---|
| `campiglio-dolomiti-normal.json` | 2026-02-20 | No inversion; best-fit cooling with height 5.0 °C/km at 08:00, 6.7 °C/km at 14:00; no snowfall | — |
| `campiglio-dolomiti-inversion.json` | 2026-02-24 | Madonna di Campiglio (1510 m) 1.6 °C vs Spinale top (2098 m) 2.8 °C and Doss del Sabion (2100 m) 2.7 °C; Daolasa (814 m) 3.4 °C vs Folgarida (1302 m) 7.0 °C. | Meteotrentino stations (via ARPA Lombardia Olympic dataset) at 08:00: Mezzana 905 m 1.3 °C, Folgarida Alta 1368 m 2.0 °C, Pradalago 2084 m 3.5 °C, Grostè 2258 m 3.3 °C. |
| `livigno-normal.json` | 2026-01-18 | No inversion; best-fit cooling with height 5.5 °C/km at 08:00, 7.4 °C/km at 14:00; no snowfall | — |
| `livigno-inversion.json` | 2026-02-28 | Livigno centre (1817 m) −6.5 °C vs Tagliede–Costaccia top (2358 m) −1.4 °C, Mottolino top (2402 m) −2.5 °C. | ARPA Lombardia at 08:00 (UTC+1): Livigno Mottolino 1869 m −4.7 °C, Passo Foscagno 2320 m −0.1 °C, La Vallaccia 2660 m −1.6 °C. |
| `ski-arlberg-normal.json` | 2025-12-19 | No inversion; best-fit cooling with height 4.7 °C/km at 08:00, 6.5 °C/km at 14:00; no snowfall | — |
| `ski-arlberg-inversion.json` | 2026-01-20 | St. Anton (1320 m) −6.4 °C vs Galzig (2086 m) −5.3 °C; Warth (1518 m) −7.2 °C vs Rüfikopf (2350 m) −5.5 °C. | GeoSphere at 07:00 UTC (08:00 local): St. Anton 1304 m −8.5 °C, Galzig 2079 m −6.5 °C, Valluga 2805 m −5.9 °C. |
| `les-3-vallees-normal.json` | 2026-01-18 | No inversion; best-fit cooling with height 6.6 °C/km at 08:00, 7.1 °C/km at 14:00; no snowfall | — |
| `les-3-vallees-inversion.json` | 2025-12-27 | Les Menuires (1710 m) −5.6 °C vs Val Thorens (2241 m) −1.5 °C; Méribel centre (1445 m) −0.6 °C vs Mottaret (1689 m) 0.5 °C. Note Orelle (890 m, Maurienne side) stays warmest. | Not checked against stations (Météo-France file is 20 MB; left for the backtest). |
| `tignes-val-disere-normal.json` | 2026-01-03 | No inversion; best-fit cooling with height 6.2 °C/km at 08:00, 7.4 °C/km at 14:00; no snowfall | — |
| `tignes-val-disere-inversion.json` | 2025-12-31 | Les Brévières (1560 m) −12.1 °C, Val d'Isère (1835 m) −11.4 °C, Le Fornet (1944 m) −12.2 °C vs Tignes Le Lac (2088 m) −6.9 °C and Solaise (2551 m) −9.7 °C. | Not checked against stations (Météo-France file is 20 MB; left for the backtest). |

## Exact request URLs

**campiglio-dolomiti-normal.json** (2026-02-20)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=46.16352,46.16736,46.22841,46.22324,46.21511,46.24724,46.27554,46.30331,46.30195,46.31918&longitude=10.7657,10.8063,10.82942,10.84778,10.90089,10.81298,10.82774,10.8589,10.8121,10.8362&elevation=787,2100,1510,2098,2444,2110,2167,1302,1445,814&start_date=2026-02-20&end_date=2026-02-20&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Rome
```

**campiglio-dolomiti-inversion.json** (2026-02-24)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=46.16352,46.16736,46.22841,46.22324,46.21511,46.24724,46.27554,46.30331,46.30195,46.31918&longitude=10.7657,10.8063,10.82942,10.84778,10.90089,10.81298,10.82774,10.8589,10.8121,10.8362&elevation=787,2100,1510,2098,2444,2110,2167,1302,1445,814&start_date=2026-02-24&end_date=2026-02-24&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Rome
```

**livigno-normal.json** (2026-01-18)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=46.54343,46.5207,46.51946,46.51691,46.51203,46.54305,46.52985,46.52807,46.51035,46.52883&longitude=10.1366,10.12246,10.11009,10.08796,10.07281,10.11756,10.09398,10.16272,10.15182,10.17316&elevation=1817,1880,2234,2750,2461,2358,2699,2402,2708,2123&start_date=2026-01-18&end_date=2026-01-18&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Rome
```

**livigno-inversion.json** (2026-02-28)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=46.54343,46.5207,46.51946,46.51691,46.51203,46.54305,46.52985,46.52807,46.51035,46.52883&longitude=10.1366,10.12246,10.11009,10.08796,10.07281,10.11756,10.09398,10.16272,10.15182,10.17316&elevation=1817,1880,2234,2750,2461,2358,2699,2402,2708,2123&start_date=2026-02-28&end_date=2026-02-28&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Rome
```

**ski-arlberg-normal.json** (2025-12-19)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=47.12814,47.13083,47.15757,47.10501,47.13774,47.1681,47.16178,47.20798,47.20237,47.26002&longitude=10.26298,10.23075,10.21301,10.26775,10.15998,10.16456,10.18494,10.14243,10.16633,10.1757&elevation=1320,2086,2811,2031,1405,1724,2420,1460,2350,1518&start_date=2025-12-19&end_date=2025-12-19&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Vienna
```

**ski-arlberg-inversion.json** (2026-01-20)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=47.12814,47.13083,47.15757,47.10501,47.13774,47.1681,47.16178,47.20798,47.20237,47.26002&longitude=10.26298,10.23075,10.21301,10.26775,10.15998,10.16456,10.18494,10.14243,10.16633,10.1757&elevation=1320,2086,2811,2031,1405,1724,2420,1460,2350,1518&start_date=2026-01-20&end_date=2026-01-20&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Vienna
```

**les-3-vallees-normal.json** (2026-01-18)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=45.43164,45.41479,45.38343,45.39142,45.37213,45.3767,45.31938,45.29546,45.26387,45.20768&longitude=6.61924,6.63308,6.6105,6.56711,6.58009,6.50456,6.5349,6.57589,6.56029,6.54616&elevation=1261,1784,2698,1445,1689,1427,1710,2241,3186,890&start_date=2026-01-18&end_date=2026-01-18&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Paris
```

**les-3-vallees-inversion.json** (2025-12-27)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=45.43164,45.41479,45.38343,45.39142,45.37213,45.3767,45.31938,45.29546,45.26387,45.20768&longitude=6.61924,6.63308,6.6105,6.56711,6.58009,6.50456,6.5349,6.57589,6.56029,6.54616&elevation=1261,1784,2698,1445,1689,1427,1710,2241,3186,890&start_date=2025-12-27&end_date=2025-12-27&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Paris
```

**tignes-val-disere-normal.json** (2026-01-03)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=45.50624,45.46823,45.45196,45.4239,45.48451,45.44672,45.44298,45.43214,45.45036,45.42204&longitude=6.92115,6.90723,6.8989,6.89186,6.88872,6.97622,6.95149,6.99383,7.01157,7.06031&elevation=1560,2088,2111,3032,2728,1835,2689,2551,1944,3121&start_date=2026-01-03&end_date=2026-01-03&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Paris
```

**tignes-val-disere-inversion.json** (2025-12-31)

```
https://historical-forecast-api.open-meteo.com/v1/forecast?latitude=45.50624,45.46823,45.45196,45.4239,45.48451,45.44672,45.44298,45.43214,45.45036,45.42204&longitude=6.92115,6.90723,6.8989,6.89186,6.88872,6.97622,6.95149,6.99383,7.01157,7.06031&elevation=1560,2088,2111,3032,2728,1835,2689,2551,1944,3121&start_date=2025-12-31&end_date=2025-12-31&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cloud_cover,snowfall,freezing_level_height,visibility&minutely_15=temperature_2m&timezone=Europe/Paris
```

**Note (BE, 2 Dec 2026):** the backtest replaced Les 3 Vallées' last sample point, Orelle (890 m), with Brides-les-Bains (612 m, Olympe 1 base) in `region.json` (see `docs/next-update/E/BACKTEST.md`). The two `les-3-vallees-*.json` fixtures were saved with Orelle as their 10th point. They are kept as they are: the tests only need 10 points in the right order, and the other nine match.
