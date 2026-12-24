# PLAN: Place flag next to bold larger player name and remove Player ID in SSO card

## Goal
In the logged-in SSO card, position the player's country flag next to their nickname, make the nickname larger and bold (including when rendered as an `<a>` link), and remove the `Player ID` stat row.

## Files
- `main/public/src/faceit-auth.js` (edit: player header `meta`/`nameWrap` and `statRows` inside `renderLoggedIn` around lines 209-243)
- `main/public/src/front-end-styling.css` (edit: `.sso-name-wrap` and `.sso-nickname` styles around lines 729-755)

## Steps
1. In `main/public/src/faceit-auth.js` inside `renderLoggedIn(data)` (around lines 209-231), create `const nameWrap = el("div", "sso-name-wrap");`.
   - When `player.nickname` is truthy, if `player.faceit_url` is set, create `const a = el("a", "sso-nickname");` (`href`, `target = "_blank"`, `rel = "noopener"`, `textContent = player.nickname`) and append `a` to `nameWrap`; otherwise create `el("span", "sso-nickname")` and append it to `nameWrap`.
   - When `player.country` is truthy, create `const flag = el("span", "sso-flag");` with `countryCodeToFlag(player.country)` and append `flag` to `nameWrap` (not `meta`) so it sits beside the name.
   - Append `nameWrap` to `meta` if `nameWrap.childNodes.length > 0`.
2. In `main/public/src/faceit-auth.js` inside `renderLoggedIn(data)` (around lines 233-236), remove the `if (player.player_id) { statRows.appendChild(statRow("Player ID", player.player_id)); }` block so Player ID is not rendered.
3. In `main/public/src/front-end-styling.css` around lines 729-755:
   - Add `.sso-name-wrap { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }`.
   - Update `.sso-nickname` to `font-size: 1.65rem; font-weight: bold; color: #fff; text-decoration: none; line-height: 1.1;`.
   - Add `.sso-nickname:visited { color: #fff; }` above `.sso-nickname:hover`.

## Constraints
- Do not modify `main/lib/faceit-auth.ts`, `main/app/api/auth/faceit/me/route.ts`, or any calendar/team styles.
- Keep `.sso-flag` next to `.sso-nickname` inside `.sso-name-wrap`.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
