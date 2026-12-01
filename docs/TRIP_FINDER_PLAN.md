# Trip finder: plan (future work)

Status: **Step 1 (links only) is built** on local branch `local/trip-finder` (module `source/app/trip.js`). Not live. Steps 2–4 are still plans.

## What the owner wants

When someone opens the app:

1. They enter **the dates** they want to ski and **a price per night**, with a plus/minus range (for example €120 ± €30).
2. They choose where to look: **Booking.com, Airbnb, or both**.
3. The app searches **every ski area the app covers**.
4. It shows the **ski areas that fit**. Each one has its **levels** (how much is blue, red and black) and a **short description**.
5. Under each area, the person sees **the places to stay**, each with a **link straight to the right page** on Booking.com or Airbnb to book.

The app never takes the booking or the payment. It sends people to the booking site.

## Facts to check before building

Checked on 1 Dec 2026 with web search, and the link formats were tested live in a browser. Sources are listed under the table.

| Question | What is true now (checked 1 Dec 2026) | What it means for us |
|---|---|---|
| Can an app get Booking.com prices by API? | **Yes, but only as a Managed Affiliate Partner.** The API is the **Demand API** (versions 3.1 and 3.2). You need a signed contract, then your Account Manager turns on Partner Centre, where you make an API key; every call sends the key and your affiliate id. There is no self-service sign-up and no published price: it's free to partners, paid by commission. | Unchanged: live prices need the owner's affiliate account (Step 2). |
| Can an app get Airbnb prices by API? | **No.** Airbnb's API is only for invited partners (property managers and channel managers) under an NDA. There is no public search or price API. Airbnb's help pages still mention an affiliate programme for "select" publishers and creators, by invitation; third-party sites say the old open programme is closed. Scraping is against Airbnb's terms. | Airbnb stays links only. |
| Do Booking.com and Airbnb search links accept dates, guests and price? | **Yes, tested live.** Booking.com: `searchresults.html?ss=Pinzolo, Trentino, Italy&checkin=2027-01-16&checkout=2027-01-23&group_adults=6&no_rooms=1&selected_currency=EUR&nflt=price=EUR-300-600-1` (the last `1` means per night; the price is for the whole booking, not per person). Airbnb: `/s/Pinzolo--Italy/homes?checkin=…&checkout=…&adults=6&price_min=300&price_max=600&currency=EUR` (per night, whole place). | Step 1 works with no API and no approval. Booking.com searches only the named town, so Folgarida and Marilleva get a button each. Airbnb searches the area around the town. |
| Is there a legal API with prices from both sites? | **No single API has both.** Options: **Travelpayouts** (free, no company needed, joins you to Booking.com, Agoda, Hotellook and others; each brand still approves you); **Expedia Rapid** (needs a registered business, approval and certification; terms not public); **Hotelbeds** (B2B bed bank for travel companies, contract needed). None includes Airbnb. | If live prices matter more than the Booking.com brand, Travelpayouts is the easiest door for a one-person app. |
| Can the app earn a commission on links? | **Booking.com: yes.** Since mid-2025 new affiliates apply through the **CJ (Commission Junction)** network (one guide; not confirmed on Booking.com's own pages). The pay is a share of Booking.com's commission, quoted as 25–40% of it by tier; some sites quote 4–8% of the stay, which is about the same thing. **Airbnb: no**, unless invited. | Possible small income from Booking.com links once the owner is approved. Adding the affiliate id to our links is a one-line change. |

Sources: [Demand API prerequisites](https://developers.booking.com/demand/docs/getting-started/prerequisites), [Airbnb API terms](https://www.airbnb.com/terms/api), [Airbnb affiliate help page](https://www.airbnb.com/help/article/3952), [Booking.com affiliate teardown 2026 (Track360)](https://track360.io/blog/booking-com-affiliate-partner-program-operator-teardown-2026), [Hotel affiliate APIs for individual developers (dev.to)](https://dev.to/kouta222/complete-guide-for-individual-developers-recommended-hotel-affiliate-apis-by-region-4c1e), [Expedia Rapid launch requirements](https://developers.expediagroup.com/rapid/setup/launch-requirements/lodging-launch-reqs), [Travelpayouts brands with APIs](https://support.travelpayouts.com/hc/en-us/articles/20384016664594-Brands-that-provide-access-to-APIs-and-data-feeds-for-Travelpayouts-partners).

## Suggested approach (smallest solid steps)

**Step 1: links only (no API, no approval needed).**
- Form: dates, nightly price ± range, number of people (default 6), and Booking.com / Airbnb / both.
- For each ski area, build a search link per site with the dates, guests and price range filled in, centred on that area's main town.
- Show the area cards (levels and description, below) with one "See places on Booking.com" button and one "See places on Airbnb" button.
- The person sees live prices on the booking site itself.

**Step 2: live prices from Booking.com (needs the affiliate account).**
- Apply for the Booking.com affiliate programme / Demand API. **Only the owner can do this**, because it's an account in their name.
- Call it from the `tripapi` Neon function, never from the page, so the API key stays secret.
- Cache results for a few hours per area, dates and price band, to stay within the API's rate limits.
- Show the cheapest few places per area inside the app, each linking to its own Booking.com page.

**Step 3: rank the areas.**
- Score each area by how many places fit the budget, the cheapest price, and how well the runs match the group's level.
- The best areas come first.

**Step 4 (optional): link it to the group.**
- "Suggest to the group" adds an option to a group poll (the `polls` table already exists).
- Note: Froz already has stay voting, so this alone doesn't make the app stand out.

## Ski areas the app covers today

Only one region so far: **Skirama Dolomiti** (Madonna di Campiglio, Pinzolo, Folgarida–Marilleva). The `regions` and `region_areas` tables are ready for more.

Levels, worked out from the map's own run data (share of named run length):

| Area | Blue | Red | Black | Other* | Named runs |
|---|---|---|---|---|---|
| Grostè (Campiglio) | 52% | 44% | 0% | 4% | 11.3 km |
| Pradalago (Campiglio) | 45% | 35% | 10% | 9% | 19.0 km |
| Spinale (Campiglio) | 38% | 28% | 27% | 7% | 12.5 km |
| 5 Laghi (Campiglio) | 38% | 42% | 18% | 2% | 11.6 km |
| Folgarida | 39% | 40% | 10% | 10% | 21.2 km |
| Marilleva | 24% | 45% | 17% | 14% | 17.3 km |
| Pinzolo | 22% | 51% | 24% | 3% | 20.3 km |

\*Other = ski paths (skiweg) and snowpark.

The area cards should show these grouped by town, because people book a town, not a lift. For example: **Madonna di Campiglio**, mostly blue and red with some steep blacks on Spinale, the liveliest après; **Pinzolo**, mostly red and black, quieter and cheaper; **Folgarida–Marilleva**, a good blue and red mix, family-friendly. The descriptions need checking before they go live.

## Data needed per area (new)

- Main town and its latitude and longitude (the centre of the search).
- A Booking.com destination id or a place name the search link accepts.
- A short description, 2 sentences, written by us.
- The level mix (worked out from `data.json`, as above).

## Open decisions for the owner

Step 1 picked these defaults (easy to change): links only first; the price is entered **per person** by default, with a switch to **for the whole group** (the links always send the whole-group nightly price, which is what both sites filter on); group size 6; one region for now.


1. Links only first (Step 1), or wait for Booking.com approval?
2. Is the price per night **per room** or **per person**? The booking sites filter per night for the whole stay.
3. Default group size: 6?
4. Add more regions before building this? With one region, "search all areas" means 3 towns.

## Prompt to paste into Claude chat (research)

> I'm building a free web app for ski trips. A user enters travel dates and a nightly budget (for example €120 ± €30). The app should show places to stay near several ski towns, with links straight to Booking.com and Airbnb. Please check, with current sources (late 2026), and give links:
> 1. Can a small developer get live Booking.com prices by API today? What is the programme called (Demand API / Affiliate Partner), what are the approval requirements, and what does it cost?
> 2. Does Airbnb have any public API or affiliate programme now? If not, what are the legal options?
> 3. What web-address parameters do Booking.com and Airbnb search pages accept for check-in and check-out dates, adults and minimum and maximum price? Give one working example link for each, for Madonna di Campiglio, Italy.
> 4. Which other legal APIs give hotel and holiday-rental prices for the Alps (for example Expedia Rapid, Hotelbeds, Travelpayouts)? Include approval rules and cost.
> 5. Which of these pay a commission on bookings, and how much?
