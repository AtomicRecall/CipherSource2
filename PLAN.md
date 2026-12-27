# PLAN: Played view stats on the map picture

## Goal
In the Maps Played graph, win rate, played count and record sit on the map image, like the Bans and Picks views.

## Files
- main/components/CreateBarGraph.tsx  (edit: `MyBarCanvas` map rows, about lines 370-428)

## Steps
1. Remove the `mode !== "played" ? ... : ...` condition around the map image and use the large `w-72 h-24` block for all three modes.
2. In its overlay, make the middle line mode-dependent. In `played` mode show `{item.total === 0 ? "—" : `${item.winRate}% WR`} · {item.total} played`. Keep the existing bans and picks lines for those modes. All use `text-sm font-bold`.
3. Keep the `Record:` line with its green and red spans for all modes.
4. In the played branch of the row, delete the `w-24` div that shows WR and played count. Keep the win/loss bar and the `w-52` Picked/Banned column unchanged.

## Constraints
- Change nothing else. Make sure every variable used is in scope (TypeScript errors are ignored by the build).

## Acceptance check
`cd main && npm run build`
