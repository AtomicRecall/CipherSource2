# PLAN: Fall back to non-collapsible FACEIT active roster when a season has no players

## Goal
When a selected season's `PlayedPlayers` list is empty (no players found from match data), do not render an empty season roster card; instead rely on the existing default FACEIT active roster card (`#FartSniffer`) for the roster display and keep that card permanently expanded (not collapsible) while this fallback is active.

## Files
- main/components/CreateTeamProfile.tsx (edit: add fallback state, skip empty season roster, disable `#FartSniffer` collapse/toggle in fallback mode)
- Brain.md (edit: append one line under `## Recent changes`)
- STATE.md (edit: append one line under `## Done log`; leave `Current task:` line alone)

## Steps
1. In `main/components/CreateTeamProfile.tsx`, near the existing roster drawer state (lines 242–246), add:
   ```tsx
   const [useDefaultRoster, setUseDefaultRoster] = useState(false);
   ```
   and change `isRosterOpen` (line 246) to:
   ```tsx
   const isRosterOpen =
     useDefaultRoster || !hasLoadedSeason || isRosterPinned || isRosterHovered;
   ```

2. In the season-loading code around line 716 (after `PlayedPlayers` is built), replace:
   ```tsx
   addRosterForSeason(PlayedPlayers, season.season_number);
   ```
   with:
   ```tsx
   if (PlayedPlayers.length === 0) {
     setUseDefaultRoster(true);
   } else {
     setUseDefaultRoster(false);
     addRosterForSeason(PlayedPlayers, season.season_number);
   }
   ```
   so an empty season does not create an empty `roster-<season>` card and instead activates the default FACEIT roster fallback.

3. In the `useEffect` around lines 442–451, when `selectedKeys.size === 0` also call `setUseDefaultRoster(false);` alongside the other resets.

4. In the `#FartSniffer` `<Card>` JSX (lines 1247–1295), make the drawer non-collapsible and non-interactive when `useDefaultRoster` is true:
   - `onMouseEnter`: only open on hover when `hasLoadedSeason && !hoverBlocked && !useDefaultRoster`.
   - `onMouseLeave`: return early / do nothing when `useDefaultRoster` is true (do not set hover/pin state).
   - Trigger `<button>`: in `onClick`, return early if `!hasLoadedSeason || useDefaultRoster`; add `cursor-default` instead of `cursor-pointer` (and no hover bg) when `useDefaultRoster`; also add `disabled={useDefaultRoster}`.
   - Toggle chevron `<svg>`: render only when `hasLoadedSeason && !useDefaultRoster`.
   - Keep the drawer's grid wrapper using `isRosterOpen` (which is now always true in fallback mode); no other markup/classes change.

5. Append a short line to `Brain.md` under `## Recent changes` and to `STATE.md` under `## Done log` describing the empty-season roster fallback to `#FartSniffer` being non-collapsible. Do not change any other lines in those files, especially `Current task:` in STATE.md.

## Constraints
- Do not change `addRosterForSeason`, `removeRosterForSeason`, `sortRostersBySeason`, match loading logic, `thisSeason` logic, or the active roster member rendering/content.
- Do not touch any other JSX, CSS, API helpers, or dependencies.
- Keep TypeScript clean even though `ignoreBuildErrors` is true.

## Acceptance check
`cd main && npm run build`
