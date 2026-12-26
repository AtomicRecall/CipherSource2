# PLAN: Fix overflowing and unreadable labels in icicle graphs

## Goal
In `main/components/CreateIcicleGraph.tsx`, stop icicle graph labels from rendering outside their own rectangle while keeping them legible over map screenshot backgrounds. Replace Nivo's default overflowing `'labels'` layer with a custom SVG labels layer that clips each label strictly to `node.rect`, scales font size down to fit, rotates text `-90` degrees inside tall narrow boxes, truncates with ellipsis only when still too wide, and renders high-contrast white text with a dark outline and subtle dark backdrop pill instead of the current white-on-white drop shadow.

## Files
- `main/components/CreateIcicleGraph.tsx`  (edit: import `useId`, add `fitIcicleLabel` helper, add clipped custom SVG labels layer to `<ResponsiveIcicle>`, set `enableLabels={false}`, replace `layers` with `["rects", clippedLabelsLayer]`, fix `theme.labels.text`)

## Steps
1. At line 2 of `main/components/CreateIcicleGraph.tsx`, add `useId` to the React import:
   `import React, { useEffect, useId, useMemo, useRef, useState } from "react";`
2. Above `CreateIcicleGraph` (near the top helpers), add a pure helper function `fitIcicleLabel(text: string, boxW: number, boxH: number)` that returns `{ text: string; fontSize: number; rotate: number; estWidth: number } | null`:
   - Trim `text`; if empty, return `null`.
   - Use padding `padX = 6`, `padY = 4`, so `availW = Math.max(0, boxW - padX * 2)` and `availH = Math.max(0, boxH - padY * 2)`.
   - Choose orientation:
     - If `boxW < boxH * 0.7 && boxW >= 14 && boxH >= 28`, use vertical text: `rotate = -90`, `maxLineLen = availH`, `maxCrossSize = availW`.
     - Otherwise use horizontal text: `rotate = 0`, `maxLineLen = availW`, `maxCrossSize = availH`.
   - If `maxLineLen < 12 || maxCrossSize < 10`, return `null` (too small to be legible; tooltip still shows full details).
   - Use `charFactor = 0.58`, `minFontSize = 9`, `maxFontSize = 16`.
   - Compute `maxFitByHeight = maxCrossSize * 0.85` and `maxFitByWidth = maxLineLen / (trimmed.length * charFactor)`.
   - Set `fontSize = Math.floor(Math.min(maxFontSize, maxFitByHeight, maxFitByWidth))`.
   - If `fontSize >= minFontSize`, return `{ text: trimmed, fontSize, rotate, estWidth: trimmed.length * fontSize * charFactor }`.
   - Otherwise clamp `fontSize = Math.min(minFontSize, Math.floor(maxFitByHeight))`. If `fontSize < 8`, return `null`.
   - Compute `maxChars = Math.floor(maxLineLen / (fontSize * charFactor))`. If `maxChars < 3`, return `null`.
   - Truncate to `const truncated = trimmed.slice(0, maxChars - 1).trimEnd() + "…";` and return `{ text: truncated, fontSize, rotate, estWidth: truncated.length * fontSize * charFactor }`.
3. Inside `CreateIcicleGraph` (at the top level of the component, near existing hooks — NOT inside JSX), add:
   - `const clipPrefix = useId().replace(/[^a-zA-Z0-9_-]/g, "");`
   - A memoized `clippedLabelsLayer` matching `IcicleCustomLayer<IcicleData>` from `@nivo/icicle` (import `type { IcicleCustomLayer } from "@nivo/icicle"` on line 1 if desired, or type the prop as `{ nodes }: { nodes: readonly any[] }`):
     - Return `<g pointerEvents="none">` so clicks, zooming, and hover tooltips on the underlying rects continue working identically.
     - First render `<defs>` containing a `<clipPath id={clipId}>` with `<rect x={x} y={y} width={width} height={height} rx={3} ry={3} />` (matching `borderRadius={3}`) for each rendered node with `node.isVisible !== false` and positive `width`/`height` from `node.rect` (`const { x, y, width, height } = node.rect`).
       - Build a unique, safe `clipId` per node using index: `${clipPrefix}-${index}`.
     - For each visible node with `width > 0 && height > 0`:
       - Compute the raw display text as `String(node.data?.label || node.data?.id || "")`.
       - Call `fitIcicleLabel(rawText, width, height)`. If `null`, skip rendering text for that node.
       - Compute center `cx = x + width / 2`, `cy = y + height / 2`.
       - Inside `<g key={clipId} clipPath={`url(#${clipId})`}>`, render a nested `<g transform={fit.rotate ? `translate(${cx}, ${cy}) rotate(${fit.rotate})` : `translate(${cx}, ${cy})`}>`:
         - Subtle dark translucent backdrop pill so text stays readable over bright/busy map images:
           `<rect x={-(pillW / 2)} y={-(pillH / 2)} width={pillW} height={pillH} rx={3} ry={3} fill="rgba(0, 0, 0, 0.55)" />`
           where `pillW = Math.min(fit.estWidth + 8, (fit.rotate ? height : width) - 4)` and `pillH = Math.min(fit.fontSize + 4, (fit.rotate ? width : height) - 2)` (guard both with `Math.max(0, ...)`).
         - High-contrast text centered at `(0, 0)`:
           `<text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily="Play, sans-serif" fontSize={fit.fontSize} fontWeight={600} fill="#ffffff" stroke="rgba(0, 0, 0, 0.85)" strokeWidth={2.5} strokeLinejoin="round" paintOrder="stroke fill">{fit.text}</text>`
   - Memoize `icicleLayers = useMemo(() => ["rects" as const, clippedLabelsLayer], [clippedLabelsLayer])` at the top level of `CreateIcicleGraph`.
4. Update `<ResponsiveIcicle>` (around lines 848–905 of `main/components/CreateIcicleGraph.tsx`):
   - Change `enableLabels={true}` (line 881) to `enableLabels={false}`.
   - Add `layers={icicleLayers}`.
   - Fix `theme.labels.text` (lines 895–905) to remove the broken white-on-white drop shadow (`filter: "drop-shadow(0 0px 1px #ffffff)"`) and replace it with a clean readable fallback (`filter: "none"`, `fill: "#ffffff"`, `fontSize: 14`).
   - Keep `label`, `colors`, `data`, `tooltip`, `borderRadius`, `borderWidth`, `margin`, `motionConfig`, and all other existing props unchanged.

## Constraints
- Use the verified `@nivo/icicle` node shape: geometry is on `node.rect` (`{ x, y, width, height }`), visibility is `node.isVisible`, label data is on `node.data?.label || node.data?.id`. Do NOT read top-level `node.x`/`node.width`.
- Use `pointerEvents="none"` on the custom labels layer so tooltips, hover, click, and zoom are unaffected.
- Do NOT touch map image `<pattern>` defs, tooltip rendering, scaling/zoom logic, or any other component files.
- No new dependencies.
- Keep `useId` and `useMemo` calls at the top level of `CreateIcicleGraph`, not inside conditional blocks.

## Acceptance check
cd main && npm run build
