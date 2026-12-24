# PLAN: Remove ESEA Season text from SSO team header

## Goal
Remove the `"ESEA Season <seasonNumber>"` text label from the logged-in SSO team dropdown header in `main/public/src/faceit-auth.js` so only the season logo is shown.

## Files
- `main/public/src/faceit-auth.js` (edit: `renderLoggedIn` function, season header block around lines 169-181)

## Steps
1. In `main/public/src/faceit-auth.js` inside `renderLoggedIn(data)` where `seasonNumber` is rendered (`const seasonNumber = data.esea && data.esea.season;`), remove the `seasonLabel` `<span>` creation, its `textContent = "ESEA Season " + seasonNumber` assignment, and `seasonBox.appendChild(seasonLabel);`.
2. Keep `seasonBox` (`el("div", "sso-team-season")`) wrapping `seasonLogo` (`el("img", "sso-season-logo")`) so existing CSS right-alignment (`margin-left: auto`) in `.sso-team-head` stays intact, and set `seasonLogo.title = "ESEA Season " + seasonNumber;` alongside the existing `src` and `alt`.

## Constraints
- Do not edit `main/public/src/front-end-styling.css` or any other files.
- Leave all other parts of `renderLoggedIn` and `main/public/src/faceit-auth.js` unchanged.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
