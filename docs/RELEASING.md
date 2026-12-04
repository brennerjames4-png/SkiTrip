# Releasing SkiTrip: version numbers

Every release that goes live gets a number. Website and iPhone app share it.

## The numbers
- **Version** (`2.0`, `2.1`, `2.1.1`): what people see.
  - New features: raise the middle number (2.0 → 2.1).
  - Only fixes: add or raise the last number (2.1 → 2.1.1).
  - A big step: raise the first number (2.x → 3.0). This is the owner's call.
- **Build** (`2`, `3`, …): the iPhone app's build number. Raise it by 1 every time the app is installed on a phone or sent
  to TestFlight, even when the version stays the same. Never lower it.

## Steps, every release
1. Edit `source/app/version.json`:
   - `version` and `date` (YYYY-MM-DD, the day it goes live);
   - `build` +1 if the iPhone app will be installed;
   - `whatsNew`: short plain-text lines for riders (no `<` or `>`), shown on the profile page.
2. Add an entry at the top of `CHANGELOG.md`, with the PR numbers.
3. `python3 source/pipeline/publish.py`. This builds the page with the number in it, and writes `MARKETING_VERSION`,
   `CURRENT_PROJECT_VERSION` (every Xcode target) and `mobile/package.json` to match. Commit everything it changed.
4. PR into `main`, then merge. This needs the owner's go-ahead.
5. Tag the merge commit and push the tag:
   `git tag -a v2.1 <merge sha> -m "SkiTrip 2.1"` then `git push origin v2.1`.
6. iPhone install (when the owner wants it): the steps in the release's handback, from `mobile/`.
7. Check the profile page on the website and on the phone. The bottom line should read "SkiTrip 2.1 · <date>". On the
   phone it also shows "(build N)".

`assemble.APP_BUILD` / `SKI_APP_BUILD` are something else: the feature level that ski-area files can require (`minApp`).
Don't change them for a release number.
