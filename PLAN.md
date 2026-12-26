# PLAN: One loading state while the newest played season is found

## Goal
On first load of a team profile, show only loading UI from the moment the profile arrives until the newest played season is selected and loaded. No "Choose ESEA Season" text or placeholder card during the search.

## Files
- main/components/CreateTeamProfile.tsx  (edit: new state, auto-select effect, three render spots)

## Steps
1. Next to `const [navLoading, setNavLoading] = useState(false);` (~line 247), add `const [isFindingSeason, setIsFindingSeason] = useState(true);` and, on a line after all the `useState` declarations near it, `const isSeasonPending = isFindingSeason && selectedKeys.size === 0;`.
2. In the "Auto-select thisSeason" `useEffect` (~line 352), split the first `if`: keep `if (!data?.leagues?.[0]?.league_seasons_info) return;`, then add `if (selectedKeys.size !== 0) { setIsFindingSeason(false); return; }`.
3. In the same effect, at the end of the async IIFE, after the whole `if (foundSeason) { ... } else { ... }` block (~line 449), add `setIsFindingSeason(false);`. Do not add an `await` between the `trySelectSeasonAndDivision` calls and this line.
4. In the season dropdown `Button` (~line 965), replace the `"Choose ESEA Season"` fallback with: `isSeasonPending ? (<svg className="animate-spin h-5 w-5 text-white" ...>) : ("Choose ESEA Season")`. Copy the `<svg>` with its `circle` and `path` from the spinner in the same button (~lines 937-956) and add `aria-label="Loading season"` to it.
5. At ~line 1416, change `{navLoading ? (` to `{navLoading || isSeasonPending ? (` so `MatchNavbarSkeleton` shows during the search.
6. On `<CreateStatsPage>` (~line 1462), change to `isLoading={navLoading || isSeasonPending}` and `needsPlaceholder={needsPlaceholder && !isSeasonPending}`.

## Constraints
- Only edit main/components/CreateTeamProfile.tsx.
- Do not change the season search order, `teamPlayedMatchInSeason`, `handleSelectionChange`, or any element ids/classes.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
