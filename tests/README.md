# Python Daily tests

Browser tests that click through the app the way a person would. Run them before every deploy.
They run offline: the CDN libraries are replaced with small stand-ins, and the Python that the
sandbox generates is run by your own `python3`, so Python bugs are still caught.

## One-time setup

Needs Node.js 18+ and `python3` (both already on most Macs with developer tools).

```bash
cd tests
npm install
npx playwright install chromium
```

## Run

```bash
npm test             # all tests, about 30 seconds
npm run test:ui      # interactive: pick a test, watch it run step by step
npm run test:headed  # watch the browser while tests run
npm run report       # open the HTML report from the last run
```

A failed test saves a trace. `npx playwright show-trace test-results/<test>/trace.zip` replays it
with screenshots and the DOM at every step.

## What's covered

| Test | Guards against |
|---|---|
| Welcome screen and name | name not saved, greeting/initials wrong |
| Older saves load | losing progress when the data format changes |
| Easy → Medium → Hard, header matches badge | bug 2 from Phase 1 |
| One click on Check answer | bug 3 from Phase 1 |
| Keyboard shortcuts | 1–4 / A–D, Enter, H breaking |
| Right answer feedback | ✓ icon, XP, activity heatmap, dimmed options |
| Predict first | exact match = right, anything else = wrong |
| Results screen | session end screen and share image |
| Sandbox multi-line output | bug 1 from Phase 1 (`unterminated string literal`) |
| Sandbox errors | error message plus output printed before it |
| Coding challenge | the test-case runner end to end |
| Theme | Light / Dark / System cycle and persistence |
| Compressed sync link | restoring progress on another device |
| Phone layout | tab bar, 44px touch targets, no sideways scrolling |
| No JavaScript errors | every page, on desktop and phone |

## Adding a test

Copy a test in `app.spec.js`. `openApp(page, { state, prefs, hash })` from `helpers.js` opens
the app with saved progress of your choice; `savedState(page)` reads back what the app stored.
Tag a test `@mobile` in its title to also run it at phone size.

## Notes

- If `python3` isn't on your PATH: `PYTHON=/path/to/python3 npm test`.
- `tests/node_modules` is ignored by git. If you deploy with Netlify Drop, drag a copy of the
  project without `tests/node_modules` (it's only needed for testing, not by the site).
