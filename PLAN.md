# PLAN: Split first and second bans and picks by Team A / Team B

## Goal
The first and second ban and pick segments in `MyBarCanvas` show how many happened as Team A and how many as Team B.

## Files
- main/components/CreateBarGraph.tsx  (edit: add a helper, `processedData`, `MODE_INFO` legends, bans and picks bar segments)

## Steps
1. Below `estimateVeto`, add `function splitByTeam(matches: any[], teamId: string)`. For each match take `const tickets = match?.PicksAndBans?.payload?.tickets; const entities = tickets?.[tickets.length - 1]?.entities ?? [];` and skip it if empty. `side = entities[0].selected_by === teamId ? "A" : "B"` (the same rule as `estimateVeto`).
2. In that helper, the team's own drops (`selected_by === teamId && status === "drop"`), in order, count index 0 as `ban1` and index 1 as `ban2`. Only when the match has 2 or more entities with `status === "pick"` in total (BO3), the team's own picks count index 0 as `pick1` and index 1 as `pick2`. Return `Record<guid, { ban1: {A,B}, ban2: {A,B}, pick1: {A,B}, pick2: {A,B} }>`.
3. In `MyBarCanvas`, call it once when `teamId` is set (else `{}`). `guid` is the same value as `item.originalMap`.
4. In the bans bar, replace the first-ban and second-ban segments with two each (A then B). Width is `count / Math.max(matchCount, 1)`, rendered only when `count > 0`. Keep the existing `@container` pattern: long text and `title` are e.g. `2 times banned first as Team A` ("time" when 1), and the short text is `2 1st A`. Leave the third-ban segment unchanged.
5. Do the same in the picks bar for first and second pick (`... picked first as Team A`, short `2 1st A`). Leave the leftover segment unchanged.
6. Colors, A then B: 1st ban `bg-red-800` / `bg-red-600`; 2nd ban `bg-orange-700` / `bg-orange-500`; 3rd ban stays `bg-amber-600`. 1st pick `bg-[#00ff00]` / `bg-[#99ff99]`; 2nd pick `bg-[#00b300]` / `bg-[#66cc66]`; leftover stays `bg-[#009900]`. Add `border-r border-black/60` to every segment.
7. Update the bans and picks `MODE_INFO.legend` arrays to match, with labels such as `Banned first (Team A)` and `Picked second (Team B)`. Add ` · Team A vetoes first, Team B second.` to both descriptions.
8. When `teamId` is not set, keep the old single first and second segments.

## Constraints
- Do not change counting in `CreateStatsPage.tsx`, sorting, tags, veto panels, image overlays or the played view.
- TypeScript errors are ignored by the build, so make sure every variable used is declared and in scope.

## Acceptance check
`cd main && npm run build`
