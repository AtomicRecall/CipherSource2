# PLAN: Fix unclickable `.menu` home button on team pages

## Goal
Make the `.menu` home button (`MenuButton` in `main/components/returnButton.tsx`) clickable and hoverable on team pages by stopping the full-width `SearchText` overlay div in `CreateTeamProfile.tsx` from covering it and intercepting pointer events, and giving `.menu` an explicit `z-index`.

## Files
- main/public/src/returnButton.css (edit: add `z-index: 20;` to `.menu`)
- main/components/CreateTeamProfile.tsx (edit: add `pointer-events-none` to the full-width `SearchText` overlay wrapper on line 747 and wrap `<SearchText />` in `pointer-events-auto`)

## Steps
1. In `main/public/src/returnButton.css`, add `z-index: 20;` inside the `.menu` rule (so the button stacks above the `z-index: auto` sibling overlay inside the team page `<section>`). Do not change `.menu`'s position, transform, size, colors, transition, or any other rule in the file.
2. In `main/components/CreateTeamProfile.tsx`, around lines 747–749, update:
   ```tsx
        <div className="absolute top-0 w-full flex justify-center items-center -mt-13.5">
          <SearchText />
        </div>
   ```
   to:
   ```tsx
        <div className="absolute top-0 w-full flex justify-center items-center -mt-13.5 pointer-events-none">
          <div className="pointer-events-auto">
            <SearchText />
          </div>
        </div>
   ```
   so the empty left/right sides of the full-width search bar row cannot block pointer events on `.menu`, while `<SearchText />` stays fully clickable and interactive.

## Constraints
- Do not touch any other CSS rules, element ids, class names, or layout spacing.
- Do not modify `main/components/returnButton.tsx`, `main/app/[team_id]/page.tsx`, or `main/components/SearchText.tsx`.
- No new dependencies.
- Keep `main/components/CreateTeamProfile.tsx` formatting consistent with the surrounding JSX.

## Acceptance check
`cd main && npm run build`

Why it was unclickable: on team pages (`main/app/[team_id]/page.tsx`), `.menu` is `position: absolute` with no `z-index` and sits earlier in the DOM than `CreateTeamProfile`. Inside `CreateTeamProfile.tsx` (line 747), the full-width `SearchText` container (`absolute top-0 w-full ... -mt-13.5`) overlays the top strip directly over `.menu` and intercepts all hover and click events.
