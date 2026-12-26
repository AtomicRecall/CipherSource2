# PLAN: Remove colored frames/overlays from icicle graphs, keep the BANS Maps excluded tag border

## Goal
Remove the colored border that surrounds each icicle graph and the colored tint overlay over its map screenshots, while keeping the bordered "BANS / Maps excluded" (and "PICKS / Maps selected") tag bar above each graph and the Pick Rate / Ban Rate badge pills.

## Files
- `main/components/CreateIcicleGraph.tsx` (edit: drop outer wrapper colored border, remove `imageTint` overlay rect, move the remaining border onto the top tag bar)
- `main/components/CreateStatsPage.tsx` (edit: remove colored border classes from the 6 graph card containers, keep badges/titles)

## Steps
1. In `main/components/CreateIcicleGraph.tsx` (~line 593-601), delete the `imageTint` property from `themeColors`. Keep `accent`, `accentBorder`, `frameBorder`, `rootFill`, `labelText`, `badgeBg`.
2. In `mapImagesLayer` image branch (~lines 635-665), delete the overlay `<rect ... x={x} y={y} width={width} height={height} fill={themeColors.imageTint} />` (lines 646-652). Keep the `<image>` (with `preserveAspectRatio="xMidYMid slice"` + clip) and the node accent border `<rect>` (lines 653-663). Leave the root-node border branch and `clippedLabelsLayer` unchanged.
3. In the returned JSX (~lines 1024-1042):
   - Outer wrapper `<div>` style: remove `border: \`1px solid ${themeColors.frameBorder}\`` and `borderLeft: \`4px solid ${themeColors.accent}\``; keep `borderRadius: 8, overflow: "hidden"`.
   - Top tag bar `<div>` style: replace `borderBottom: \`1px solid ${themeColors.frameBorder}\`` with `border: \`1px solid ${themeColors.frameBorder}\``, add `borderLeft: \`4px solid ${themeColors.accent}\``, and add `borderRadius: 8`; keep `padding: "4px 10px"`, `background: themeColors.badgeBg`, `display: "flex"`, `alignItems: "center"`, `gap: 8`. Keep all tag contents ("✕/✓", BANS/PICKS, Maps excluded/Maps selected).
4. In `main/components/CreateStatsPage.tsx`, remove the colored border classes from the 6 icicle graph card wrappers so they have no surrounding colored border:
   - ~line 1174: `className="p-4 bg-cumground rounded-lg border border-green-500/40 border-l-4 border-l-green-500"` -> `className="p-4 bg-cumground rounded-lg"`
   - ~line 1205: `className="p-4 bg-cumground rounded-lg border border-red-500/40 border-l-4 border-l-red-500"` -> `className="p-4 bg-cumground rounded-lg"`
   - ~line 1263: same green replacement -> `className="p-4 bg-cumground rounded-lg"`
   - ~line 1295: same red replacement -> `className="p-4 bg-cumground rounded-lg"`
   - ~line 1355: same green replacement -> `className="p-4 bg-cumground rounded-lg"`
   - ~line 1375: `className="p-4 bg-cumground rounded-lg overflow-hidden border border-red-500/40 border-l-4 border-l-red-500"` -> `className="p-4 bg-cumground rounded-lg overflow-hidden"`
   Keep the `Pick Rate` / `Ban Rate` pill badges and titles exactly as they are.

## Constraints
- Do not touch `CreateTeamProfile.tsx`, API routes, or `public/` assets; no new dependencies.
- Keep wheel-zoom, tooltips, clipped labels, `mapImagesLayer` image slicing/clipping, and the top-bar text intact.
- Do not keep `imageTint` anywhere (remove unused key and rect).

## Acceptance check
`cd main && npm run build`
