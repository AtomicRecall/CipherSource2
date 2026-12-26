# PLAN: Picks and bans in the map rows

## Goal
Each `MyBarCanvas` row also shows the selected team's pick rate, ban rate and first-ban count for that map. Add MOST PICKED and MOST BANNED picture tags.

## Files
- main/components/CreateBarGraph.tsx  (edit: `MyBarCanvas` props, data, rows, tags)
- main/components/CreateStatsPage.tsx  (edit: the three `<MyBarCanvas>` usages only)

## Steps
1. In CreateStatsPage.tsx add these props to each `<MyBarCanvas>`, keeping `data` as is:
   - combined card (~line 1164, data from `Played, W, L`): `picks={Picks} bans={Banned} firstBans={FirstBan} matchCount={bo1s.length + bo3s.length}`
   - BO1 card (~line 1226): `picks={bo1Pick} bans={bo1Banned} firstBans={bo1FirstBan} matchCount={bo1s.length}`
   - BO3 card (~line 1291): `picks={BO3Picked} bans={BO3Banned} firstBans={bo3FirstBan} matchCount={bo3s.length}`
2. In CreateBarGraph.tsx change the signature to `({ data, picks = [], bans = [], firstBans = [], matchCount = 0 }: { data: any; picks?: any[]; bans?: any[]; firstBans?: any[]; matchCount?: number })`.
3. Before building `processedData`, add `const countFor = (list: any[], map: string) => Number(list.find((m: any) => m.map_name === map)?.count) || 0;` and `const rate = (n: number) => (matchCount > 0 ? Math.round((n / matchCount) * 100) : 0);`.
4. Include unplayed maps: `const extraMaps = Array.from(new Set<string>([...picks, ...bans].map((m: any) => m.map_name))).filter((map) => !data.some((d: any) => d.country === map));` and `const allMaps = [...data, ...extraMaps.map((map) => ({ country: map, wins: 0, losses: 0 }))];`. Build `processedData` from `allMaps` instead of `data`, adding the fields `picked: countFor(picks, item.country)`, `banned: countFor(bans, item.country)`, `firstBanned: countFor(firstBans, item.country)`.
5. Change the sort to `processedData.sort((a: any, b: any) => a.total - b.total || b.banned - a.banned);` (the rows are already rendered reversed).
6. Make the `mostPlayed` / `leastPlayed` loop iterate only `processedData.filter((i: any) => i.total > 0)`.
7. After that loop add `const topBy = (key: "picked" | "banned") => { const max = Math.max(0, ...processedData.map((i: any) => i[key])); return max > 0 ? processedData.filter((i: any) => i[key] === max) : []; };`.
8. Give `mapTag` a third parameter `valueKey: "total" | "picked" | "banned"` and show `item[valueKey]` with the same "Time"/"Times" wording. Pass `"total"` for MOST/LEAST PLAYED, and add `{mapTag("MOST PICKED", topBy("picked"), "picked")}{mapTag("MOST BANNED", topBy("banned"), "banned")}` to the same flex-wrap container.
9. In each row, after the win-rate/played block, add `<div className="w-44 flex-shrink-0 text-sm font-bold">` containing:
   - `<p className="text-sky-300">Picked {rate(item.picked)}% ({item.picked})</p>`
   - `<p className="text-orange-300">Banned {rate(item.banned)}% ({item.banned})</p>`
   - `<p className="text-zinc-400">First ban: {item.firstBanned}</p>`
10. In the row's win-rate text, show `—` instead of `{item.winRate}% WR` when `item.total === 0`.

## Constraints
- Only edit the two files listed; do not change how CreateStatsPage counts picks and bans, or the icicle graphs.
- Keep the `MyBarCanvas` name, `whatColor`, and the "No data available!" fallback.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
