# PLAN: Implement Saved Teams on SSO card and search-result "+" buttons

## Goal
When logged in with FACEIT, show a "SAVED TEAMS" section in the SSO card that lists teams saved from search results. Clicking the existing "+" button on a search result saves that team to the logged-in user's localStorage list; saved entries link to the team page and can be removed. Clicking "+" while logged out opens the login card.

## Files
- `main/public/src/faceit-auth.js` (edit: saved-team storage/API, render saved section, sync buttons, reset on logout)
- `main/public/src/searchLogic.js` (edit: add `wireSaveTeamButton` helper, call it for the result `+` button)
- `main/public/src/RAMENISEVENMORESTUPID.js` (edit: call `wireSaveTeamButton` for the `+` button in `processTeamData`)
- `main/public/src/front-end-styling.css` (edit: styles for saved teams section and saved `+` state)

## Steps
1. In `main/public/src/faceit-auth.js`, near the top before `renderLoggedIn`, add `let currentFaceitData = null;` and helpers:
   - `savedTeamsStorageKey()` -> `"cipher_saved_teams_v1:" + ((currentFaceitData && currentFaceitData.player && currentFaceitData.player.player_id) || "guest")`
   - `loadSavedTeams()` -> `JSON.parse(localStorage.getItem(savedTeamsStorageKey()) || "[]")`, return `[]` on error/non-array, filter entries with a `team_id`
   - `persistSavedTeams(teams)` -> `localStorage.setItem(savedTeamsStorageKey(), JSON.stringify(teams))` inside try/catch
   - `normalizeSavedTeam(team)` -> `{ team_id: String(team.team_id || team.teamId || team.id || ""), name: team.name || team.team_name || "Unnamed team", avatar: team.avatar || "" }`
   - `isCipherTeamSaved(teamId)` -> compare `String(t.team_id)` against `loadSavedTeams()`
   - `promptCipherLogin()` -> if `typeof window.showSSOOverlay === "function"` call it; otherwise get `#sso-overlay`, set `style.display = "flex"`, add `sso-overlay-active`, set `aria-hidden="false"`
   - `saveCipherTeam(team)` -> if `!currentFaceitData || currentFaceitData.loggedIn !== true` call `promptCipherLogin()` and return `false`; normalize, return `false` if no `team_id`; push only if not already saved (ignore duplicates); persist; call `renderSavedTeamsSection()` and `syncSaveButtons()`; return `true`
   - `removeCipherTeam(teamId)` -> filter out matching `String(team_id)`, persist, call `renderSavedTeamsSection()` and `syncSaveButtons()`
   - `syncSaveButtons()` -> `document.querySelectorAll(".addtodatabase").forEach(...)` and call `btn._syncSaveState()` when it is a function
   - expose `window.CipherSavedTeams = { isSaved: isCipherTeamSaved, saveTeam: saveCipherTeam, removeTeam: removeCipherTeam, isLoggedIn: function () { return !!(currentFaceitData && currentFaceitData.loggedIn === true); } };`
2. In `main/public/src/faceit-auth.js`, add `renderSavedTeamsSection()`:
   - Find `#sso-profile`; reuse or create a `.sso-saved-teams` div inside it. Insert before `#sso-logout-btn` when that button exists, otherwise append to `#sso-profile`.
   - Clear the section and add a heading `div.sso-saved-title` with `textContent = "SAVED TEAMS"`.
   - If `loadSavedTeams()` is empty, append `div.sso-saved-empty` with text `"No saved teams yet. Search for a team and click + to save it."`
   - Otherwise append `ul.sso-saved-list` with one `li.sso-saved-row` per saved team: `img.sso-saved-avatar` (`src` avatar or `/images/DEFAULT.jpg`, alt team name), `a.sso-saved-name` with `href = "/" + encodeURIComponent(team_id)` and `textContent = name`, and `button.sso-saved-remove` (`type="button"`, text `"×"`, title/aria-label remove) whose click calls `removeCipherTeam(team.team_id)` with `preventDefault()`/`stopPropagation()`.
3. In `main/public/src/faceit-auth.js`, wire state into existing functions:
   - At the start of `renderLoggedIn(data)`: `currentFaceitData = data;`
   - At the start of `renderLoggedOut()`: `currentFaceitData = null;`
   - In `renderLoggedIn`, after the team/calendar/no-team block and before the logout button creation block, call `renderSavedTeamsSection()`; after the logout button block, call `syncSaveButtons()`.
4. In `main/public/src/searchLogic.js`, add global `wireSaveTeamButton(button, team)` near the top helpers:
   - Store `button.dataset.teamId = String(team_id)`.
   - Define `sync()` on `button._syncSaveState`: read `window.CipherSavedTeams`; set `is-saved` class and `textContent = "✓"` when saved (`isSaved(team_id)`), otherwise `"+"`; set `title`/`aria-label` to `"Saved to your teams"`, `"Save team"` (when `api.isLoggedIn()`), or `"Log in to save team"`.
   - Add button click listener: `preventDefault()`, `stopPropagation()`, call `window.CipherSavedTeams.saveTeam({ team_id, name: team.name || team.team_name || "", avatar: team.avatar || "" })` when present, then call `sync()`.
   - Call `sync()` immediately.
5. In `main/public/src/searchLogic.js` main `window.ClickSearch` result rendering, after creating `addtodatabasebutton` and adding `.addtodatabase`, call `wireSaveTeamButton(addtodatabasebutton, { team_id: team.team_id, name: data.name, avatar: data.avatar });`.
6. In `main/public/src/RAMENISEVENMORESTUPID.js` `processTeamData(teamData, teamId)`, after creating `addtodatabasebutton`, call `wireSaveTeamButton(addtodatabasebutton, { team_id: teamId, name: teamData.name, avatar: teamData.avatar })` guarded by `typeof wireSaveTeamButton === "function"`.
7. In `main/public/src/front-end-styling.css`, append styles matching the existing SSO card look: `.sso-saved-teams` (dark translucent card, radius 8px, padding 10px, margin-top 10px), `.sso-saved-title` (bold white, small uppercase heading), `.sso-saved-list` (no bullets, column gap, max-height ~180px with overflow-y auto), `.sso-saved-row` (flex, gap, translucent row background, radius 6px, padding), `.sso-saved-avatar` (26px round cover image), `.sso-saved-name` (white, ellipsis, orange hover), `.sso-saved-remove` (small dark square button, orange hover), `.sso-saved-empty` (muted small text), and `.addtodatabase.is-saved` (orange background with dark text/checkmark).
8. Do not modify HTML pages or the Next.js auth routes; saved teams persist client-side in localStorage scoped by FACEIT `player_id`.

## Constraints
- No new dependencies and no backend/database changes.
- Keep existing SSO card element ids/classes (`#sso-profile`, `.sso-team`, `.sso-calendar`, `#sso-logout-btn`) and existing login/logout behavior intact.
- Do not change `main/public/home.html`, `main/public/top20.html`, `main/public/search.html`, or any `main/app/api` route.
- Do not touch unrelated files.

## Acceptance check
`cd main && npm run build`
