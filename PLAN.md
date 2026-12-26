# PLAN: Maps Played rows with map pictures

## Goal
In `MyBarCanvas`, remove the "Maps Played" title, show MOST PLAYED and LEAST PLAYED as picture tags at the top, and replace the Nivo chart with readable rows that each show the map picture.

## Files
- main/components/CreateIcicleGraph.tsx  (edit: export `getImageForKey` only)
- main/components/CreateBarGraph.tsx  (edit: `MyBarCanvas`)

## Steps
1. In CreateIcicleGraph.tsx line 73, change `function getImageForKey` to `export function getImageForKey`.
2. In CreateBarGraph.tsx, replace the `ResponsiveBar` import with `import { getImageForKey } from "./CreateIcicleGraph";`.
3. In the `processedData` map, set `country: processedName` and add `winRate` as its own field (keep `originalMap`, `total`, the sort, and the `winRate` calculation).
4. Delete `getTotal`, `tickValues`, `step`, `chartHeight` and `widthPercentage`. Keep `maxTotal` as `const maxTotal = Math.max(...processedData.map((i: any) => i.total), 1);`. Keep the `mostPlayed` / `leastPlayed` loop.
5. Above `return`, add a helper `const mapTag = (title: string, items: any[]) => (...)` rendering:
   - outer `<div className="flex-1 min-w-[260px] rounded-lg border border-white/20 p-2">` containing `<p className="text-sm font-bold tracking-widest text-zinc-300 mb-1">{title}</p>` and a `<div className="flex flex-wrap gap-2">`.
   - for each item (key `item.originalMap`): `<div className="relative flex-1 min-w-[140px] h-20 rounded-md overflow-hidden bg-zinc-800 bg-cover bg-center" style={{ backgroundImage: image ? `url(${image})` : undefined, borderBottom: `4px solid ${whatColor(item.originalMap)}` }}>` where `const image = getImageForKey(item.originalMap);`.
   - inside it: `<div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center">` with the name (`item.country`, `text-xl font-bold text-white`) and `{item.total} Time{item.total === 1 ? "" : "s"}` (`text-sm text-white`).
6. Replace the whole returned JSX with a `<div className="w-full font-play">` containing:
   - `<div className="flex flex-wrap gap-3 mb-3">{mapTag("MOST PLAYED", mostPlayed)}{mapTag("LEAST PLAYED", leastPlayed)}</div>`
   - `<div className="flex flex-col gap-2">` mapping `[...processedData].reverse()` to one row each (key `item.originalMap`): `<div className="flex items-center gap-3">`.
7. Each row has three parts, in order:
   - picture: `<div className="relative w-44 h-14 flex-shrink-0 rounded-md overflow-hidden bg-zinc-800 bg-cover bg-center">` with the same `backgroundImage` and a `borderLeft: 4px solid whatColor(...)`; inside, `<div className="absolute inset-0 bg-black/50 flex items-center justify-center text-lg font-bold text-white">{item.country}</div>`.
   - bar: `<div className="flex-1 h-9 flex rounded-md overflow-hidden bg-white/10">` with two child divs, wins (`bg-green-700`) and losses (`bg-red-700`), each with `style={{ width: `${(count / maxTotal) * 100}%` }}`, class `flex items-center justify-center text-base font-bold text-white whitespace-nowrap overflow-hidden`, text `${count}W` / `${count}L`, rendered only when `count > 0` (`count` is `Number(item.wins) || 0` or `Number(item.losses) || 0`).
   - stats: `<div className="w-24 flex-shrink-0 text-right">` with `<p className="text-lg font-bold text-white">{item.winRate}% WR</p>` and `<p className="text-sm text-zinc-400">{item.total} played</p>`.

## Constraints
- Only edit the two files listed; in CreateIcicleGraph.tsx change nothing but the `export` keyword.
- Keep the `MyBarCanvas` name and props, `whatColor`, and the "No data available!" fallback.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
