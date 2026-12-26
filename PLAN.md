# PLAN: Exclude 0-0 seasons from the season choosing pool

## Goal
Seasons/divisions whose standings record is 0-0 must not appear in the ESEA season dropdown or be considered during auto-selection.

## Files
- `main/components/CreateTeamProfile.tsx` (edit: add record helpers, filter auto-select pool and dropdown groups/items)

## Steps
1. Near the top of `main/components/CreateTeamProfile.tsx` (after the `SEASON_LOGO_SMALL` constant, ~line 34), add three helpers:
   - `standingHasRecord(entry)`: returns `((Number(entry?.wins) || 0) + (Number(entry?.losses) || 0)) > 0`.
   - `seasonGroupHasRecord(group)`: returns `Array.isArray(group) && group.some(standingHasRecord)`.
   - `seasonHasRecord(season)`: returns `Array.isArray(season?.season_standings) && season.season_standings.some(seasonGroupHasRecord)`.
2. In the auto-select effect (~lines 382-439):
   - Add `&& seasonHasRecord(s)` to the `.filter(...)` that builds `const seasons = ...` (keep the existing `<= 60` and standings-length conditions).
   - Inside `for (const group of season.season_standings)` (~line 397), add `if (!seasonGroupHasRecord(group)) continue;` before iterating divisions, so 0-0 groups are never passed to `teamPlayedMatchInSeason` or logged as searched.
   - In the follow-up loop over `data.leagues[0].league_seasons_info` (~lines 426-439), exclude seasons that are 0-0 from `searchLog` (e.g., add `&& !(s.season_standings?.length > 0 && !seasonHasRecord(s))` to the `if`, or split the condition) so 0-0 seasons are not reported as "no standings/divisions listed".
3. In the dropdown rendering (~lines 1000-1277):
   - When building `standing` from `league.season_standings`, only push `poopfart` when `seasonGroupHasRecord(poopfart)` is true.
   - In the `else` branch that maps `eachDivision` into `divisionItems` (~line 1150), change it to filter with `.filter(standingHasRecord)` before `.map(...)`, so any individual 0-0 stage/division entry is omitted.
   - Keep the combined `eachDivision["0"]`/`eachDivision["1"]` branch as-is; the group-level filter above already drops combined entries where both stages are 0-0.

## Constraints
- Do not change `FetchProfile.js`, data fetching, selection handling, match loading, or any other files.
- Do not remove seasons with a nonzero record even if one stage (e.g., playoffs) is 0-0; only omit entries/groups whose combined wins + losses are 0.
- Preserve existing dropdown keys, labels, layout, and season/division naming.
- No new dependencies.

## Acceptance check
`cd main && npm run build`
