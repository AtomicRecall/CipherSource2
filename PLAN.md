# PLAN: 1st / 2nd / 3rd bans in the map graph

## Goal
Replace the "later" ban segment with separate 1st, 2nd and 3rd ban segments, using the same data the icicle graphs use.

## Files
- main/components/CreateBarGraph.tsx  (edit: `MyBarCanvas` props, data, Bans rows, played-mode ban text)
- main/components/CreateStatsPage.tsx  (edit: the three `<MyBarCanvas>` usages only)

## Steps
1. In CreateStatsPage.tsx add props to each `<MyBarCanvas>`:
   - combined card (~line 1164): `secondBans={SecondBan} thirdBans={ThirdBan}`
   - BO1 card (~line 1230): `secondBans={bo1SecondBan} thirdBans={bo1ThirdBan}`
   - BO3 card (~line 1299): `secondBans={bo3SecondBan} thirdBans={[]}`
2. In CreateBarGraph.tsx add `secondBans = []` and `thirdBans = []` to the `MyBarCanvas` props, typed `any[]` and optional, like `firstBans`.
3. Where `processedData` is built, add `secondBanned: countFor(secondBans, item.country)` and `thirdBanned: countFor(thirdBans, item.country)`.
4. In bans mode, replace the two bar segments (`first` and `later`) with three, each scaled by `Math.max(matchCount, 1)`, rendered only when its count > 0, with a `title` attribute equal to its text:
   - `item.firstBanned`: `bg-orange-800`, text `{n} 1st`
   - `item.secondBanned`: `bg-orange-600`, text `{n} 2nd`
   - `item.thirdBanned`: `bg-amber-600`, text `{n} 3rd`
5. In played mode, replace the `First ban: {item.firstBanned}` line with `1st {item.firstBanned} · 2nd {item.secondBanned} · 3rd {item.thirdBanned}`, keeping its classes and adding `whitespace-nowrap`.

## Constraints
- Only edit the two files listed; do not change how CreateStatsPage counts bans, or CreateIcicleGraph.tsx.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
