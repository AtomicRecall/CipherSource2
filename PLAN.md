# PLAN: Add two-week upcoming match calendar to SSO card

## Goal
Add a compact two-week (this week + next week, Sunday–Saturday) upcoming match calendar to the logged-in SSO card in `main/public/src/faceit-auth.js` and style it in `main/public/src/front-end-styling.css`, structured so future match entries can render clickable opponent links to `/<opponentId>`.

## Files
- `main/public/src/faceit-auth.js` (edit: add date/calendar helpers and render the calendar in `renderLoggedIn` after `teamBlock` around lines 242-252)
- `main/public/src/front-end-styling.css` (edit: append `.sso-calendar*` styles at the end of the file after `.sso-spinner` / `@keyframes sso-spin`)

## Steps
1. In `main/public/src/faceit-auth.js`, add helper `formatDateKey(d)` returning `YYYY-MM-DD` from local `d.getFullYear()`, `d.getMonth() + 1`, `d.getDate()` (zero-padded to 2 digits), and helper `renderMatchCalendar(matches)` that:
   - Computes `todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())` and `startOfWeek = new Date(todayStart.getFullYear(), todayStart.getMonth(), todayStart.getDate() - todayStart.getDay())`, then builds a 14-day array (`i = 0..13`) covering this week and next week.
   - Maps any entries in `matches || []` by date key (if `typeof match.date === "string"` matches `/^\d{4}-\d{2}-\d{2}$/`, use `match.date` directly; otherwise parse `new Date(match.date)` and use `formatDateKey` if valid).
   - Builds `div.sso-calendar` containing:
     - `div.sso-calendar-head` with `div.sso-calendar-title` (`"Next Match"`) and `div.sso-calendar-range` showing `days[0]` – `days[13]` formatted with `{ month: "short", day: "numeric" }`.
     - `div.sso-calendar-weekdays` with 7 `div` labels: `["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]`.
     - `div.sso-calendar-grid` with 14 `div.sso-calendar-day` cells: set `cell.dataset.date = key`, add `"is-today"` if `key === todayKey` or `"is-past"` if `d.getTime() < todayStart.getTime()`, append `span.sso-calendar-num` (`d.getDate() === 1` formatted `{ month: "short", day: "numeric" }`, otherwise `String(d.getDate())`), and for any matches on `key`, render `<a class="sso-calendar-match">` linking to `"/" + encodeURIComponent(oppId)` (or `<span class="sso-calendar-match">` if no `oppId` on `opponentId || opponent_id || team_id`) with `"vs " + (m.opponentName || m.opponent_name || m.name || "Opponent")`.
     - When `matches` renders zero entries, append `div.sso-calendar-empty` with text `"No upcoming matches scheduled"`.
2. In `main/public/src/faceit-auth.js` inside `renderLoggedIn(data)` (inside `if (team)` right after `profile.appendChild(teamBlock);` around line 246), call `profile.appendChild(renderMatchCalendar((data.esea && data.esea.upcomingMatches) || []));` so the calendar appears above the Log out button.
3. In `main/public/src/front-end-styling.css`, append CSS rules for `.sso-calendar` (`padding: 10px; background: rgba(0, 0, 0, 0.37); border-radius: 8px;`), `.sso-calendar-head`, `.sso-calendar-title`, `.sso-calendar-range`, `.sso-calendar-weekdays` (7-column grid), `.sso-calendar-grid` (`display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px;`), `.sso-calendar-day` (including `min-width: 0; min-height: 48px;` and subtle border/background, `.sso-calendar-day.is-today` with `#FF6900` border/tint, `.sso-calendar-day.is-past` muted opacity), `.sso-calendar-num`, `.sso-calendar-match` (with `:hover` highlight `#FF6900` + `filter: drop-shadow(1px 1px 2px #FF6900)`), and `.sso-calendar-empty`.

## Constraints
- Do not add fake/hardcoded matches or new API requests.
- Do not alter existing `.sso-team` dropdown or roster rendering, and do not modify files outside the two listed above.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
