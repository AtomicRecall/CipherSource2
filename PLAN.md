# PLAN: Implement stretched team info column with season search log

## Goal
In `main/components/CreateTeamProfile.tsx`, make the first column inside the `mt-2 flex` section stretch vertically to match the stats column and add a `flex-1` Team Info / Season Search panel that shows team details and why each checked season/division was or was not selected.

## Files
- main/components/CreateTeamProfile.tsx (edit only this file)
- Brain.md (edit: append one line under `## Recent changes`)
- STATE.md (edit: append one line under `## Done log`; leave `Current task:` line alone)

## Steps
1. In `main/components/CreateTeamProfile.tsx`, right after the state declaration `const [hoverBlocked, setHoverBlocked] = useState(false);` (around line 245), add:
   ```tsx
   const [seasonSearchInfo, setSeasonSearchInfo] = useState<
     { season: string; detail: string; ok: boolean }[]
   >([]);
   ```

2. In the auto-select `useEffect` (around lines 340–442):
   a. After `let cancelled = false;`, add `setSeasonSearchInfo([]);`.
   b. After `let foundDivision: string | null = null;`, add:
      ```tsx
      const searchLog: { season: string; detail: string; ok: boolean }[] = [];
      ```
   c. Inside the division loop, right after `if (cancelled) return;` that follows `const played = await teamPlayedMatchInSeason(...)`, add:
      ```tsx
      searchLog.push({
        season: String(season.season_number),
        detail: played
          ? `S${season.season_number} ${division.division_name} - finished match found, selected`
          : `S${season.season_number} ${division.division_name} - no finished matches played`,
        ok: played,
      });
      ```
      before `if (played) {`.
   d. Right before `if (foundSeason) {` (after the outer season loop closes), add:
      ```tsx
      for (const s of data.leagues[0].league_seasons_info) {
        if (
          Number(s.season_number) <= 60 &&
          !seasons.some(
            (x: any) => Number(x.season_number) === Number(s.season_number),
          )
        ) {
          searchLog.push({
            season: String(s.season_number),
            detail: `S${s.season_number} - skipped, no standings/divisions listed`,
            ok: false,
          });
        }
      }

      if (!foundSeason) {
        searchLog.push({
          season: "60",
          detail: "No season with finished matches found - defaulted to season 60",
          ok: false,
        });
      }

      setSeasonSearchInfo(searchLog);
      ```
   e. Leave the rest of the selection/fallback logic unchanged.

3. In the JSX, change the opening tag of the first column inside `<div className="mt-2 flex">` (the `<div>` at around line 1408, directly above `{needsPlaceholder ? (`) to:
   ```tsx
   <div className="w-70 flex-shrink-0 flex flex-col self-stretch">
   ```

4. Still in that same first column, insert the info panel just before its closing `</div>` (the closing tag at around line 1444, immediately after the `)}` that closes the `needsPlaceholder ? (...) : (...)` block). Replace the ending:
   ```tsx
                   )}
                  </div>
   ```
   with:
   ```tsx
                   )}
                   <div className="mt-2 flex-1 rounded-lg border bg-cumground p-3 text-white">
                     <p className="text-lg font-semibold mb-2">Team Info</p>
                     <div className="text-sm space-y-1 break-words">
                       <p>Team: {data.teamdata?.name ?? "Unknown"}</p>
                       <p>Team ID: {data.teamdata?.team_id ?? user}</p>
                       <p>Game: {data.teamdata?.game ?? "CS2"}</p>
                       <p>
                         Active roster:{" "}
                         {data.leagues?.[0]?.active_members?.length ?? 0}
                       </p>
                       <p>
                         ESEA seasons on record:{" "}
                         {data.leagues?.[0]?.league_seasons_info?.length ?? 0}
                       </p>
                       <p>Auto-selected season: S{thisSeason}</p>
                     </div>
                     <p className="text-lg font-semibold mt-4 mb-2">
                       Season Search
                     </p>
                     <div className="text-sm space-y-1 max-h-96 overflow-y-auto">
                       {seasonSearchInfo.length === 0 ? (
                         <p className="text-zinc-400">
                           No season search information yet.
                         </p>
                       ) : (
                         seasonSearchInfo.map((item, index) => (
                           <p
                             key={`${item.season}-${index}`}
                             className={
                               item.ok ? "text-green-400" : "text-zinc-400"
                             }
                           >
                             {item.detail}
                           </p>
                         ))
                       )}
                     </div>
                   </div>
                  </div>
   ```
   Ensure the first column's closing `</div>` remains exactly once and the second column `<div className="ml-1 flex-1">` / `<CreateStatsPage ... />` is untouched.

5. Append a short line to `Brain.md` under `## Recent changes` and to `STATE.md` under `## Done log` describing the stretched first column, season search diagnostics, and team info panel. Do not change any other lines in those files, especially `Current task:` in STATE.md.

## Constraints
- Do not change `handleSelectionChange`, `thisSeason` selection rules, roster cards, `#FartSniffer`, or `CreateStatsPage`.
- Do not add dependencies or modify other source files.
- Keep TypeScript clean even though `ignoreBuildErrors` is true.

## Acceptance check
`cd main && npm run build && findstr /C:"Season Search" components\CreateTeamProfile.tsx && findstr /C:"seasonSearchInfo" components\CreateTeamProfile.tsx`
