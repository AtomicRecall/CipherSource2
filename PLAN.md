# PLAN: Make the Played / Bans / Picks views easy to tell apart

## Goal
Each view of the map graph in `MyBarCanvas` shows at a glance which graph it is, through its own color, title, description and legend.

## Files
- main/components/CreateBarGraph.tsx  (edit: add `MODE_INFO` constant, change the JSX returned by `MyBarCanvas`, lines 199-237 and the outer closing tags)

## Steps
1. Above the `MyBarCanvas` component add a constant `MODE_INFO` with keys `played`, `bans`, `picks`. Write every Tailwind class as a full literal string:
   - `played`: tab `"Played"`, icon `"🎮"`, title `"MAPS PLAYED"`, description `"How often each map was played, with wins and losses."`, active `"bg-green-700 text-white border-green-400"`, panel `"border-green-500/60 bg-green-500/5"`, legend `[{ label: "Win", color: "bg-green-700" }, { label: "Loss", color: "bg-red-700" }]`.
   - `bans`: tab `"Bans"`, icon `"🚫"`, title `"MAP BANS"`, description `"How often each map was banned, split by ban order."`, active `"bg-orange-700 text-white border-orange-400"`, panel `"border-orange-500/60 bg-orange-500/5"`, legend `1st ban` `bg-orange-800`, `2nd ban` `bg-orange-600`, `3rd ban` `bg-amber-600`.
   - `picks`: tab `"Picks"`, icon `"✅"`, title `"MAP PICKS"`, description `"How often each map was picked, split by pick order."`, active `"bg-sky-700 text-white border-sky-400"`, panel `"border-sky-500/60 bg-sky-500/5"`, legend `1st pick` `bg-sky-800`, `2nd pick` `bg-sky-600`, `Leftover` `bg-cyan-600`.
2. In `MyBarCanvas`, before the `return`, add `const info = MODE_INFO[mode];`.
3. Change the outer `<div className="w-full font-play">` to ``className={`w-full font-play rounded-xl border-2 p-3 transition-colors ${info.panel}`}``.
4. In the three toggle buttons, the active class becomes `MODE_INFO[m].active` (inactive class unchanged). The button text becomes `{MODE_INFO[m].icon} {MODE_INFO[m].tab}`.
5. Directly below the buttons' container add a header block, centered, with `aria-live="polite"`:
   - `<h3 className="text-2xl font-bold tracking-widest text-white">{info.icon} {info.title}</h3>`
   - `<p className="text-sm text-zinc-300">{info.description}</p>`
   - a `flex flex-wrap justify-center gap-4 mt-2` row mapping `info.legend`, each item a `<span className="flex items-center gap-1 text-sm text-white">` containing `<span className={`inline-block w-3 h-3 rounded-sm ${entry.color}`} />` and `{entry.label}`.
   Give the block `mb-3`.

## Constraints
- Only edit `main/components/CreateBarGraph.tsx`.
- Do not change sorting, counting, map rows, veto estimate panels or component props.
- No new dependencies.

## Acceptance check
`cd main && npm run build && findstr /C:"MODE_INFO" components\CreateBarGraph.tsx`
