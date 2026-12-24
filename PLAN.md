# PLAN: Show logged-in FACEIT player, team and roster in the SSO card

## Goal
When a visitor is logged in via FACEIT, the existing `.sso-card` (on home/search/top20 pages) should show the player's relevant FACEIT details (avatar, nickname, country, ELO/skill level/region, ESEA status) plus the ESEA team they play on and that team's roster of players, instead of only the login button.

## Files
- main/lib/faceit-auth.ts  (edit)
- main/app/api/auth/faceit/me/route.ts  (edit)
- main/public/src/faceit-auth.js  (edit)
- main/public/home.html, main/public/search.html, main/public/top20.html  (edit: add empty container in `.sso-card`)
- main/public/src/front-end-styling.css  (edit: styles for the profile/team/roster block and wider card when logged in)

## Steps
1. `main/lib/faceit-auth.ts`:
   - Extend `EseaResult` type with `teamId: string | null;` and return `teamId: team?.team_id || null` in every branch of `checkEseaLeague` (also `teamId: teamId || null` in the active-league return).
   - Add `export function getPlayerSummary(profile: any)` that returns `{ player_id, nickname, avatar, country, faceit_url, elo, skill_level, region }` taking ELO/skill_level/region from `profile?.games?.cs2` (fallback to first game in `profile?.games` or `null`).
   - Add `export async function getTeamWithRoster(teamId: string)` that fetches `https://open.faceit.com/data/v4/teams/${encodeURIComponent(teamId)}` with `getFaceitHeaders()` and `cache: "no-store"`, catches errors and returns `null` on failure, otherwise returns `{ team_id, name, avatar, members }` where `members` is mapped from `json.members` to `{ player_id, nickname, avatar, country, membership }`.
2. `main/app/api/auth/faceit/me/route.ts`: after `checkEseaLeague(profile)`, call `getTeamWithRoster(esea.teamId)` when `esea.teamId` exists (else `team = null`), and return JSON `{ loggedIn: true, player: getPlayerSummary(profile), esea, team }` (keep `Cache-Control: no-store`; keep `profile` out of the response if it contains nothing sensitive — it is already sent today so keeping `profile` is fine).
3. `main/public/src/faceit-auth.js`:
   - On script load call `loadFaceitAccount()` which `fetch("/api/auth/faceit/me", { credentials: "same-origin", cache: "no-store" })`; on non-401 with `loggedIn: true` render the account into `#sso-profile` (created if missing inside `.sso-card`), hide `#faceitLoginLink` and `#sso-desc`/`.remember`, and set `#sso-title` to `Your FACEIT Account`. On 401 keep the existing login UI unchanged. Wrap in try/catch so failures leave the login UI usable.
   - Render with `textContent` / DOM creation (no user-supplied HTML injection): avatar `<img>` (`player.avatar`), nickname, flag emoji from country code (existing `countryCodeToFlag` in RAMENISSTUPID.js may not be loaded on every page — define a local fallback), player_id, ELO / skill level / region when present, ESEA line ("Plays in ESEA League: Yes/No", note, season 58, team name). If `team`: heading with team avatar + team name and a list of members showing each member's avatar, nickname, country flag and membership badge. If no team, show "No active ESEA League team found".
   - Add class `sso-logged-in` to `#sso-overlay` when rendered.
   - Keep `startFaceitLogin` / `bindFaceitLogin` working; make sure clicking the avatar/nickname could link to `player.faceit_url` (open in new tab, rel noopener).
4. `main/public/home.html`, `search.html`, `top20.html`: inside `<div class="sso-card">` add `<div id="sso-profile" class="sso-profile" style="display:none;"></div>` right before the `.sso-close` button; keep all existing ids/classes.
5. `main/public/src/front-end-styling.css`: add styles for `.sso-overlay.sso-overlay-active.sso-logged-in { max-width: 520px; width: 92%; align-items: flex-start; overflow-y: auto; max-height: 90vh; }`, `.sso-profile` (visible grid, text-align left, color #fff, font sizes, gap), `.sso-player-head` (avatar 56px round + name/country), `.sso-stat-row` (muted label + value), `.sso-team` block with team avatar/name and `.sso-roster` list (each row avatar 28px, nickname, flag, membership badge), scrollable if long. Keep existing `.sso-card` styles working when logged out.

## Constraints
- No new dependencies; no changes to OAuth flow, cookies or `redirect_popup`.
- Preserve all existing element ids/classes in the HTML pages; pages are static files in `main/public`, not React.
- Use existing `getFaceitHeaders()` from `main/config/api-keys.ts`; do not print or expose the key.
- Escape/DOM-build all API strings in `faceit-auth.js`; never use `innerHTML` with API data.

## Acceptance check
`cd main && npm run build`
