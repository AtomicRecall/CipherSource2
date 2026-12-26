# PLAN: More legible Maps Played graph

## Goal
Make the horizontal "Maps Played" bar chart easy to read: taller rows, darker bars, short labels, fewer gridlines, and maps sorted by times played.

## Files
- main/components/CreateBarGraph.tsx  (edit: `MyBarCanvas` only)

## Steps
1. After `processedData` is built, sort it ascending by total with `processedData.sort((a: any, b: any) => a.total - b.total);` (the horizontal Nivo bar draws the first item at the bottom, so the most played map ends up on top).
2. In the `processedData` map, change the returned `country` to `` `${processedName} (${total}) · ${winRate}%` ``, where `const winRate = total > 0 ? Math.round(((Number(item.wins) || 0) / total) * 100) : 0;`. The existing `item.country.split(" (")[0]` in the MOST/LEAST PLAYED text must keep working.
3. Replace the `tickValues` logic (the `MAX_TICK_COUNT` block) with at most about 10 integer ticks: `const step = Math.max(1, Math.ceil(maxTotal / 10));` then `const tickValues = Array.from({ length: Math.floor(maxTotal / step) + 1 }, (_, i) => i * step);`.
4. Replace `minHeight`, `maxHeight`, `heightPerMap` and `calculatedHeight` with `const chartHeight = Math.max(160, data.length * 44 + 40);`.
5. Fix the wrapper divs: remove the fixed `height: 300px` from the outer div (keep `width`), and put only `<ResponsiveBar>` inside a `<div style={{ height: chartHeight }}>`. Move the "Maps Played" `h3` above that div, and keep the MOST/LEAST PLAYED `h3` below it with an added `mt-2` class.
6. On `ResponsiveBar`: set `colors={["#15803d", "#b91c1c"]}`, `padding={0.2}`, `margin={{ top: 4, right: 20, bottom: 30, left: 160 }}`, `labelSkipWidth={28}`.
7. Replace the whole `label` function with: `label={(d) => { const value = Number(d.value) || 0; return value > 0 ? `${value}${d.id === "wins" ? "W" : "L"}` : ""; }}`.
8. In `theme`: set `text.fontSize` and `labels.text.fontSize` to 15, and `grid.line.strokeOpacity` to 0.15.

## Constraints
- Only edit main/components/CreateBarGraph.tsx.
- Keep the component's export name, props, `whatColor`, and the "No data available!" fallback.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
