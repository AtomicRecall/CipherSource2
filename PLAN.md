# PLAN: New home page with carousel and FACEIT Fantasy button

## Goal
Make `/home` look much better, with a screenshot carousel and a third button, "FACEIT Fantasy", that opens a new `/fantasy` coming-soon page.

## Files
- main/public/home.html  (edit: body class, stylesheet and script links, the `.intro` block)
- main/public/src/home.css  (create)
- main/public/src/home-carousel.js  (create)
- main/public/fantasy.html  (create)
- main/next.config.js  (edit: add one rewrite)

## Steps
1. `home.html`: add `<link href="./src/home.css" rel="stylesheet" />` after the existing stylesheet, give `<body>` the class `home-page`, and add `<script src="./src/home-carousel.js"></script>` after the existing scripts.
2. `home.html`, inside `<div class="intro">`: keep the `<h1>` (same text and colors), the empty `<h2></h2>` (a script fills it) and the `<h3>powered by the FACEIT API</h3>` line with the same wording. Order: h1, h2, h3, buttons, carousel.
3. Wrap the buttons in `<div class="home-buttons">`. Keep the two existing buttons (same `id="fart"`, `class="search"`, four `<span>`s and `onclick`), each in its own `<div class="home-button">` in place of the `id="penis"` divs. Add a third the same way: text `FACEIT Fantasy`, `onclick="window.location.href='fantasy'"`.
4. Below the buttons add `<div class="home-carousel" aria-roledescription="carousel" aria-label="Screenshots of Cipher Source 2">` containing: `.hc-viewport` > `.hc-track` with four `<figure class="hc-slide">`, each an `<img>` plus `<figcaption>`; a `button.hc-prev` (‹) and `button.hc-next` (›) with `aria-label`s; and an empty `<div class="hc-dots"></div>`. Images and captions:
   - `images/screenshots/team-page.png` "Team profiles, rosters and match history"
   - `images/screenshots/played.png` "Maps played with win rates"
   - `images/screenshots/bans.png` "Ban order for every map"
   - `images/screenshots/picks.png` "Pick order for every map"
5. `home-carousel.js`, wrapped in an IIFE: remove any slide whose image fails to load (handle both the `error` event and images already broken: `img.complete && img.naturalWidth === 0`); move the track with `translateX(-index*100%)`; wire prev/next with wrap-around; build one dot button per remaining slide and mark the active one; auto-advance every 5 s, paused on hover or focus and disabled under `prefers-reduced-motion`; rebuild dots when a slide is removed; hide arrows and dots if fewer than 2 slides, and hide the whole carousel if none.
6. `home.css`: scope every rule under `.home-page` so other pages are unaffected.
   - `body.home-page`: `overflow: auto`. `.home-page #root`: `overflow: visible; height: auto; min-height: 100vh`.
   - `.home-page .container`: `width: min(1900px, 100%); height: auto; min-height: 100vh`, background dark `#141616` with a soft orange radial glow at the top.
   - `.home-page .container .intro`: `position: relative; transform: none; margin: 0 auto; padding: 0 16px 24px`.
   - `.home-page .intro h1`: 6rem, no bottom margin. `.home-page .intro h2`: `position: static`. `.home-page .intro h3`: light grey.
   - `.home-buttons`: flex, centered, wrap, gap 32px, margin 32px 0 48px. `.home-button`: 300px by 50px. Under `.home-page #fart span`, use `border: 1px solid rgba(255,105,0,0.6)` and white text on `rgba(255,105,0,0.15)`.
   - Carousel: max-width 960px, centered, relative; viewport `overflow: hidden`, 12px radius, 2px orange border, large shadow with orange glow; track flex with `transition: transform 0.6s ease`; slide `flex: 0 0 100%; margin: 0; position: relative`; image `width: 100%; aspect-ratio: 16 / 9; object-fit: cover; object-position: top; display: block`; figcaption absolute at the bottom on a dark gradient; round arrow buttons over the left and right edges; small round dots, active one orange.
7. `fantasy.html`: same head styles as `home.html` (both stylesheets), `<body class="home-page">`, `#root` > `.container` > `.intro` with `<h1>` "FACEIT Fantasy" (FACEIT in `#FF6900`), `<h3>Coming soon: a fantasy league built from the match data Cipher Source 2 collects.</h3>`, and one button in the same style that goes to `home`. Title "FACEIT Fantasy | Cipher Source 2". No other scripts.
8. `next.config.js`: add `{ source: '/fantasy', destination: '/fantasy.html' }` to `rewrites()`.

## Constraints
- Leave the header, `#sso-overlay`, footer and existing script tags in `home.html` as they are.
- Do not edit `front-end-styling.css` or any existing script.
- No new dependencies. Do not build the fantasy league itself.

## Acceptance check
`cd main && (if not exist public\images\screenshots mkdir public\images\screenshots) && (if not exist public\images\screenshots\team-page.png copy ..\example1.png public\images\screenshots\team-page.png) && npm run build && findstr /C:"FACEIT Fantasy" public\home.html && findstr /C:"hc-track" public\src\home-carousel.js && findstr /C:"/fantasy.html" next.config.js`
