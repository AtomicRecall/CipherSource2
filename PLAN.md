# PLAN: Fix stretched/blurry icicle backgrounds and visually distinguish Bans vs Picks graphs

## Goal
1. Stop icicle map background screenshots from stretching and blurring by replacing SVG `<pattern patternContentUnits="objectBoundingBox">` fills with a custom SVG layer that renders `<image>` elements directly in each node's real pixel `node.rect` coordinates with `preserveAspectRatio="xMidYMid slice"` (true CSS `object-fit: cover`).
2. Make Bans and Picks graphs unmistakably distinct beyond their title text by applying a cohesive red (Bans) vs green (Picks) visual theme: colored root summary bar, light color-tinted overlay + accent border on map nodes, subtle accent border on label pills, colored outer frame + small legend indicator inside `CreateIcicleGraph`, and matching colored borders + badges on the graph cards in `CreateStatsPage.tsx`.

## Files
- `main/components/CreateIcicleGraph.tsx` (edit: replace `<pattern>` fills with pixel-space `mapImagesLayer`, add red/green Bans vs Picks theme accents, keep clipped labels & tooltips working)
- `main/components/CreateStatsPage.tsx` (edit: add colored card borders and small `PICKS`/`BANS` pill badges to the 6 icicle graph card containers)

## Steps
1. In `main/components/CreateIcicleGraph.tsx`, define a theme object inside `CreateIcicleGraph` based on `const isBans = type === "bans";`:
   - `accent`: `isBans ? "#ef4444" : "#22c55e"`
   - `accentBorder`: `isBans ? "rgba(239, 68, 68, 0.7)" : "rgba(34, 197, 94, 0.7)"`
   - `frameBorder`: `isBans ? "rgba(239, 68, 68, 0.45)" : "rgba(34, 197, 94, 0.45)"`
   - `imageTint`: `isBans ? "rgba(185, 28, 28, 0.22)" : "rgba(21, 128, 61, 0.22)"` (light enough to keep map screenshots crisp and clearly visible, tinted enough to tell Bans vs Picks immediately)
   - `rootFill`: `isBans ? "#5f1515" : "#14532d"`
   - `labelText`: `isBans ? "BANS" : "PICKS"`
   - `badgeBg`: `isBans ? "rgba(185, 28, 28, 0.22)" : "rgba(21, 128, 61, 0.22)"`
2. In `main/components/CreateIcicleGraph.tsx`, remove the hidden defs-only `<svg>` with `<pattern>` elements (around lines 972–994), and remove the now-unused `getMapPatternId` helper and `mapImageEntries` `useMemo` (lines 102–103 and 682–699).
3. Update `<ResponsiveIcicle colors={...} />` (around lines 998–1007) so it returns solid base colors only (never `url(#...)`):
   - If `!node.data?.name` (the root node), return `themeColors.rootFill`.
   - Otherwise return `"#1a1a1a"` if `getImageForKey(node.data.name)` exists, or `whatColor(node.data.name)` as fallback.
4. Combine image rendering and clipped labels into custom SVG layer(s) placed after `"rects"` in `icicleLayers` (`["rects", mapImagesLayer, clippedLabelsLayer]` or one shared `<g pointerEvents="none">` layer — keep `pointerEvents="none"` on all custom layers so hover tooltips and mouse interactions still hit Nivo's `"rects"` layer underneath):
   - In `mapImagesLayer` (typed the same way as `clippedLabelsLayer`, using `{ nodes }`), define `<defs>` with a `<clipPath id={`${clipPrefix}-img-${index}`}>` containing `<rect x={x} y={y} width={width} height={height} rx={3} ry={3} />` for each visible node with `width > 0 && height > 0`.
   - For each visible node:
     - Look up `mapName = node.data?.name || ""` and `imageUrl = getImageForKey(mapName)`.
     - If `imageUrl` exists, render inside `<g clipPath={`url(#${imgClipId})`}>`:
       1. `<image href={imageUrl} x={x} y={y} width={width} height={height} preserveAspectRatio="xMidYMid slice" />` (real pixel coordinates — zero anisotropic stretching or blurring).
       2. `<rect x={x} y={y} width={width} height={height} fill={themeColors.imageTint} />` (subtle red/green tint keeping the map clearly visible).
       3. `<rect x={x + 0.5} y={y + 0.5} width={Math.max(0, width - 1)} height={Math.max(0, height - 1)} rx={3} ry={3} fill="none" stroke={themeColors.accentBorder} strokeWidth={1.25} />`.
     - If `!mapName` (root node), render a crisp inner border `<rect x={x + 0.5} y={y + 0.5} width={Math.max(0, width - 1)} height={Math.max(0, height - 1)} rx={3} ry={3} fill="none" stroke={themeColors.accentBorder} strokeWidth={1.5} />`.
   - In `clippedLabelsLayer`, keep the existing `fitIcicleLabel`, rotation, clipping, and white outlined text, and add a subtle `stroke={themeColors.accentBorder} strokeWidth={0.75}` to the dark backdrop pill `<rect>` (keep `fill="rgba(0, 0, 0, 0.58)"`) so labels remain crisp and reinforce Bans vs Picks.
   - Keep `enableLabels={false}` and update `icicleLayers` to `["rects" as const, mapImagesLayer, clippedLabelsLayer]`.
   - Note: `useMemo` for `icicleLayers` should depend on `[mapImagesLayer, clippedLabelsLayer]`.
5. In `main/components/CreateIcicleGraph.tsx`, wrap the outer `<div ref={wrapperRef} ...>` container's styling cleanly with a subtle colored frame so the graph itself reads as Bans or Picks at a glance without altering scroll/wheel zoom measurements:
   - Keep `ref={wrapperRef}`, `height: type === "bans" ? "300px" : "150px"`, `width: "100%"`, `overflow: "auto"`, `touchAction: "none"`, `position: "relative"`, `onMouseLeave`, and `onMouseMove` intact.
   - Add an outer wrapper `<div>` around it with `border: \`1px solid ${themeColors.frameBorder}\``, `borderLeft: \`4px solid ${themeColors.accent}\``, `borderRadius: 8`, `overflow: "hidden"`, and a compact slim top bar (`padding: "4px 10px"`, `background: themeColors.badgeBg`, `borderBottom: \`1px solid ${themeColors.frameBorder}\``, `display: "flex"`, `alignItems: "center"`, `gap: 8`) showing a colored dot/icon (`"✕"` for bans, `"✓"` for picks), bold uppercase `themeColors.labelText` (`"BANS"` or `"PICKS"`), and a short muted hint (`"Maps excluded"` for bans, `"Maps selected"` for picks). This keeps `wrapperRef.clientWidth` accurately matching the chart area for wheel-zoom math.
6. In `main/components/CreateStatsPage.tsx`, update the 6 icicle graph card containers (around lines 1174, 1205, 1263, 1295, 1355, 1375) so each card visually matches its type:
   - Picks cards (`BO1+BO3 Picks`, `BO1 Picks`, `BO3 Picks`): change inner card container from `bg-cumground rounded-lg` to `bg-cumground rounded-lg border border-green-500/40 border-l-4 border-l-green-500` and add a small inline pill badge next to `Picks` inside the `<h3>` (`<span className="ml-2 inline-block align-middle rounded bg-green-500/20 border border-green-500/50 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-green-400">Pick Rate</span>`).
   - Bans cards (`BO1+BO3 Bans`, `BO1 Bans`, `BO3 Bans`): change inner card container from `bg-cumground rounded-lg` (preserve `overflow-hidden` on line 1375) to `bg-cumground rounded-lg border border-red-500/40 border-l-4 border-l-red-500` and add a small inline pill badge next to `Bans` inside the `<h3>` (`<span className="ml-2 inline-block align-middle rounded bg-red-500/20 border border-red-500/50 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-red-400">Ban Rate</span>`).

## Constraints
- Do not change any data transformation logic (`transformBanDataForIcicle`, `sortIcicleDescending`), tooltip logic, or wheel-zoom math in `CreateIcicleGraph.tsx`.
- Keep all `node.rect` clipping, `fitIcicleLabel`, and `useId` prefix uniqueness intact.
- Do not add any new dependencies.
- Keep `pointerEvents="none"` on all custom SVG overlay layers so tooltips/hover work identically.
- Do not modify unrelated sections of `CreateStatsPage.tsx`.
- Keep TypeScript types clean.

## Acceptance check
`cd main && npm run build`
