# PLAN: Add the new screenshots to the home page carousel

## Goal
The home page carousel shows eight screenshots, one per main feature. The image files already exist in `main/public/images/screenshots/`.

## Files
- `main/public/home.html` (edit: only the `<div class="hc-track">` block)
- `Brain.md` (edit: append one line under `## Recent changes`)
- `STATE.md` (edit: append one line under `## Done log`)

## Steps
1. In `main/public/home.html`, find the first `<figure class="hc-slide">` (the one with `images/screenshots/team-page.png`). Keep it unchanged.
2. Directly after its closing `</figure>`, and before the figure with `images/screenshots/played.png`, insert these four figures with the same indentation as the existing ones:
```html
                            <figure class="hc-slide">
                                <img src="images/screenshots/search.png" alt="Search results for a team name" loading="lazy" />
                                <figcaption>Search by team name, FACEIT URL or team ID</figcaption>
                            </figure>
                            <figure class="hc-slide">
                                <img src="images/screenshots/match-search.png" alt="Both teams found from a match ID" loading="lazy" />
                                <figcaption>Paste a match ID to find both teams</figcaption>
                            </figure>
                            <figure class="hc-slide">
                                <img src="images/screenshots/rosters.png" alt="FACEIT roster next to the season roster" loading="lazy" />
                                <figcaption>FACEIT roster and season roster side by side</figcaption>
                            </figure>
                            <figure class="hc-slide">
                                <img src="images/screenshots/seasons.png" alt="ESEA season list with league records" loading="lazy" />
                                <figcaption>ESEA league record for every season</figcaption>
                            </figure>
```
3. Leave the `played.png`, `bans.png` and `picks.png` figures as they are, after the new ones.
4. Append one line about this change to `Brain.md` and one to `STATE.md`.

## Constraints
- Do not edit `home.css`, `home-carousel.js`, `README.md` or any image file.
- Do not change the `Current task:` line in `STATE.md`.
- No new dependencies.

## Acceptance check
`cd main && npm run build && findstr /C:"screenshots/search.png" public\home.html && findstr /C:"screenshots/match-search.png" public\home.html && findstr /C:"screenshots/rosters.png" public\home.html && findstr /C:"screenshots/seasons.png" public\home.html && findstr /C:"screenshots/picks.png" public\home.html`
