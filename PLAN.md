# PLAN: Played / Bans / Picks filter on the map graph

## Goal
Add a three-button filter to `MyBarCanvas` that switches the rows and tags between played, bans and picks.

## Files
- main/components/CreateBarGraph.tsx  (edit: `MyBarCanvas` only)

## Steps
1. Add `"use client";` as the first line if it is missing, and `import { useState } from "react";`.
2. At the very top of `MyBarCanvas`, before the `!data` early return, add `const [mode, setMode] = useState<"played" | "bans" | "picks">("played");`.
3. Sort `processedData` by mode. The rows are rendered as `[...processedData].reverse()`, so keep ascending order:
   - played: `a.total - b.total || b.banned - a.banned` (current)
   - bans: `a.banned - b.banned || a.firstBanned - b.firstBanned`
   - picks: `a.picked - b.picked || a.total - b.total`
4. At the top of the returned container, add `<div className="flex justify-center gap-2 mb-3">` mapping `(["played", "bans", "picks"] as const)` to `<button type="button" key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={...}>` with labels "Played", "Bans", "Picks". Classes: `px-4 py-1 rounded-md border font-bold text-sm cursor-pointer transition-colors`, plus `bg-white text-black border-white` when active, else `bg-transparent text-white border-white/30 hover:bg-white/10`.
5. Tags container shows only the tags for the mode: played → MOST PLAYED and LEAST PLAYED; bans → MOST BANNED; picks → MOST PICKED. When the `topBy` result is empty in bans or picks mode, render `<p className="text-zinc-400">No bans recorded</p>` or `No picks recorded` instead of the tag.
6. In each row keep the picture part unchanged and switch the other parts on `mode`:
   - played: the current bar, win-rate/played block and Picked/Banned/First ban column, unchanged.
   - bans: bar has two segments scaled by `Math.max(matchCount, 1)`: `item.firstBanned` (`bg-orange-800`, text `{n} first`) and `item.banned - item.firstBanned` (`bg-orange-600`, text `{n} later`), each rendered only when > 0. Stats block: `{rate(item.banned)}% ban` and `{item.banned} banned`.
   - picks: one segment `item.picked` (`bg-sky-700`, text `{n} picked`), same scaling, rendered only when > 0. Stats block: `{rate(item.picked)}% pick` and `{item.picked} picked`.
   - bans and picks: in place of the Picked/Banned column show `<div className="w-44 flex-shrink-0 text-sm font-bold text-zinc-400">` with `Record: {Number(item.wins) || 0}W {Number(item.losses) || 0}L`.

## Constraints
- Only edit main/components/CreateBarGraph.tsx.
- Keep the `MyBarCanvas` name and props, `whatColor`, `mapTag` styling, and the "No data available!" fallback.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
