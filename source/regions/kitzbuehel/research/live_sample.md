# Live sample (KitzSki): one read of the operator's own feed, 7 Dec 2026

Source: https://www.kitzski.at/webapi/micadoweb?api=SkigebieteManager/Micado.SkigebieteManager.Plugin.FacilityApi/ListFacilities.api&client=https://sgm.kitzski.at&lang=en&region=kitzski&season=winter&type=lift
This is the JSON call the kitzski.at lift-status page itself makes in the visitor's browser (found in the page's own JavaScript). One GET, 200, application/json, 40,715 bytes, no login, no key. Plain User-Agent.

meta: lastUpdate 2026-12-07T12:02:48 (local time; the request was about 12:05), skiRegion KitzSki, parentRegion KitzSki.
count (as returned): total 58, open 31, length 65121 m, lengthOpen 37367 m. The array holds 59 rows (one more than count.total: confirm what is left out of the count).
Fields per facility: id, identifier (A1..H12 = lift code, equals E2 `num`), title ("A1 Hahnenkammbahn"), type/typename, status (1 open, 2 closed: read from rows), operatingState, operatingText, openingHours, operatingTimePeriod, operatingDateFrom/To (season window per lift), operatingWeekdays (127 = every day), length (m), height (m, drop), feratelID, mapURL, hasHeatedSeats/hasWlan/hasLighting/hasSnowmakers.
Raw first row: A1 Hahnenkammbahn, ropeway, length 2414, height 878, openingHours 08:30 - 16:00, 2026-11-27 to 2027-01-31, status 1, operatingText "Normalbetrieb".
Runs: this call has type=lift only. The page's code also calls the same API with type=piste (not sampled, one-sample rule).

Rows (id, title, type, status, text, hours, season window):
- A1 A1 Hahnenkammbahn | ropeway | status 1 | Normalbetrieb | 08:30 - 16:00 | 2026-11-27 to 2027-01-31
- A2 A2 Mocking | band conveyor | status 2 | depending on snow conditions | - | 2026-12-12 to 2027-03-14
- A3 A3 Rasmusleiten | drag lift | status 2 | depending on snow conditions | - | 2026-12-12 to 2027-03-14
- A4 A4 Ministreif | band conveyor | status 1 | depending on snow conditions | 08:30 - 16:00 | 2026-12-05 to 2027-03-14
- A5 A5 Ganslern | chair lift (4 seats) | status 2 | Normalbetrieb | - | 2026-12-19 to 2027-03-14
- A6 A6 Starthaus | band conveyor | status 1 | Normalbetrieb | 08:45 - 16:15 | 2026-11-27 to 2027-01-31
- A7 A7 Märchenwald | band conveyor | status 1 | Normalbetrieb | 09:00 - 16:15 | 2026-11-27 to 2027-01-31
- A8 A8 Walde | chair lift (6 seats) | status 1 | Normalbetrieb | 08:45 - 16:15 | 2026-11-27 to 2027-01-31
- B1 B1 Fleckalmbahn | ropeway | status 1 | Normalbetrieb | 08:30 - 16:00 | 2026-12-04 to 2027-01-31
- B2 B2 Maierlbahn | ropeway | status 1 | Normalbetrieb | 08:30 - 16:00 | 2026-11-28 to 2027-01-31
- B3 B3 Ochsalm | chair lift (8 seats) | status 1 | Normalbetrieb | 08:45 - 16:00 | 2026-11-28 to 2027-01-31
- B4 B4 Sonnenrast | chair lift (6 seats) | status 1 | Normalbetrieb | 08:45 - 16:15 | 2026-11-28 to 2027-01-31
- B5 B5 Ehrenbachhöhe | chair lift (6 seats) | status 1 | Normalbetrieb | 08:45 - 16:15 | 2026-11-28 to 2027-01-31
- B6 B6 Streiteckmulde | band conveyor | status 2 | Normalbetrieb | 08:45 - 16:15 | 2026-12-04 to 2027-01-31
- C1 C1 Steinbergkogel | chair lift (8 seats) | status 1 | Normalbetrieb | 08:45 - 15:45 | 2026-12-04 to 2027-01-31
- C2 C2 Jufen | chair lift (8 seats) | status 1 | Normalbetrieb | 08:45 - 15:45 | 2026-11-28 to 2027-01-31
- D1 D1 Pengelstein I | ropeway | status 2 | Normalbetrieb | - | 2026-12-11 to 2027-01-31
- D2 D2 Pengelstein II | chair lift (4 seats) | status 1 | Normalbetrieb | 08:45 - 15:45 | 2026-12-05 to 2027-01-31
- D3 D3 Brunn | chair lift (8 seats) | status 1 | Normalbetrieb | 09:00 - 16:00 | 2026-12-04 to 2027-01-31
- D4 D4 Silberstube | chair lift (4 seats) | status 1 | Normalbetrieb | 09:00 - 16:00 | 2026-12-04 to 2027-01-31
- D5 D5 Kasereck | chair lift (8 seats) | status 1 | Normalbetrieb | 09:00 - 15:45 | 2026-12-04 to 2027-01-31
- D6 D6 Hieslegg | chair lift (4 seats) | status 2 | Normalbetrieb | - | 2026-12-19 to 2027-01-31
- D7 D7 Usterkar | drag lift | status 2 | Normalbetrieb | - | 2026-12-19 to 2027-01-31
- D8 D8 Hochsaukaser | chair lift (4 seats) | status 2 | Normalbetrieb | - | 2026-12-19 to 2027-01-31
- D9 D9 3S-Bahn | 3-S Gondola | status 2 | Normalbetrieb | - | 2026-12-11 to 2027-01-31
- D10 D10 Übungslift Aschau | drag lift | status 2 | Weihnachtsferien | - | 2026-12-19 to 2027-01-06
- D11 D11 Sun Kid Aschau | band conveyor | status 2 | Weihnachtsferien | - | 2026-12-19 to 2027-01-06
- E1 E1 Gaisberg | chair lift (4 seats) | status 2 | no skiing | - | 2026-12-18 to 2027-03-07
- E2 E2 Schatzerlift (Übungslift) | drag lift | status 2 | Winter 2024/2025 | - | 2026-12-18 to 2027-04-04
- E3 E3 Übungslift Reith | drag lift | status 2 | Übungslift | - | 2026-12-14 to 2027-03-14
- E4 E4 Sun Cord Reith | band conveyor | status 2 | Sun Cord | - | 2026-12-14 to 2027-03-14
- F1 F1 Wagstättbahn | ropeway | status 2 | Normalbetrieb | - | 2026-12-11 to 2027-01-31
- F2 F2 Hausleiten | drag lift | status 1 | depending on snow conditions | - | 2026-12-11 to 2027-03-14
- F3 F3 Talsen | chair lift (4 seats) | status 2 | Normalbetrieb | - | 2026-12-11 to 2027-01-31
- F4 F4 Bärenbadkogel I | chair lift (6 seats) | status 2 | Normalbetrieb | - | 2026-12-11 to 2027-01-31
- F5 F5 Bärenbadkogel II | chair lift (6 seats) | status 2 | Normalbetrieb | - | 2026-12-11 to 2027-01-31
- F6 F6 Gauxjoch | chair lift (6 seats) | status 2 | Normalbetrieb | - | 2026-12-11 to 2027-01-31
- F7 F7 Trattenbach | chair lift (6 seats) | status 2 | Normalbetrieb | - | 2026-12-11 to 2027-01-31
- G1 G1 Resterhöhe | chair lift (6 seats) | status 1 | Normalbetrieb | 08:30 - 16:00 | 2026-12-05 to 2027-01-31
- G2 G2 Pass Thurn | drag lift | status 2 | Normalbetrieb | - | 2026-12-23 to 2027-03-29
- G3 G3 Sun Kid Resterhöhe | band conveyor | status 2 | Normalbetrieb | - | 2026-12-19 to 2027-03-29
- G4 G4 Resterkogel | chair lift (4 seats) | status 1 | Normalbetrieb | 08:45 - 16:10 | 2026-11-21 to 2027-01-31
- G5 G5 Hanglalm | chair lift (6 seats) | status 1 | Normalbetrieb | 08:45 - 16:00 | 2026-12-04 to 2027-01-31
- G6 G6 Hartkaser | chair lift (8 seats) | status 1 | Normalbetrieb | 09:00 - 16:00 | 2026-12-05 to 2027-01-31
- G7 G7 Zweitausender | chair lift (8 seats) | status 2 | Normalbetrieb | - | 2026-12-11 to 2027-01-31
- G8 G8 Panoramabahn I | ropeway | status 1 | Normalbetrieb | 08:30 - 15:45 | 2026-12-05 to 2027-01-31
- G9 G9 Panoramabahn II | ropeway | status 1 | Normalbetrieb | 08:30 - 16:00 | 2026-11-21 to 2027-01-31
- H1 H1 Hornbahn I | ropeway | status 1 | Normalbetrieb | 08:30 - 16:00 | 2026-11-28 to 2027-02-28
- H2 H2 Hornbahn II | ropeway | status 1 | Normalbetrieb | 08:30 - 16:00 | 2026-11-28 to 2027-02-28
- H3 H3 Horngipfelbahn | cable car | status 1 | Normalbetrieb | 08:40 - 16:00 | 2026-12-05 to 2027-03-21
- H4 H4 Raintal | 10er Umlaufbahn mit Sitzheizung | status 2 | Normalbetrieb | - | 2026-12-12 to 2027-03-21
- H5 H5 Brunelle | chair lift (6 seats) | status 1 | Normalbetrieb | 08:45 - 16:00 | 2026-11-28 to 2027-02-28
- H6 H6 Alpenhaus | chair lift (2 seats) | status 1 | Normalbetrieb | 08:45 - 16:00 | 2026-12-05 to 2027-03-21
- H7 H7 Hornköpfl | chair lift (2 seats) | status 1 | Normalbetrieb | 08:45 - 16:00 | 2026-12-05 to 2027-03-21
- H8 H8 Eggl | drag lift | status 2 | Normalbetrieb | - | 2026-12-12 to 2027-03-21
- H9 H9 SunKid Windtal Horn | band conveyor | status 1 | Normalbetrieb | 08:45 - 15:45 | 2026-12-05 to 2027-03-21
- H10 H10 SunKid Trattalmmulde | band conveyor | status 1 | Normalbetrieb | 08:45 - 15:45 | 2026-12-05 to 2027-03-21
- H11 H11 Bichlalm | chair lift (2 seats) | status 2 | Normalbetrieb Weihnachten | - | 2026-12-18 to 2027-01-21
- H12 H12 Schneekatze | band conveyor | status 2 | from 24.12.2022 - depending on snow conditions | - | 2026-12-18 to 2027-02-28
