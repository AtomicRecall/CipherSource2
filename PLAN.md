# PLAN: Widen the home page season countdown

## Goal
Make the Season 60 countdown spread across much of the home page width, with bigger boxes and numbers, instead of a small centered cluster.

## Files
- main/public/src/home.css  (edit: `.home-page .season-countdown` rules at lines 139-176, and `.home-carousel` max-width at line 58)

## Steps
1. In the `.home-page .season-countdown` rule, replace `margin: 12px auto 0;` with `margin: 12px auto 0;`, `width: 100%;` and `max-width: 1500px;` (keep `text-align: center;`).
2. In `.home-page .season-countdown > div:first-child`, change `font-size: 0.85rem` to `1.1rem` and `letter-spacing: 1px` to `3px`.
3. In `.home-page .season-countdown > div:nth-child(2)`, keep `display: flex` and `justify-content: center`, and change `gap: 12px` to `gap: clamp(12px, 4vw, 80px)`.
4. In `.home-page .season-countdown > div:nth-child(2) > div`, replace `width: 72px;` with `flex: 1 1 0;` and `min-width: 0;`, and change `padding: 6px 0` to `10px 0`.
5. In the `> div > div:first-child` rule, change `font-size: 1.75rem` to `3rem`.
6. In the `> div > div:last-child` rule, change `font-size: 0.7rem` to `0.9rem` and `letter-spacing: 0.5px` to `2px`.
7. In `.home-carousel`, change `100vh - 570px` to `100vh - 605px`. Change nothing else on that line.

## Constraints
- Edit only `main/public/src/home.css`. Do not change `season-countdown.js` or `home.html`.
- Keep the existing colors and selectors. No new dependencies.

## Acceptance check
`cd main && npm run build`
