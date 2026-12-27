# PLAN: Put the season countdown on the right side of the home page

## Goal
The countdown is no longer part of `.intro`. It sits as a vertical stack on the right side of the page container, vertically centered.

## Files
- main/public/home.html  (edit: move the `#season-countdown` div, line 63)
- main/public/src/home.css  (edit: `.home-page .season-countdown` rules at the end of the file, and `.home-carousel` max-width)

## Steps
1. In `main/public/home.html`, delete the line `<div class="season-countdown" id="season-countdown"></div>` from inside `<div class="intro">`.
2. In the same file, insert that exact line after the closing `</div>` of `<div class="intro">` (the `</div>` right after the `.home-carousel` block) and before `<div class="footer" data-footer>`.
3. In `main/public/src/home.css`, replace the body of `.home-page .season-countdown` with: `position: absolute; right: 32px; top: 50%; transform: translateY(-50%); width: 150px; text-align: center; z-index: 11;`
4. In `.home-page .season-countdown > div:nth-child(2)`, replace the body with: `display: flex; flex-direction: column; gap: 12px;`
5. In `.home-page .season-countdown > div:nth-child(2) > div`, replace `flex: 1 1 0;` with `flex: none;`. Keep the other declarations.
6. At the end of the file add:
```css
@media (max-width: 1400px) {
    .home-page .season-countdown {
        position: static;
        transform: none;
        width: calc(100% - 32px);
        max-width: 700px;
        margin: 12px auto;
    }
    .home-page .season-countdown > div:nth-child(2) {
        flex-direction: row;
    }
    .home-page .season-countdown > div:nth-child(2) > div {
        flex: 1 1 0;
    }
}
```
7. In `.home-carousel`, change `100vh - 605px` to `100vh - 460px`. Change nothing else on that line.

## Constraints
- Do not change `season-countdown.js`, `front-end-styling.css` or any other element in `home.html`.
- Keep the existing colors and fonts. No new dependencies.

## Acceptance check
`cd main && npm run build`
