# PLAN: Move misplaced Team Info / Season Search panel into the match column

## Goal
The Team Info / Season Search panel was inserted by mistake inside the season dropdown button JSX (around lines 981–1018), which breaks the season dropdown button and hides the panel. Remove that misplaced block and place the same panel inside the first column of the `mt-2 flex` section (around lines 1480–1516), so the first column stretches to the stats column and the season button works again.

## Files
- main/components/CreateTeamProfile.tsx (edit: remove the panel block from the dropdown button area, insert it into the `mt-2 flex` first column)
- Brain.md (edit: append one line under `## Recent changes`)
- STATE.md (edit: append one line under `## Done log`; leave `Current task:` line alone)

## Steps
1. In `main/components/CreateTeamProfile.tsx`, delete the entire misplaced panel block from line 981 through line 1018 (the block starting with `<div className="mt-2 flex-1 rounded-lg border bg-cumground p-3 text-white">` and ending with its matching `</div>` right before the `</div>` at line 1019 that closes the season logo wrapper). After deleting it, the dropdown season icon return block must read:
   ```tsx
   {isLoading && (
     <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
       <div className="bg-black/50 rounded-full p-1">
         <svg ...>
           ...
         </svg>
       </div>
     </div>
   )}
   </div>
   );
   })}
   ```
   Do NOT delete any other lines in the dropdown/Button area; the `</div>` at line 1019, `);` at line 1020, and `})}` at line 1021 must stay.

2. In the `mt-2 flex` section (around lines 1473–1527), locate the closing of the first column:
   ```tsx
                         </div>
                       )}
                     </div>
                   </>
                 )}
   ```
   (inside `<div className="w-70 flex-shrink-0 flex flex-col self-stretch">`, immediately after the `needsPlaceholder ? (...) : (...)` conditional).
   Insert the panel right before the first column's closing `</div>` (the one directly above `</>`), so the result is:
   ```tsx
                         </div>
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
                   </>
                 )}
   ```
   Make sure the panel is a sibling of the `needsPlaceholder`/`uiNode` content inside `<div className="w-70 flex-shrink-0 flex flex-col self-stretch">`, NOT inside any inner div and NOT inside the Dropdown/Button. Keep the second column `<div className="ml-1 flex-1">` and `<CreateStatsPage ... />` unchanged.

3. Verify the file no longer contains the panel inside the dropdown region (there must be exactly one `Season Search` block, and it must appear after `<div className="w-70 flex-shrink-0 flex flex-col self-stretch">`).

4. Append a short line to `Brain.md` under `## Recent changes` and to `STATE.md` under `## Done log` describing moving the Team Info / Season Search panel into the stretched match column and fixing the season dropdown button. Do not change any other lines in those files, especially `Current task:` in STATE.md.

## Constraints
- Do not change any state logic, auto-select effect logic, dropdown handlers, roster cards, `#FartSniffer`, or `CreateStatsPage`.
- Do not add dependencies or modify other source files.
- Keep TypeScript/JSX clean even though `ignoreBuildErrors` is true.

## Acceptance check
`cd main && npm run build`
