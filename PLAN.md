# PLAN: Cancel season search and discard fetched data

## Goal
Allow the user to cancel an in-progress season search (both the initial automatic season lookup and any manually selected season load) via a Cancel button next to the season dropdown or by clicking a loading season in the dropdown, aborting in-flight fetches and deleting any partial data grabbed for that season.

## Files
- `main/components/FetchUpcomingMatches.js` (edit: accept optional `signal` and pass it to `fetch`)
- `main/components/FetchGameStats.js` (edit: accept optional `signal` and pass it to `fetch`)
- `main/components/FetchLatestUsername.js` (edit: accept optional `signal`, pass to `fetch`, rethrow `AbortError`)
- `main/components/FetchVetoInformation.js` (edit: accept optional `signal` in `ObtainVetoInfo` and `teamPlayedMatchInSeason`, abort early and clear partial `Stats`)
- `main/components/CreateTeamProfile.tsx` (edit: track `AbortController`s for auto-find and per-season loads, add cancel handlers that abort fetches and delete any grabbed data, allow unselecting a loading season to cancel it, and render a Cancel button while searching/loading)

## Steps
1. In `main/components/FetchUpcomingMatches.js`:
   - Add an optional `signal` third parameter to `fetchUpcomingMatches(teamId, champID, signal)` and pass `{ signal }` to `fetch(...)`.
   - In `catch (err)`, if `err?.name === "AbortError"`, rethrow `err` without `console.error`.
2. In `main/components/FetchGameStats.js`:
   - Add an optional `signal` fourth parameter to `fetchGameStats(matchid, seasonNum, seasonDiv, signal)` and pass `{ signal }` to `fetch(...)`.
3. In `main/components/FetchLatestUsername.js`:
   - Add an optional `signal` third parameter to `fetchLatestUsername(playerId, teamId, signal)` and pass `{ signal }` to `fetch(...)`.
   - In `catch (error)`, if `error?.name === "AbortError"`, rethrow `error` without `console.error`.
4. In `main/components/FetchVetoInformation.js`:
   - Add an optional `signal` fifth parameter to `ObtainVetoInfo(championshipID, teamID, seasonNum, seasonDiv, signal)`:
     - If `signal?.aborted`, return `[]`.
     - Pass `signal` to `fetchUpcomingMatches(teamID, championshipID, signal)`.
     - Inside the `for (const match of fart.payload.items)` loop, check `if (signal?.aborted) { Stats.length = 0; return []; }` before fetching each match, pass `signal` to `fetchGameStats(match.origin.id, seasonNum, seasonDiv, signal)`, and check `if (signal?.aborted) { Stats.length = 0; return []; }` after awaiting.
   - Add an optional `signal` third parameter to `teamPlayedMatchInSeason(championshipID, teamID, signal)`:
     - If `signal?.aborted`, return `false`.
     - Pass `signal` to `fetchUpcomingMatches(teamID, championshipID, signal)`.
     - In `catch (err)`, if `err?.name === "AbortError"`, return `false` without `console.error`.
5. In `main/components/CreateTeamProfile.tsx`:
   - Import `useRef` alongside `useEffect, useState` from `"react"`.
   - Add refs:
     - `const autoFindControllerRef = useRef<AbortController | null>(null);`
     - `const autoFindDoneRef = useRef(false);`
     - `const seasonControllersRef = useRef<Map<string, AbortController>>(new Map());`
   - Reset `autoFindDoneRef.current = false` when `user` changes, and add an unmount cleanup effect that aborts `autoFindControllerRef.current` and every controller in `seasonControllersRef.current`.
   - Update the auto-select `useEffect` (around lines 354–456):
     - Return early if `autoFindDoneRef.current` is `true` so cancelling back to 0 selected seasons does not restart auto-find.
     - Set `autoFindDoneRef.current = true`, create `const controller = new AbortController()`, store it in `autoFindControllerRef.current`, and pass `controller.signal` to `teamPlayedMatchInSeason(...)`.
     - Check `if (cancelled || controller.signal.aborted) return;` after each await and before calling `trySelectSeasonAndDivision` or `setIsFindingSeason(false)`.
     - In the effect cleanup, set `cancelled = true`, call `controller.abort()`, and clear `autoFindControllerRef.current` if it matches `controller`.
   - Add cancel helper functions:
     - `cancelAutoFind()`: sets `autoFindDoneRef.current = true`, aborts and clears `autoFindControllerRef.current`, sets `setIsFindingSeason(false)`, and sets `setneedsPlaceholder(true)` when `selectedKeys.size === 0`.
     - `cancelSeasonLoad(seasonKey: string)`:
       - Aborts and deletes the `AbortController` for `seasonKey` from `seasonControllersRef.current`.
       - Deletes `seasonKey` from `loadingSeasonKeys` and updates `setNavLoading(copy.size > 0)`.
       - Removes `seasonKey` from `selectedKeys`, updates `sessionStorage` (`sizeBeforeClick` and `lastList`) to match the remaining keys, sets `setneedsPlaceholder(true)` and `setUseDefaultRoster(false)` if no keys remain, and calls `removeRosterForSeason(seasonNum)` if no remaining selected key starts with `S${seasonNum} `.
       - Deletes any grabbed data for `seasonKey` from `TeamData` (filtering out matches where `String(eachMatch?.matchData?.seasonNum) === String(parseInt(seasonNum, 10)) && eachMatch?.matchData?.Division === division`, returning `null` if empty) and removes any matching node from `uiNode` (`node?.props?.id !== seasonKey`).
     - `handleCancelSearch()`: if `isSeasonPending`, calls `cancelAutoFind()`; also calls `cancelSeasonLoad(key)` for every key in `Array.from(loadingSeasonKeys)` and `Array.from(seasonControllersRef.current.keys())`.
   - Update `handleSelectionChange`:
     - Replace the `tryingToRemoveLoading` revert block (lines 531–539): when any key in `removed` is in `loadingSeasonKeys`, call `cancelSeasonLoad(k)` for each loading key in `removed` and return (so clicking a loading season in the dropdown cancels it instead of being blocked).
     - In the `B4Size - curSize < 0` (ADD) branch:
       - Create `const controller = new AbortController();`, abort any prior controller for `currentKey`, and store `controller` in `seasonControllersRef.current.set(currentKey, controller)`.
       - Wrap the async season-loading loop in `try { ... } catch (err: any) { if (err?.name !== "AbortError") console.error(err); } finally { ... }`.
       - Pass `controller.signal` to `ObtainVetoInfo(...)` and `FetchLatestUsername(...)`, checking `if (controller.signal.aborted) { GotAllMyShit.length = 0; PlayedPlayers.length = 0; return; }` after each await.
       - Move the `setUiNode(...)` and `setTeamData(...)` commits to right after the `FetchLatestUsername` loop (still guarded by `if (controller.signal.aborted) return;`) so partial grabbed data is never committed if cancelled mid-fetch. Use `[...prev.filter((n) => n?.props?.id !== currentKey), newNode]` when updating `uiNode`.
       - In `finally`, if `seasonControllersRef.current.get(currentKey) === controller`, delete `currentKey` from `seasonControllersRef.current`, delete `currentKey` from `loadingSeasonKeys`, and update `setNavLoading(copy.size > 0)`.
   - In the JSX right next to the season `<Dropdown>` (wrap the dropdown container with `flex items-center gap-2`):
     - Render a `Cancel` `<Button>` when `isSeasonPending || loadingSeasonKeys.size > 0` that calls `handleCancelSearch` on press (`size="sm"`, red styling matching the dark UI, e.g. `bg-red-600/80 hover:bg-red-600 text-white font-play text-sm mt-1`).
     - In the dropdown items' `endContent` when `isLoading` is true, keep the spinner and add a small `×` icon or `title="Click to cancel"` so users know clicking a loading season cancels it.

## Constraints
- Do not add any new npm dependencies.
- Do not modify API route handlers under `main/app/api/**` or unrelated components.
- Keep existing `fetchUpcomingMatches`, `fetchGameStats`, `fetchLatestUsername`, `ObtainVetoInfo`, and `teamPlayedMatchInSeason` backwards-compatible when `signal` is omitted.
- Ensure no unhandled `AbortError` promise rejections occur on cancel.

## Acceptance check
`cd main && npm run build`
