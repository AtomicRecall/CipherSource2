# PLAN: Pick order segments in the Picks view

## Goal
In the Picks view of all three map graphs, split each bar into 1st, 2nd and leftover pick segments, like the Bans view, with short labels that fit.

## Files
- main/components/CreateBarGraph.tsx  (edit: `MyBarCanvas` props, `processedData`, picks-mode bar)
- main/components/CreateStatsPage.tsx  (edit: the three `<MyBarCanvas>` usages)

## Steps
1. In `main/components/CreateBarGraph.tsx`, in `MyBarCanvas`, add `firstPicks = [],`, `secondPicks = [],` and `leftoverPicks = [],` to the destructured props after `thirdBans = [],`, and add `firstPicks?: any[];`, `secondPicks?: any[];` and `leftoverPicks?: any[];` to the props type after `thirdBans?: any[];`.
2. In the object returned inside `processedData`, after the `thirdBanned: ...` line, add:
```tsx
      firstPicked: countFor(firstPicks, item.country),
      secondPicked: countFor(secondPicks, item.country),
      leftoverPicked: countFor(leftoverPicks, item.country),
```
3. In the picks-mode branch (the last branch of the `mode` ternary, about lines 395-406), replace the whole bar `<div className="flex-1 h-9 flex rounded-md overflow-hidden bg-white/10">` together with its `{item.picked > 0 && (...)}` child with:
```tsx
                  <div className="flex-1 h-9 flex rounded-md overflow-hidden bg-white/10">
                    {[
                      { label: "1st", count: item.firstPicked, color: "bg-sky-800" },
                      { label: "2nd", count: item.secondPicked, color: "bg-sky-600" },
                      { label: "left", count: item.leftoverPicked, color: "bg-cyan-600" },
                    ]
                      .filter((segment) => segment.count > 0)
                      .map((segment) => (
                        <div
                          key={segment.label}
                          title={`${segment.count} ${segment.label === "left" ? "leftover" : segment.label} pick${segment.count === 1 ? "" : "s"}`}
                          className={`flex items-center justify-center text-base font-bold text-white whitespace-nowrap overflow-hidden ${segment.color}`}
                          style={{
                            width: `${(segment.count / Math.max(matchCount, 1)) * 100}%`,
                          }}
                        >
                          {segment.count} {segment.label}
                        </div>
                      ))}
                  </div>
```
4. In `main/components/CreateStatsPage.tsx`, on the combined BO1+BO3 `<MyBarCanvas>` (the one with `picks={Picks}`), add:
```tsx
                            firstPicks={bo3FirstPick}
                            secondPicks={bo3SecondPick}
                            leftoverPicks={LeftOverPick}
```
5. On the BO1 `<MyBarCanvas>` (`picks={bo1Pick}`), add `leftoverPicks={bo1Pick}`.
6. On the BO3 `<MyBarCanvas>` (`picks={BO3Picked}`), add:
```tsx
                              firstPicks={bo3FirstPick}
                              secondPicks={bo3SecondPick}
                              leftoverPicks={bo3ThirdPick}
```

## Constraints
- Do not change the counting logic, the Bans or Played views, or `CreateIcicleGraph.tsx`.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
