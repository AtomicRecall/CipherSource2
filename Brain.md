# Brain (read first; keep short)

Cipher Source 2 (CS2) is a Next.js (App Router, Next 16, React 19, TypeScript, Tailwind v4, HeroUI v2, Nivo, ApexCharts, AG Grid) web app for viewing Counter-Strike 2 team profiles, stats, rosters and match info from the FACEIT API, plus static HTML search pages (`public/home.html`, `search.html`, `top20.html`) with plain JS in `public/src/`. The actual app lives in `main/` (repo root only holds `README.md`); run it from `main/` with `npm install`, then `npm run dev` (http://localhost:3000) or `npm run build && npm start`.

## File map
- `README.md` – project overview, tech stack, file structure notes
- `main/package.json` – scripts (dev/build/start/lint) and dependencies
- `main/next.config.js` – `typescript.ignoreBuildErrors: true`, rewrites `/home`,`/search`,`/top20` → static HTML, redirects `/search/:input` → `/search?input=:input`
- `main/app/page.tsx` – redirects `/` to `/home`
- `main/app/[team_id]/page.tsx` – dynamic team route; match-ID-shaped ids redirect to `/search/<id>`; renders `<CreateTeamProfile/>` + `returnButton`
- `main/app/api/auth/faceit/**` – Steam/FACEIT OAuth route handlers (`logout/route.ts` clears `faceit_session` cookie)
- `main/app/layout.tsx`, `error.tsx`, `providers.tsx` – root layout, error boundary, providers
- `main/components/CreateTeamProfile.tsx` – large client component; fetches team profile, renders rosters/season tabs (also does direct DOM manipulation)
- `main/components/CreateStatsPage.tsx`, `CreateBarGraph.tsx`, `CreateIcicleGraph.tsx` – stats and chart views
- `main/components/CreateMatchNavbar.tsx`, `AddSeasonToNavBar.tsx`, `CalculateStatsForNavBar.tsx` – match navbar / season handling
- `main/components/Fetch*.js` – API clients (Profile, GameStats, LatestUsername, UpcomingMatches, VetoInformation)
- `main/components/Flag.tsx`, `ProfileCard.tsx`, `SearchText.tsx`, `RosterSkeleton.tsx`, `StatsSkeleton.tsx`, `matchNavbarSkeleton.tsx`, `returnButton.tsx` – UI helpers/skeletons
- `main/config/api-keys.ts` – `getFaceitHeaders()` with hardcoded FACEIT key (Bearer auth)
- `main/config/fonts.ts`, `site.ts` – fonts and site config
- `main/public/*.html` – static search / top20 pages; `main/public/src/*.js|css` – their JS (`searchLogic.js`, `version-config.js` version string) and styles
- `main/public/images/` – logos (`S30`–`S58` season logos, etc.)
- `main/styles/globals.css`, `main/types/index.ts` – global styles, shared TS types

## Commands
Run inside `main/` (repo root has no package.json):
- `npm install`
- `npm run dev` (next dev --turbopack)
- `npm run build` (next build)
- `npm start` (next start)
- `npm run lint` (eslint --fix)
- No test suite exists. `main/node_modules` is not installed in this checkout (needs `npm install` before building).

## Rules
- All app code lives under `main/`; root-level files are only docs/brain files.
- TypeScript build errors are ignored by `next.config.js` (ignoreBuildErrors: true) — still keep types clean.
- API keys are hardcoded in `main/config/api-keys.ts` and static `public/src` JS (known, do not leak/rotate casually).
- Many components are `"use client"` and some mix direct DOM manipulation (`document.getElementById`, `createElement`) with React — preserve existing element ids/classes when editing.
- Season assets are `images/S<n>logo.png`; current season constant `thisSeason = 59` in `CreateTeamProfile.tsx`; version strings are also in `public/src/version-config.js`.
- Don't add new dependencies unless necessary; Tailwind v4 via `@tailwindcss/postcss`.

## Recent changes
(local model: append one line per completed task here)
- Empty-season roster fallback: added `useDefaultRoster` state to `main/components/CreateTeamProfile.tsx`; when a season's `PlayedPlayers` is empty, skip `addRosterForSeason` and keep the default `#FartSniffer` FACEIT roster card permanently expanded (hover/toggle/chevron disabled) instead of rendering an empty season roster card; build passes.
- Removed Season Search debug panel, `seasonSearchInfo` state/log setters, and active-season console.logs from `main/components/CreateTeamProfile.tsx` and `main/components/FetchProfile.js`; build passes.
- One loading state while newest played season is found: `main/components/CreateTeamProfile.tsx` — added `isFindingSeason` state + `isSeasonPending` flag, auto-select effect clears it when done / when already selected, dropdown button shows spinner while pending, `MatchNavbarSkeleton` and `CreateStatsPage` loading reflect `isSeasonPending`; build passes.
- Stretched team info column with season search log: first column inside `mt-2 flex` now uses `w-70 flex-shrink-0 flex flex-col self-stretch`; added `seasonSearchInfo` state; auto-select effect logs each checked season/division (finished match found vs none) plus skipped seasons and the season-60 fallback; new `Team Info` / `Season Search` panel (`flex-1 rounded-lg border bg-cumground`) appended to the first column showing team details and the search diagnostics; build passes.
- `thisSeason` auto-select by played matches: `teamPlayedMatchInSeason` helper added to `main/components/FetchVetoInformation.js`; `CreateTeamProfile.tsx` default `thisSeason` set to 60 and auto-select effect now scans seasons descending from 60 for finished non-bye matches, selecting the first with matches or falling back to season 60 standings.
- Added `main/public/images/S60logo.png` (round "60" badge cropped from the user's Season 60 banner).
- Setup: created Brain.md, STATE.md, CLAUDE.md.
- FACEIT login: origin-aware OAuth, plain white result page with FACEIT name + ESEA League check, wired login buttons.
- FACEIT login: production diagnostics (status endpoint, white error pages, origin/timeout hardening).
- FACEIT login: fixed authorize URL (accounts.faceit.com/accounts), PKCE S256 + state cookies, Basic-auth token exchange, link fallback on login button.
- FACEIT login: added `redirect_popup=true` to authorize URL params (FACEIT requires it to redirect the opened page).
- SSO card: plan handed off to show logged-in player summary + ESEA team roster from `/api/auth/faceit/me`.
- SSO card: implemented logged-in player + team/roster display (faceit-auth.ts getPlayerSummary/getTeamWithRoster, me route returns player+team, faceit-auth.js renders into #sso-profile, HTML + CSS container/styles).
- SSO card: hide old login UI when logged in and add Log out button clearing `faceit_session` cookie (`logout/route.ts`, `faceit-auth.js` renderLoggedIn/renderLoggedOut/logoutFaceit, `front-end-styling.css` `.sso-logout-btn`).
- SSO card fix: country flags via `countryCodeToFlag` offset (`public/src/faceit-auth.js`), enriched profile with real avatar/elo from `/data/v4/players/{id}` in me route (`app/api/auth/faceit/me/route.ts`), `getPlayerSummary` uses `avatar`/`picture` and `faceit_elo` (`lib/faceit-auth.ts`), logout button width `calc(100% - 40px)` + drop shadow (`public/src/front-end-styling.css`).
- SSO card: level badges for player + roster members, roster ELO + badge via `getTeamWithRoster` fetching `/data/v4/players/{id}` in `main/lib/faceit-auth.ts`), removed ESEA box and Region row, new `.sso-level`/`.sso-member-stats`/`.sso-member-elo` CSS.
- SSO team block: made `.sso-team` a `<details>`/`<summary>` dropdown with season label + `S<N>logo.png` logo in the header (`main/public/src/faceit-auth.js` `renderLoggedIn`), added dropdown + season CSS (`main/public/src/front-end-styling.css`).
- "Remember me" cookie lifetime: `startFaceitLogin` appends `?remember=` flag (`main/public/src/faceit-auth.js`); `/api/auth/faceit` sets `faceit_remember` cookie (`route.ts`); callback reads `faceit_remember` to set `faceit_session` Max-Age (30 days vs session) (`callback/route.ts`), logout clears it.
- ESEA Season 60: bumped `ESEA_CURRENT_SEASON` to 60 in `main/lib/faceit-auth.ts`, `main/app/api/auth/faceit/me/route.ts` fallback, and `main/components/CreateTeamProfile.tsx` (`thisSeason`); team page now auto-selects the newest season ≤ 60 that has standings.
- SSO team header: removed the `"ESEA Season <n>"` `<span>` label from `renderLoggedIn` in `main/public/src/faceit-auth.js`; only the season logo remains (with `title` set), `seasonBox`/`seasonLogo` kept intact.
- SSO team card style: `.sso-team` background → `rgba(0,0,0,0.37)`; `.sso-team-name` hover drop shadow + visited color; team name links to `/.<team_id>` Cipher route with `stopPropagation` (main/public/src/front-end-styling.css, faceit-auth.js); build passes.
- SSO card: added two-week upcoming match calendar (`formatDateKey`/`renderMatchCalendar` in `main/public/src/faceit-auth.js`, rendered after `teamBlock`; `.sso-calendar*` styles appended to `main/public/src/front-end-styling.css`); build passes.
- Exclude 0-0 seasons from season choosing pool: added `standingHasRecord`/`seasonGroupHasRecord`/`seasonHasRecord` helpers; auto-select pool and 0-0 group iteration filtered, 0-0 seasons excluded from search log, dropdown groups/divisions filtered out in `main/components/CreateTeamProfile.tsx`; build passes.
- SSO card: flag beside bold larger nickname in `.sso-name-wrap` next to `.sso-nickname`, removed `Player ID` stat row (`main/public/src/faceit-auth.js`, `main/public/src/front-end-styling.css`); build passes.
- Default team-page season 59 & S59 logo: changed `thisSeason` to `59` in `main/components/CreateTeamProfile.tsx` and generated `main/public/images/S59logo.png` by cutting out the round "59" badge from the Season 59 banner.
- Collapsible FACEIT active roster drawer: `#FartSniffer` in `main/components/CreateTeamProfile.tsx` is now a left-to-right collapsible drawer (FACEIT trigger button + grid body) that stays open until a season finishes loading, then collapses to a left-side trigger expanding right on hover/click; removed duplicate `id="FartSniffer"` on the stats wrapper (#FartSniffer).
- Moved the Team Info / Season Search panel out of the misplaced season dropdown button block in `main/components/CreateTeamProfile.tsx` into the stretched first column of the `mt-2 flex` match section, restoring the season dropdown button; build passes.
- SSO team header: show ESEA division — added `division: string | null` to `EseaResult`, computed from `season_standings` in `checkEseaLeague` (`main/lib/faceit-auth.ts`), `division: null` in all failure returns + me-route catch fallback, rendered as `.sso-team-division` pill after the team name in `renderLoggedIn` (`main/public/src/faceit-auth.js`) with CSS in `front-end-styling.css`; build passes. (Note: acceptance-check findstr needs backslash paths on Windows.)
- Icicle graph labels: replaced Nivo's overflowing `labels` layer with a clipped custom SVG labels layer in `main/components/CreateIcicleGraph.tsx`; added `fitIcicleLabel` helper (scales font, rotates -90 in tall narrow boxes, ellipsis truncation), `clipPrefix` via `useId`, `clippedLabelsLayer` clipping each label to `node.rect` with dark backdrop pill + white outlined text, set `enableLabels={false}` + `layers={icicleLayers}`, fixed `theme.labels.text` drop shadow; build passes.
- Icicle backgrounds + Bans vs Picks theme: removed SVG `<pattern>` fills + `imageTint` overlay from `main/components/CreateIcicleGraph.tsx` `mapImagesLayer` (kept `preserveAspectRatio="xMidYMid slice"` image + node accent border), removed outer wrapper colored border and moved the border onto the top tag bar (`border` + `borderLeft` + `borderRadius: 8`); removed colored card border classes from the 6 icicle card containers in `main/components/CreateStatsPage.tsx` (kept `Pick Rate`/`Ban Rate` pill badges and titles); build passes.
- Removed graph titles and Pick Rate / Ban Rate badge chips above all 6 icicle graphs (BO1+BO3 Picks/Bans, BO1 Picks/Bans, BO3 Picks/Bans) in `main/components/CreateStatsPage.tsx`; kept outer cards, big headings, bar charts, `CreateIcicleGraph` props and top tag bars; build passes.
- Saved Teams on SSO card + search `+` buttons: `main/public/src/faceit-auth.js` adds `currentFaceitData`, localStorage saved-teams helpers scoped by FACEIT `player_id`, `renderSavedTeamsSection()` (`.sso-saved-teams` list under `#sso-profile`), `window.CipherSavedTeams` API, wired into `renderLoggedIn`/`renderLoggedOut`; `main/public/src/searchLogic.js` adds `wireSaveTeamButton` and wires it to the `ClickSearch` result `+` button; `main/public/src/RAMENISEVENMORESTUPID.js` wires `wireSaveTeamButton` in `processTeamData` (guarded); `main/public/src/front-end-styling.css` appends `.sso-saved-*` and `.addtodatabase.is-saved` styles; logged-out `+` prompts login via `showSSOOverlay`; build passes.
- Saved team card hover/focus: `renderSavedTeamsSection()` now wraps avatar + name inside `<a class="sso-saved-name">` via a new `span.sso-saved-label`; avatar is a child of `a` not `row`; CSS `.sso-saved-name` got link card styles (border/bg/transition), `:hover`/`:focus-visible` reveal orange bg/border/shadow/slide + avatar scale + orange label, `:active` scales down; `.sso-saved-remove` keeps `align-self: center`; build passes.
- More legible Maps Played graph: `main/components/CreateBarGraph.tsx` — `MyBarCanvas` sorts `processedData` ascending by total (most played on top), `country` becomes `` `${processedName} (${total}) · ${winRate}%` `` (MOST/LEAST `split(" (")[0]` kept), ticks reduced to ~10 integer steps via `step = Math.max(1, Math.ceil(maxTotal / 10))`, `chartHeight = Math.max(160, data.length * 44 + 40)`, wrapper `height: 300px` removed with "Maps Played" `h3` moved above a `chartHeight` div and MOST/LEAST `h3` given `mt-2`, `ResponsiveBar` set `colors={["#15803d", "#b91c1c"]}`, `padding={0.2}`, `margin={{ top: 4, right: 20, bottom: 30, left: 160 }}`, `labelSkipWidth={28}`, label simplified to `${value}W`/`${value}L`, theme `text.fontSize` and `labels.text.fontSize` set to 15 and `grid.line.strokeOpacity` to 0.15; build passes.
- Maps Played rows with map pictures: `main/components/CreateIcicleGraph.tsx` exports `getImageForKey`; `main/components/CreateBarGraph.tsx` `MyBarCanvas` drops the Nivo `ResponsiveBar` chart and the "Maps Played" title, imports `getImageForKey`, renders MOST PLAYED / LEAST PLAYED as map-picture tags at top via a `mapTag` helper, then per-map rows (map picture with colored left border + name overlay, green win / red loss bars scaled to `maxTotal`, win rate + played count stats); `No data available!` fallback kept; build passes.
- Picks and bans in the map rows: `main/components/CreateBarGraph.tsx` `MyBarCanvas` takes `picks`, `bans`, `firstBans`, `matchCount` props; includes unplayed maps from picks/bans via `allMaps`/`countFor`/`rate`; adds `picked`/`banned`/`firstBanned` fields and sorts `a.total - b.total || b.banned - a.banned`; MOST/LEAST PLAYED loop skips `total === 0`; adds `topBy` helper and MOST PICKED / MOST BANNED picture tags; each row shows pick % / ban % / first ban count and `—` WR when unplayed; `main/components/CreateStatsPage.tsx` wires `picks`/`bans`/`firstBans`/`matchCount` on all three `<MyBarCanvas>` usages (combined `Picks`/`Banned`/`FirstBan`/`bo1s.length + bo3s.length`, BO1 `bo1Pick`/`bo1Banned`/`bo1FirstBan`/`bo1s.length`, BO3 `BO3Picked`/`BO3Banned`/`bo3FirstBan`/`bo3s.length`); build passes.
