# PLAN: ESEA Season 60 countdown on the home page

## Goal
The home page shows a live countdown (days, hours, minutes, seconds) to ESEA League Season 60.

## Files
- main/public/home.html  (edit: add the countdown block and a script tag)
- main/public/src/season-countdown.js  (create)
- main/public/src/home.css  (edit: countdown styles, carousel height formula)

## Steps
1. In `home.html`, between the "powered by the FACEIT API" `h3` and `<div class="home-buttons">`, add `<div class="season-countdown" id="season-countdown"></div>`. Add `<script src="./src/season-countdown.js"></script>` after the `home-carousel.js` script.
2. In `season-countdown.js`, write an IIFE with `var TARGET = new Date("2027-01-07T04:00:00-05:00").getTime();`. Render into `#season-countdown` a title "ESEA Season 60 starts in" and four boxes: Days, Hours, Minutes, Seconds (hours, minutes and seconds padded to 2 digits). Use `createElement` and `textContent`.
3. Update it immediately and then every 1000 ms. When the remaining time is 0 or less, show only "ESEA Season 60 is live!" and clear the interval.
4. In `home.css`, style it under `.home-page`: centered, small uppercase white title, a flex row of boxes with `gap: 12px`, each with a dark background, `1px solid #FF6900` border, 8px radius, about 72px wide, a large bold `#FF6900` number with `font-variant-numeric: tabular-nums` and a small grey label. Use `margin: 12px auto 0`.
5. In `.home-carousel`, change `100vh - 460px` to `100vh - 570px` so the page still fits the window with the countdown.

## Constraints
- No new dependencies. Change nothing else on the page.

## Acceptance check
`cd main && node --check public/src/season-countdown.js && npm run build`
