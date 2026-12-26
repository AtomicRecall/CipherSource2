# PLAN: Remove icicle graphs from the stats page

## Goal
Stop rendering all six icicle graphs, without changing any statistics.

## Files
- main/components/CreateStatsPage.tsx  (edit: JSX and import only)

## Steps
1. In the BO1+BO3 card (~line 1180), delete both conditional blocks containing `<CreateIcicleGraph>`: `{PickData.length > 0 && (...)}` and `{Banned.length > 0 && (...)}`.
2. In the BO1 card (~line 1255), delete the blocks `{bo1PickData.length > 0 && (...)}` and `{bo1FirstBanData.length > 0 && (...)}`, including their comments.
3. In the BO3 card (~line 1324), delete the blocks `{bo3FirstPickData.length > 0 && (...)}` and `{bo3FirstBanData.length > 0 && (...)}`, including their comments.
4. Delete the line `import CreateIcicleGraph from "./CreateIcicleGraph";`.
5. Delete the `const bo1ResetZoomRef = ...` line if nothing else uses it.

## Constraints
- Keep every `<MyBarCanvas>` and its props, the three cards and their headings, and all counting logic.
- Do not edit or delete main/components/CreateIcicleGraph.tsx (CreateBarGraph.tsx imports `getImageForKey` from it).
- No new dependencies.

## Acceptance check
`cd main && npm run build`
