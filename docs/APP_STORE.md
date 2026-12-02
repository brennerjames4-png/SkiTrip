# Getting SkiTrip onto the App Store

The iOS app is the same map and planner as the website, wrapped in a native shell with **Capacitor 8**. The project lives in `mobile/`, and the Xcode project in `mobile/ios/App`.

## What's already prepared

| Item | Where / value |
|---|---|
| App name | **SkiTrip** (on the home screen) |
| Bundle ID | `io.github.brennerjames4png.skitrip` |
| App icon | 1024 px, no transparency, from `source/app/static/icons/icon.svg` |
| Splash screen | SkiTrip icon and name on the app blue |
| Devices | iPhone only, portrait only (no iPad screenshots needed) |
| Minimum iOS | 15.0 |
| Location | Native location plugin, "when in use" only. The permission text explains why and says it stays on the phone. |
| Export compliance | `ITSAppUsesNonExemptEncryption = false` (standard HTTPS only) |
| Privacy manifest | `App/PrivacyInfo.xcprivacy`: no tracking; email address and user content collected for app functionality; UserDefaults reason CA92.1 |
| Build check | Release archive builds cleanly with Xcode 27.2 (unsigned test archive, Nov 2026) |
| Offline | three.js and the Archivo font are bundled inside the app, so it makes no CDN or Google Fonts calls. Ski-area maps are not bundled: each is downloaded from the website the first time it's opened and kept on the phone for offline use (see [REMOTE_AREAS.md](REMOTE_AREAS.md)) |
| Trip API | Accepts the app's origin (`capacitor://localhost`) |
| Privacy policy | https://brennerjames4-png.github.io/SkiTrip/privacy.html |
| Support URL | https://github.com/brennerjames4-png/SkiTrip/issues |

## Your steps

1. **Install Xcode.** It's free from the Mac App Store (about 10 GB). Open it once to accept the licence. Then run:
   ```bash
   sudo xcode-select -s /Applications/Xcode.app
   ```
2. **Join the Apple Developer Program** at developer.apple.com. It's US$99 a year; enrol as an individual.
3. **Build and open the project:**
   ```bash
   cd mobile && npm install && npm run sync && npm run open
   ```
4. **In Xcode**, select the *App* target and open *Signing & Capabilities*.
   - Choose your Team.
   - Keep the bundle ID as it is.
5. **Try it on your iPhone.** Plug the phone in, pick it as the run destination and press ▶. Check:
   - location;
   - the plan (paste the trip code);
   - directions;
   - the bottom sheet.
6. **Create the app in App Store Connect** at appstoreconnect.apple.com: *Apps* › **+**.
   - Use the same bundle ID.
   - The name must be unique on the App Store. "SkiTrip" may be taken; fallbacks include "SkiTrip: Campiglio Ski Map" and "SkiTrip Dolomiti".
7. **Upload a build.** In Xcode: *Product* › *Archive*, then *Distribute App* › *App Store Connect*.
8. **Fill in the listing** (see below) and submit for review. Review usually takes 1–3 days.

Every time the website changes, run `python3 source/pipeline/publish.py` and then `cd mobile && npm run sync` before archiving a new build. Increase the *Build* number in Xcode each time you upload.

## Listing details

- **Category:** Navigation (primary), Travel (secondary).
- **Price:** Free.
- **Age rating:** 4+ (answer "None" to everything).
- **Subtitle (30 characters max):** e.g. *3D ski map & group trip plan*.
- **Description:** suggested text:

  > See the whole Campiglio Dolomiti ski area in 3D: every run and lift, the mountain huts and après bars with their hours, and the sun and shade at the real time of day. Plan routes between huts with lunch and après stops, and the routes respect lift closing times. Share one day-by-day plan with your group.

- **Screenshots:** at least 3 at 6.9-inch size (1320 × 2868). The easiest way is the iPhone 16 Pro Max simulator in Xcode (*File* › *Save Screen*). Good shots:
  - the 3D overview;
  - a hut card;
  - a route with the rest of the map faded;
  - the trip plan.

## App Privacy answers ("nutrition label")

- **Contact info › Email address:** *Collected*. It's used to sign in with an email code; maps work without it.
  - Used for: **App Functionality**.
  - Linked to identity: **Yes**.
  - Used for tracking: **No**.
- **Location › Precise location:** *Collected* (only when someone turns on Share my location or Auto-record ski days; otherwise it stays on the phone).
  - Used for: **App Functionality** (the group sees you; your ski day is posted to your own Strava).
  - Linked to identity: **Yes**.
  - Used for tracking: **No**.
  - `PrivacyInfo.xcprivacy` declares it.
- **User Content › Other user content:** *Collected*. This is the plan items and the display names people type.
  - Used for: **App Functionality** only.
  - Linked to identity: **Yes** (it belongs to the signed-in member).
  - Used for tracking: **No**.
- **Everything else** (identifiers, usage data, diagnostics): *Not collected*.

## Notes for the reviewer (App Review Information)

> SkiTrip is a 3D map and group trip planner for the Campiglio Dolomiti ski area in Italy. You don't need to be there: outside the ski area, the map runs in viewing mode.
>
> The maps work without an account. To try groups, tap the round account button in the search bar, sign in with the demo email below (we'll provide the code on request, or use your own email), then open the invite link **DEMO-LINK** to join the demo group, and add a plan item. Location is used only to show your position when you're in the ski area. It isn't sent anywhere.

**Before submitting, create a demo trip with realistic names** (not "Rider 2"), so reviewers don't see placeholders or edit the real plan. Ask Claude to add one; its code then replaces DEMO-CODE above.

## Rejection risks this build is designed around

| Guideline | Risk | How it's handled |
|---|---|---|
| 2.5.2 Software requirements | Downloading code that changes the app | Only map data is downloaded (JSON and base64 text: heightmap, runs, lifts, places), never JavaScript or HTML; the app's code is all in the build. A new live-status source needs an app update. Release builds have no App Transport Security exception (test builds made with `AREA_BASE=http://…` add `NSAllowsLocalNetworking`; never submit one). See [REMOTE_AREAS.md](REMOTE_AREAS.md) |
| 4.2 Minimum functionality | Apple rejects apps that are "just a website" | Interactive 3D map, offline use, routing with lift times, native location, shared planning |
| 2.1 Completeness | Crashes, placeholder content, broken links | Use a demo trip with real names; test on a real phone first |
| 4.0 Design | Web-page look | Native-style search, chips, bottom sheet, 44 pt tap targets, safe areas around the notch and home bar, no browser pop-ups, no long-press web callouts |
| 5.1.1 Data | No privacy policy, or vague location purpose | Policy URL above; specific permission text; "when in use" only |
| 5.1.2 Data use | Asking for more than needed | No tracking, no ads; an account is only needed for groups |
| 5.1.1(v) Account deletion | Apps with sign-in must let people delete their account in the app | *Account › Delete my account* |
| 4.8 Login services | Third-party logins require Sign in with Apple | Email code only (not a third-party login) |
| Licences | OpenStreetMap attribution | Shown under the map's layers button and in About |

## Strava (auto-record ski days)

- The app opens Strava's sign-in in an in-app browser sheet (`@capacitor/browser`). Strava returns to `https://brennerjames4-png.github.io/SkiTrip/strava-callback.html`, which opens the app through its URL scheme `io.github.brennerjames4png.skitrip://strava` (registered in `Info.plist` › `CFBundleURLTypes`; `@capacitor/app` delivers it).
- Background location ("Always") is used while *Auto-record ski days* is on, during ski hours in the ski area. The permission text says so, and the switch is in Account.
- Reviewer note to add: *"Auto-record ski days (Account › Strava) needs a Strava account and only records inside the Campiglio Dolomiti ski area, so it can't be tried from Cupertino. It records a ski day in the background and posts it to the user's own Strava account."*
- Don't put "Strava" in the app name (Strava brand rules).

## Later: background location (find-my-friends)

Background location is **not** requested in this build. Apple rejects "Always" location without a feature that clearly needs it. When find-my-friends is built, you'll need:

- the background location capability;
- an *Always* permission string;
- a clear in-app explanation and an off switch.

That's the step where the App Store version earns its keep over the website.

## Turn-by-turn voice and the Apple Watch companion

While directions are on, the app speaks each turn through the phone's audio, so it comes through AirPods, and shows it on an Apple Watch. The code is in `source/app/nav.js`, `mobile/ios/App/App/NavPlugins.swift` and `mobile/ios/App/SkiTripWatch/`.

| Item | Value |
|---|---|
| Background modes | `location` and `audio`. Audio lets spoken directions continue with the screen locked. In App Review notes, say: "Audio is used for spoken turn-by-turn ski directions while directions are on." |
| Watch app | Target **SkiTripWatch**, watchOS 10+, bundle ID `io.github.brennerjames4png.skitrip.watchkitapp`. It is embedded in the iPhone app (*Embed Watch Content*), so it installs with it. It isn't a standalone app. |
| In-app plugins | `NavVoice` (speech that dips music) and `WatchBridge` (WatchConnectivity), registered in `MainViewController`. Neither needs an npm package. |

**Your steps in Xcode**

1. Select the **SkiTripWatch** target. In *Signing & Capabilities*, choose your Team and keep its bundle ID. Automatic signing creates the watch App ID. No extra capability is needed for WatchConnectivity.
2. On the **App** target, check that *Background Modes* shows both *Location updates* and *Audio, AirPlay, and Picture in Picture*. They come from Info.plist.
3. To try it, pair an Apple Watch with your iPhone and run the *App* scheme on the phone. The watch app installs automatically. If it doesn't, open the Watch app on the iPhone and install it from *Available Apps*.
4. To get the watch app onto the App Store, add watch screenshots in App Store Connect.
