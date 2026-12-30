# PLAN: Hover X on loading season item and remove old Cancel button

## Goal
Replace the standalone Cancel button next to the season dropdown with an inline hover/highlight `×` icon in place of the loading spinner on any loading season `DropdownItem`, so highlighting a loading season shows an `×` and clicking it cancels the load and discards its grabbed data.

## Files
- `main/components/CreateTeamProfile.tsx` (edit: remove the old Cancel button and unused `handleCancelSearch`/`cancelAutoFind` helpers; swap the loading spinner for an `×` icon when a loading `DropdownItem` is highlighted/hovered)

## Steps
1. In `main/components/CreateTeamProfile.tsx`, remove the standalone `Cancel` `<Button>` rendered next to `</Dropdown>` (lines 1390–1398).
2. Remove the now-unused `handleCancelSearch` and `cancelAutoFind` functions (keep `autoFindControllerRef`, `autoFindDoneRef`, `seasonControllersRef`, `cancelSeasonLoad`, and the `loadingRemoved` cancellation logic in `handleSelectionChange` intact).
3. In both `DropdownItem` branches inside `<DropdownMenu>` (the combined regular/PO branch and the `divisionItems` branch):
   - Update `className` when `isLoading` is true to `"group/loading opacity-60"`.
   - In `endContent` when `isLoading` is true, keep the wrapper `<div className="mr-2 flex items-center" title="Click to cancel">` containing:
     - The existing spinner `<svg>` with `group-hover/loading:hidden group-data-[hover=true]/loading:hidden group-data-[focus=true]/loading:hidden` added to its `className`.
     - An `×` `<svg>` (`viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `strokeWidth="2.5"`, `strokeLinecap="round"`, `strokeLinejoin="round"`, `<path d="M18 6L6 18M6 6l12 12" />`, `aria-label="Cancel loading season"`) with `className="hidden group-hover/loading:block group-data-[hover=true]/loading:block group-data-[focus=true]/loading:block h-4 w-4 text-red-400"`.

## Constraints
- Do not change `cancelSeasonLoad` or the abort/data-deletion behavior.
- Do not modify any other files or add new dependencies.
- Keep clicking a loading `DropdownItem` wired through `onSelectionChange={handleSelectionChange}` so clicking it cancels the load and discards grabbed data.

## Acceptance check
`cd main && npm run build`
