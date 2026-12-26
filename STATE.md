# State

Built: Next.js app in `main/` (team profile viewer, stats/charts, match navbar, FACEIT auth route handlers) and static search pages in `main/public/` (home.html, search.html, top20.html). README documents stack and flow (Next 16/React 19 claim vs package.json `next ^16.0.7`, `react ^19.2.1`).

In progress: uncommitted modification in `main/components/CreateTeamProfile.tsx` (git status: `M main/components/CreateTeamProfile.tsx`), continued fixes from recent commits (team empire / team a/b fixes, visibility fixes, icicle graph size). Version strings differ: package.json `2.8.5`, `public/src/version-config.js` `CS2 Alpha 2.9.0`, latest commit "Cipher Alpha 2.9.5".

Notes: `main/node_modules` installed; `npm run build` passes. No tests.

Current task: none.

## Done log
(local model: append finished tasks)
- Saved Teams on SSO card + search-result "+" buttons: `main/public/src/faceit-auth.js` adds `currentFaceitData`, localStorage saved-teams helpers scoped by FACEIT `player_id`, `renderSavedTeamsSection()` (`.sso-saved-teams` under `#sso-profile`), `window.CipherSavedTeams` API, wired into `renderLoggedIn`/`renderLoggedOut`; `main/public/src/searchLogic.js` adds `wireSaveTeamButton` wired to `ClickSearch` result `+` button; `main/public/src/RAMENISEVENMORESTUPID.js` wires it in `processTeamData` (guarded); `main/public/src/front-end-styling.css` appends `.sso-saved-*` and `.addtodatabase.is-saved` styles; logged-out `+` prompts login; build passes.
- SSO card: added two-week upcoming match calendar (`formatDateKey`/`renderMatchCalendar` in `main/public/src/faceit-auth.js`, rendered after `teamBlock`; `.sso-calendar*` styles in `main/public/src/front-end-styling.css`); build passes.
- SSO card: flag beside bold larger nickname in `.sso-name-wrap` next to `.sso-nickname`, removed `Player ID` stat row (`main/public/src/faceit-auth.js`, `main/public/src/front-end-styling.css`); build passes.
- Setup: created Brain.md, STATE.md, CLAUDE.md.
- FACEIT login integration: white result page showing nickname + ESEA status.
- FACEIT login production diagnostics for cipher.onl testing.
- FACEIT login OAuth fix: correct authorize endpoint, PKCE/state, Basic token exchange, anchor login link.
- SSO card: logged-in player summary + ESEA team/roster displayed in `.sso-card` via `/api/auth/faceit/me` (done; build passes).
- SSO card: hide old login UI when logged in + Log out button clearing `faceit_session` cookie (done; build passes).
- SSO card fix: avatar, country flags, real ELO, logout button width (done; build passes).
- SSO card: level badges for player + roster members, roster ELO, removed ESEA box/Region row, logout btn narrower + drop shadow (done; build passes).
- SSO team block: `.sso-team` becomes `<details>`/`<summary>` dropdown with season label + `S<N>logo.png` logo in header; done; build passes.
- SSO card: loading state ("Loading your account..." + spinner) while `/api/auth/faceit/me` pending; login UI restored on miss/failure; done; build passes.
- "Remember me" cookie lifetime: `startFaceitLogin` appends `?remember=` flag; `/api/auth/faceit` sets `faceit_remember` cookie; callback reads `faceit_remember` to set `faceit_session` Max-Age (30 days vs session); logout clears it; done; build passes.
- ESEA Season 60: `ESEA_CURRENT_SEASON` → 60 in `main/lib/faceit-auth.ts`, me route fallback, and `CreateTeamProfile.tsx` (`thisSeason`); team page auto-selects newest season ≤ 60 with standings; build passes.
- Remove ESEA Season text from SSO team header: deleted `seasonLabel` span from `renderLoggedIn` in `main/public/src/faceit-auth.js`; kept `seasonBox`/`seasonLogo`, added `seasonLogo.title`; build passes.
- SSO team card style: `.sso-team` background `rgba(0,0,0,0.37)`; `.sso-team-name` hover drop shadow + visited color; team name links to `/.<team_id>` Cipher route with `stopPropagation` (main/public/src/front-end-styling.css, faceit-auth.js); build passes.
- Collapsible FACEIT active roster drawer (#FartSniffer): drawer state/effect + trigger button + grid body in `main/components/CreateTeamProfile.tsx`; duplicate `id="FartSniffer"` removed; build passes.
- `.menu` home button clickable on team pages: `z-index: 20` added to `.menu` in `main/public/src/returnButton.css`; full-width `SearchText` overlay made `pointer-events-none` with `pointer-events-auto` wrapper around `<SearchText />` in `main/components/CreateTeamProfile.tsx` (~line 747); build passes.
- `thisSeason` auto-select by played matches: `teamPlayedMatchInSeason` added to `main/components/FetchVetoInformation.js`; `CreateTeamProfile.tsx` default `thisSeason` → 60; auto-select effect scans seasons descending from 60 for finished non-bye matches and selects the first with matches, falling back to season 60 standings.
- Empty-season roster fallback: added `useDefaultRoster` state to `main/components/CreateTeamProfile.tsx`; when a season's `PlayedPlayers` is empty, skip `addRosterForSeason` and keep the default `#FartSniffer` FACEIT roster card permanently expanded (hover/toggle/chevron disabled) instead of rendering an empty season roster card; build passes.
- Stretched team info column with season search log: first column in `main/components/CreateTeamProfile.tsx` now stretches with `w-70 flex-shrink-0 flex flex-col self-stretch`; added `seasonSearchInfo` state logged during the auto-select effect (each checked season/division, skipped seasons, season-60 fallback); added `Team Info` + `Season Search` panel (`flex-1 rounded-lg border bg-cumground`) to the first column; build passes.
- Moved Team Info / Season Search panel out of the season dropdown button into the stretched first column of the `mt-2 flex` match section in `main/components/CreateTeamProfile.tsx`, restoring the season dropdown button; build passes.
- SSO team header: show ESEA division — `division: string | null` added to `EseaResult`, computed from `season_standings` in `checkEseaLeague` (`main/lib/faceit-auth.ts`), `division: null` in all failure returns + me-route catch fallback, rendered as `.sso-team-division` pill after the team name in `renderLoggedIn` (`main/public/src/faceit-auth.js`) with CSS in `front-end-styling.css`; build passes.
- Icicle graph labels: `main/components/CreateIcicleGraph.tsx` — added `useId` import + `fitIcicleLabel` helper (scales font to fit, rotates -90 in tall narrow boxes, ellipsis truncation), `clipPrefix`, clipped custom SVG `clippedLabelsLayer` clipping each label to `node.rect` with dark backdrop pill + white outlined/stroked text, set `enableLabels={false}` + `layers={icicleLayers}`, fixed `theme.labels.text` (filter none, fill #ffffff, fontSize 14); build passes.
- Remove colored frames/overlays from icicle graphs: `main/components/CreateIcicleGraph.tsx` — dropped `imageTint` from themeColors, removed the tint `<rect>` overlay in `mapImagesLayer` (kept sliced image + node accent border), removed outer wrapper colored border and moved border onto the top tag bar (`border` + `borderLeft accent` + `borderRadius: 8`); `main/components/CreateStatsPage.tsx` — removed colored border classes from all 6 icicle card containers (kept pill badges/titles); build passes.
- Removed graph titles + Pick Rate / Ban Rate badge chips above all 6 icicle graphs (BO1+BO3 Picks/Bans, BO1 Picks/Bans, BO3 Picks/Bans) in `main/components/CreateStatsPage.tsx`; kept outer cards, big headings, bar charts, `CreateIcicleGraph` props and top tag bars; build passes.
- Saved team card hover/focus: `renderSavedTeamsSection()` wraps avatar + name inside `<a class="sso-saved-name">` via `span.sso-saved-label`; avatar is a child of `a`; `.sso-saved-name` got link card styles with `:hover`/`:focus-visible` orange bg/border/shadow/slide + avatar scale + orange label, `:active` scale down, `:visited` white; `.sso-saved-remove` keeps `align-self: center`; build passes.
- Exclude 0-0 seasons from season choosing pool: added `standingHasRecord`/`seasonGroupHasRecord`/`seasonHasRecord` helpers; auto-select pool and 0-0 group iteration filtered, 0-0 seasons excluded from search log, dropdown groups/divisions filtered out in `main/components/CreateTeamProfile.tsx`; build passes.
- Removed Season Search debug panel, `seasonSearchInfo` state/log setters, and active-season console.logs from `main/components/CreateTeamProfile.tsx` and `main/components/FetchProfile.js`; build passes.
