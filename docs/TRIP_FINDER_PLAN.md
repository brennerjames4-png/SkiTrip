# Trip finder: plan (future work)

Status: **planning only. Nothing here is built.** This file is the starting point for a separate chat.

## What the owner wants

When someone opens the app:

1. They enter **the dates** they want to ski and **a price per night**, with a plus/minus range (for example €120 ± €30).
2. They choose where to look: **Booking.com, Airbnb, or both**.
3. The app searches **every ski area the app covers**.
4. It shows the **ski areas that fit**. Each one has its **levels** (how much is blue, red and black) and a **short description**.
5. Under each area, the person sees **the places to stay**, each with a **link straight to the right page** on Booking.com or Airbnb to book.

The app never takes the booking or the payment. It sends people to the booking site.

## Facts to check before building

These decide how the search can work. Confirm them first. A research prompt is at the end of this file.

| Question | What I believe (Dec 2026, **not checked**) | Why it matters |
|---|---|---|
| Can an app get Booking.com prices by API? | Only through Booking.com's **Demand API** (formerly the Affiliate Partner API). That needs an approved affiliate account. | Without approval, the app can't show live prices. It can only link to a ready-made search. |
| Can an app get Airbnb prices by API? | **No public API.** As far as I know, Airbnb also closed its affiliate programme in 2021. Scraping is against its terms. | The Airbnb part will probably have to be links only. |
| Do Booking.com and Airbnb search links accept dates, guests and price? | Yes. Both search pages take check-in and check-out dates, number of adults and a price range in the web address. | This works with **no API and no approval**, so it's the safe first version. |
| Is there a legal API with prices from both sites? | Unclear. Options to look at: Expedia Rapid, Hotelbeds, Travelpayouts, and the Booking.com affiliate programme. | Decides whether "find all the prices" can mean live prices inside the app. |
| Can the app earn a commission on links? | Booking.com has an affiliate programme. Airbnb probably doesn't now. | Possible income: see the business notes in the handover check. |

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
