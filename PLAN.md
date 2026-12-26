# PLAN: Team A / Team B veto estimates in Bans and Picks views

## Goal
In Bans and Picks modes, show the selected team's most likely map for each ban or pick position, split by whether they vetoed first (Team A) or second (Team B).

## Files
- main/components/CreateBarGraph.tsx  (edit: two new props, one helper, one panel)
- main/components/CreateStatsPage.tsx  (edit: the three `<MyBarCanvas>` usages only)

## Steps
1. In CreateStatsPage.tsx add to each `<MyBarCanvas>` (`SelectedTeam` is already a prop of this component):
   - combined card (~line 1164): `matches={[...bo1s, ...bo3s]} teamId={SelectedTeam}`
   - BO1 card (~line 1230): `matches={bo1s} teamId={SelectedTeam}`
   - BO3 card (~line 1299): `matches={bo3s} teamId={SelectedTeam}`
2. In CreateBarGraph.tsx add optional props `matches = []` (`any[]`) and `teamId` (`string`) to `MyBarCanvas`.
3. In CreateBarGraph.tsx, above `MyBarCanvas`, add this helper:
```ts
function estimateVeto(matches: any[], teamId: string, teamA: boolean, status: "drop" | "pick") {
  const slots: Record<string, number>[] = [];
  let games = 0;
  for (const match of matches) {
    const tickets = match?.PicksAndBans?.payload?.tickets;
    const entities: any[] = tickets?.[tickets.length - 1]?.entities ?? [];
    if (!entities.length || (entities[0].selected_by === teamId) !== teamA) continue;
    games++;
    entities
      .filter((e) => e.selected_by === teamId && e.status === status)
      .forEach((e, i) => {
        slots[i] = slots[i] || {};
        slots[i][e.guid] = (slots[i][e.guid] || 0) + 1;
      });
  }
  const used = new Set<string>();
  const guesses = slots.slice(0, 3).map((slot) => {
    const total = Object.values(slot).reduce((sum, n) => sum + n, 0);
    const best = Object.entries(slot)
      .filter(([map]) => !used.has(map))
      .sort((a, b) => b[1] - a[1])[0];
    if (!best) return null;
    used.add(best[0]);
    return { map: best[0], count: best[1], total };
  });
  return { games, guesses };
}
```
4. In `MyBarCanvas`, when `mode !== "played"` and `teamId` is set, render a panel between the MOST BANNED / MOST PICKED tag container and the map rows: `<div className="flex flex-wrap gap-3 mb-3">` with two boxes, for `teamA` true then false. Each box: `flex-1 min-w-[320px] rounded-lg border border-white/20 p-2`.
5. Box heading (`text-sm font-bold text-zinc-300`): `AS TEAM A (vetoes first) · {games} matches` or `AS TEAM B (vetoes second) · {games} matches`. Call `estimateVeto(matches, teamId, teamA, mode === "bans" ? "drop" : "pick")`.
6. Under the heading, a `flex gap-2` row with one tile per non-null guess. Tile: `relative flex-1 h-20 rounded-md overflow-hidden bg-zinc-800 bg-cover bg-center` with `backgroundImage` from `getImageForKey(map)` (same pattern as `mapTag`), containing `<div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white">` with:
   - `Likely {["1st", "2nd", "3rd"][i]} {mode === "bans" ? "ban" : "pick"}` (`text-xs`), where `i` is the guess's index before removing nulls
   - the map name without `de_`, first letter capitalised (`text-lg font-bold`)
   - `{count}/{total} times` (`text-xs`)
7. If `games === 0` or there are no non-null guesses, show `<p className="text-zinc-400">Not enough data</p>` instead of the tiles.

## Constraints
- Only edit the two files listed; do not change how CreateStatsPage counts bans and picks, or CreateIcicleGraph.tsx.
- Leave the Played mode and the map rows unchanged.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
