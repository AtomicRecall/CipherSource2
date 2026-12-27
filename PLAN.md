# PLAN: Pick and ban percentage on the map picture

## Goal
In the Maps Played view, the picked and banned percentages sit on the map image.

## Files
- main/components/CreateBarGraph.tsx  (edit: `MyBarCanvas` map rows, about lines 368-440)

## Steps
1. In `played` mode only, make the map image `w-72 h-32`. Bans and picks modes keep `w-72 h-24`.
2. In the image overlay, below the `Record:` line and only when `mode === "played"`, add two `text-sm font-bold` lines: `Picked {rate(item.picked)}% ({item.picked})` with `text-[#00ff00]`, and `Banned {rate(item.banned)}% ({item.banned})` with `text-orange-300`.
3. In the played-branch `w-52` column, delete those two Picked and Banned paragraphs. Keep the three "times banned first/second/third" paragraphs.

## Constraints
- Change nothing else. Make sure every variable used is in scope (TypeScript errors are ignored by the build).

## Acceptance check
`cd main && npm run build`
