# PLAN: Collapsible left-to-right FACEIT active roster drawer (#FartSniffer)

## Goal
Turn the FACEIT active roster card (`#FartSniffer` inside `#PoopEater`) in `main/components/CreateTeamProfile.tsx` into a horizontal drawer that stays open until a season finishes loading, then collapses to a left-side FACEIT trigger that expands rightwards on hover or click, and remove the duplicate `id="FartSniffer"` on the stats wrapper.

## Files
- main/components/CreateTeamProfile.tsx (edit: add drawer state/effect, wrap `#FartSniffer` contents in a left-to-right collapsible trigger + grid container, remove duplicate `id="FartSniffer"` on line 1327)

## Steps
1. In `CreateTeamProfile` (`main/components/CreateTeamProfile.tsx`, near line 233 after `needsPlaceholder`), add four boolean states defaulted to `false`: `hasLoadedSeason`, `isRosterHovered`, `isRosterPinned`, and `hoverBlocked`, plus `const isRosterOpen = !hasLoadedSeason || isRosterPinned || isRosterHovered;`.
2. In `loadProfile` (around line 312), reset `hasLoadedSeason`, `isRosterHovered`, `isRosterPinned`, and `hoverBlocked` to `false`. Add a `useEffect` depending on `[selectedKeys.size, navLoading, uiNode.length]` that resets those four states to `false` when `selectedKeys.size === 0`, and sets `hasLoadedSeason` to `true` when `!navLoading && uiNode.length > 0`.
3. Update `<Card ... id="FartSniffer">` inside `#PoopEater` (around lines 1152–1273):
   - Remove `gap-3` and `min-w-max` from `<Card>` itself and keep `flex-row items-center border rounded-lg bg-cumground mt-1 mr-2 flex-shrink-0 overflow-hidden`.
   - Attach `onMouseEnter={() => { if (hasLoadedSeason && !hoverBlocked) setIsRosterHovered(true); }}` and `onMouseLeave={() => { setIsRosterHovered(false); setHoverBlocked(false); }}` on `<Card id="FartSniffer">` so moving the mouse across the expanded roster keeps it open.
   - Replace the standalone FACEIT `<Image>` on the left with a `<button type="button">` trigger (`self-stretch flex flex-col items-center justify-center flex-shrink-0 bg-transparent border-0 px-2.5 py-2` plus `cursor-pointer hover:bg-white/10 transition-colors` when `hasLoadedSeason` is `true`, `aria-expanded={isRosterOpen}`, `aria-label="Toggle FACEIT active roster"`). Its `onClick` returns early if `!hasLoadedSeason`; otherwise if `isRosterPinned` is `true` it sets `isRosterPinned(false)`, `isRosterHovered(false)`, and `hoverBlocked(true)`, else it sets `isRosterPinned(true)`. Inside the button render the `35x35` `images/FACEIT.png` `<Image>` (keeping `ml-2 mb-11` only when `!hasLoadedSeason` or centering cleanly when `hasLoadedSeason` is `true`), and when `hasLoadedSeason` is `true` render a small right-pointing chevron SVG (`rotate-180` when `isRosterOpen` is `true`) underneath it.
   - Wrap the roster body (`active_members` players, `SUBS:` label, and substitutes) in a horizontal CSS-grid drawer right of the trigger: outer `<div className={`grid min-w-0 transition-[grid-template-columns,opacity] duration-300 ease-in-out ${isRosterOpen ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0 pointer-events-none"}`} aria-hidden={!isRosterOpen}>`, middle `<div className="overflow-hidden min-w-0">`, and inner `<div className="flex flex-row gap-3 items-center min-w-max pl-2 pr-1">`. Keep all existing player, captain, sub, and `OpenPlayerName` markup intact.
4. On line 1327 (`<div className="ml-1 flex-1" id="FartSniffer">` wrapping `<CreateStatsPage ... />`), remove `id="FartSniffer"` so `#FartSniffer` is unique in the DOM.

## Constraints
- Do not change `#PoopEater`, `addRosterForSeason`, `removeRosterForSeason`, `sortRostersBySeason`, or `OpenPlayerName`.
- Do not add new dependencies.
- Keep existing element classes/IDs intact except as specified above.

## Acceptance check
`cd main && npm run build`
