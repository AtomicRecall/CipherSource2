# PLAN: Style SSO team card and link team name to Cipher team page

## Goal
Update `.sso-team` background color to `rgba(0, 0, 0, 0.37)`, highlight `.sso-team-name` with a drop shadow on hover, and make clicking the team name in `main/public/src/faceit-auth.js` navigate to that team's Cipher endpoint (`/<team_id>`).

## Files
- `main/public/src/front-end-styling.css` (edit: `.sso-team` and `.sso-team-name` rules around lines 803-829)
- `main/public/src/faceit-auth.js` (edit: `teamName` element inside `renderLoggedIn` around lines 167-172)

## Steps
1. In `main/public/src/front-end-styling.css` in `.sso-team` (lines 803-808), change `background: rgba(255,255,255,0.05);` to `background: rgba(0, 0, 0, 0.37);`.
2. In `main/public/src/front-end-styling.css` around `.sso-team-name` (lines 825-829), keep `font-weight: bold; color: #fff; font-size: 1.1rem;`, add `text-decoration: none; transition: color 0.2s ease, filter 0.2s ease;`, add `.sso-team-name:visited { color: #fff; }`, and add `.sso-team-name:hover { color: #FF6900; filter: drop-shadow(1px 1px 2px #FF6900); }`.
3. In `main/public/src/faceit-auth.js` inside `renderLoggedIn(data)` (around lines 167-172), resolve `const teamId = team.team_id || (data.esea && data.esea.teamId);`. When `teamId` is truthy, create `teamName` as `el("a", "sso-team-name")`, set `teamName.href = "/" + encodeURIComponent(teamId);`, and attach a `click` listener calling `e.stopPropagation()` so clicking the link navigates to the team's Cipher route (`/<team_id>`) without toggling the `<details>` dropdown. When `teamId` is missing, fall back to `el("div", "sso-team-name")`. Keep `teamName.textContent = team.name || "ESEA Team";`.

## Constraints
- Use the Cipher app route (`/<team_id>`), never FACEIT's external `faceit_url` for the team link.
- Keep `<details class="sso-team">` and `<summary class="sso-team-head">` toggling intact when clicking elsewhere in the summary header.
- Do not edit any other files or add dependencies.

## Acceptance check
`cd main && npm run build`
