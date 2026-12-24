# PLAN: Show ESEA Season 60

## Goal
Make the current ESEA season 60 in the FACEIT account card, and make the team page auto-select the newest season that has standings.

## Files
- main/lib/faceit-auth.ts  (edit: `ESEA_CURRENT_SEASON`)
- main/app/api/auth/faceit/me/route.ts  (edit: fallback `esea` object)
- main/components/CreateTeamProfile.tsx  (edit: `thisSeason` and the auto-select effect near lines 360-378)

## Steps
1. In `main/lib/faceit-auth.ts` change `export const ESEA_CURRENT_SEASON = 58;` to `export const ESEA_CURRENT_SEASON = 60;`.
2. In `main/app/api/auth/faceit/me/route.ts` import `ESEA_CURRENT_SEASON` from the existing `lib/faceit-auth` import line, and replace `season: 58,` with `season: ESEA_CURRENT_SEASON,`.
3. In `main/components/CreateTeamProfile.tsx` change `let thisSeason = 58;` to `let thisSeason = 60;`.
4. In the same file, replace the code from the comment `// Try configured thisSeason first; ...` through the end of the `if (!trySelectSeasonAndDivision(...)) { ... }` block with:
```ts
      // Pick the newest season (up to thisSeason) that has standings
      const seasonObj = data.leagues[0].league_seasons_info
        .filter(
          (s: any) =>
            Number(s.season_number) <= thisSeason && s.season_standings?.[0]?.[0],
        )
        .sort((a: any, b: any) => Number(b.season_number) - Number(a.season_number))[0];

      if (seasonObj) {
        const primary = Number(seasonObj.season_number);
        const standings = seasonObj.season_standings[0];

        if (
          !trySelectSeasonAndDivision(primary, standings[0].division_name) &&
          standings[1]
        ) {
          trySelectSeasonAndDivision(primary, standings[1].division_name);
        }
      }
```

## Constraints
- Change nothing else. Do not touch the `season={58}` props in `CreateStatsPage.tsx`.
- Do not create or download any image files. No new dependencies.

## Acceptance check
`cd main && npm run build`
