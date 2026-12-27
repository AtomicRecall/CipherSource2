# PLAN: Recolor the Played and Picks views

## Goal
The Played view uses a green/red gradient with no controller emoji, and the Picks view uses pure green (`#00ff00`).

## Files
- main/components/CreateBarGraph.tsx  (edit: `MODE_INFO`, picks bar segments, the "Picked" text in the played rows)

## Steps
1. In `MODE_INFO.played` set:
   - `icon: ""`
   - `active: "bg-linear-to-r from-green-600 to-red-600 text-white border-white/60"`
   - `panel: "border-transparent [background:linear-gradient(#0b0b0b,#0b0b0b)_padding-box,linear-gradient(to_right,#16a34a,#dc2626)_border-box]"`
2. In `MODE_INFO.picks` set:
   - `active: "bg-[#00ff00] text-black border-[#00ff00]"`
   - `panel: "border-[#00ff00]/70 bg-[#00ff00]/5"`
   - legend colors: `1st pick` `"bg-[#00ff00]"`, `2nd pick` `"bg-[#00cc00]"`, `Leftover` `"bg-[#009900]"`
3. In the picks-mode bar segment array use the same three colors: `1st` `"bg-[#00ff00]"`, `2nd` `"bg-[#00cc00]"`, `left` `"bg-[#009900]"`. In that segment's `className` change `text-white` to `text-black`.
4. In the played-mode rows change the "Picked …%" paragraph class from `text-sky-300` to `text-[#00ff00]`.

## Constraints
- Only edit `main/components/CreateBarGraph.tsx`.
- Do not change the Bans view, layout, counting or props. No new dependencies.

## Acceptance check
`cd main && npm run build && findstr /C:"bg-[#00ff00]" components\CreateBarGraph.tsx && findstr /C:"from-green-600 to-red-600" components\CreateBarGraph.tsx`
