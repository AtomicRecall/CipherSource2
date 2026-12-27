# PLAN: Stats on the map picture and clearer ban order wording

## Goal
In the Bans and Picks views, record, percentage and count sit on the map image. Ban and pick order counts read "times banned first/second/third" where they fit.

## Files
- main/components/CreateBarGraph.tsx  (edit: `MODE_INFO` legends, `MyBarCanvas` map rows)

## Steps
1. In the map row (around line 370), when `mode !== "played"`, make the map image `w-72 h-24` (keep `w-44 h-14` for played). Its overlay becomes `flex flex-col items-center justify-center text-white`, with three lines: the map name (`text-lg font-bold`); `{rate(item.banned)}% ban · {item.banned} banned` in bans mode, or the existing picks-mode percentage and count in picks mode (`text-sm font-bold`); and `Record: {wins}W {losses}L` with the existing green and red spans (`text-sm font-bold`).
2. In the bans and picks branches, delete the two right-hand divs (percentage/count and Record), so the bar fills the rest of the row.
3. In the played branch, replace the `1st … · 2nd … · 3rd …` paragraph with three `<p className="text-zinc-400 whitespace-nowrap">` lines: `{item.firstBanned} times banned first`, `{item.secondBanned} times banned second`, `{item.thirdBanned} times banned third`. Use "time" when the count is 1. Widen that `w-44` column to `w-52`.
4. In the bans bar segments, add `@container` to each segment's className and `title={full text}`. The full text is e.g. `3 times banned first` ("time" when 1). Render `<span className="hidden @min-[11rem]:inline text-sm">{full text}</span><span className="@min-[11rem]:hidden">{n} 1st</span>` (likewise 2nd and 3rd).
5. Do the same for the picks segments: `times picked first`, `times picked second`, and for the third segment `times picked as leftover`, keeping its current short label as the fallback.
6. In the `MODE_INFO` legends, rename "1st ban", "2nd ban", "3rd ban" to "Times banned first", "Times banned second", "Times banned third". Rename the picks 1st and 2nd legend labels to "Times picked first" and "Times picked second".

## Constraints
- Do not change counting, sorting, veto estimate panels, tags or props. No new dependencies (`@container` is built into Tailwind v4).
- TypeScript errors are ignored by the build, so make sure every variable used is in scope.

## Acceptance check
`cd main && npm run build`
