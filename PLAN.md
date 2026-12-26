# PLAN: Remove graph titles and adjacent Pick Rate / Ban Rate badge chips

## Goal
In the stats page, remove the `<h3>` title above each of the 6 icicle graphs (e.g. "BO1+BO3 Picks", "BO1 Bans", "BO3 Picks") together with the "Pick Rate"/"Ban Rate" pill badge next to it, leaving only the icicle graph (with its own top tag bar) inside each card.

## Files
- `main/components/CreateStatsPage.tsx` (edit: delete the 6 title/badge blocks above the icicle graphs)

## Steps
1. In `main/components/CreateStatsPage.tsx`, BO1+BO3 Picks graph section (~lines 1174-1199): delete the title block `<div style={{ position: "relative", marginBottom: 8 }}>` containing the `<h3 ...>BO1+BO3 <span className="text-green">Picks</span> ... Pick Rate ...</h3>` (including the `Pick Rate` pill badge), keeping the outer card div and the `<div className=" h-full"><CreateIcicleGraph .../></div>`.
2. In the BO1+BO3 Bans graph section (~lines 1205-1230): delete the same title block containing `BO1+BO3 <span className="text-red">Bans</span> ... Ban Rate ...` `<h3>` (including the `Ban Rate` pill badge), keeping the outer card div and the `<CreateIcicleGraph .../>` wrapper.
3. In the BO1 Picks graph section (~lines 1263-1289): delete the `<div style={{ position: "relative", marginBottom: 8 }}>` block containing `<h3 ...>BO1 <span className="text-green">Picks</span> ... Pick Rate ...</h3>` (including the `Pick Rate` pill badge).
4. In the BO1 Bans graph section (~lines 1295-1321): delete the matching title block containing `BO1 <span className="text-red">Bans</span> ... Ban Rate ...` `<h3>` (including the `Ban Rate` pill badge).
5. In the BO3 Picks graph section (~lines 1355-1369): delete the `<h3 className="text-center mb-4 font-bold text-white text-xl">BO3 <span className="text-green">Picks</span> ... Pick Rate ...</h3>` line.
6. In the BO3 Bans graph section (~lines 1375-1391): delete the `<h3 className="text-center mb-4 font-bold text-white text-xl">BO3 <span className="text-red">Bans</span> ... Ban Rate ...</h3>` line.

## Constraints
- Do not touch `main/components/CreateIcicleGraph.tsx` or any icicle top tag bar ("BANS / Maps excluded", "PICKS / Maps selected").
- Keep the outer card containers, the bar charts, the big "BO1+BO3:" / "BO1:" / "BO3:" headings, the `<CreateIcicleGraph ... />` props, and all other markup intact.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
