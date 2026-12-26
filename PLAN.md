# PLAN: Hide season testing/debug info when a team profile first loads

## Goal
When a team's profile loads, the user should only see the correctly auto-selected season — remove the visible "Season Search" debug panel, the season-log state behind it, and the season-testing console output that leaks the selection process.

## Files
- `main/components/CreateTeamProfile.tsx` (edit: remove debug card, `seasonSearchInfo` state and its setters)
- `main/components/FetchProfile.js` (edit: silence active season-related console.logs)

## Steps
1. In `main/components/CreateTeamProfile.tsx`:
   a. Delete the `seasonSearchInfo` state declaration at line 256:
      `const [seasonSearchInfo, setSeasonSearchInfo] = useState<{ season: string; detail: string; ok: boolean }[]>([]);`
   b. In the auto-select effect (starts at the `// Auto-select thisSeason when data is loaded` comment, line ~352), remove `setSeasonSearchInfo([]);` (line 362) and every other `setSeasonSearchInfo(...)` call inside that effect (search the file for `setSeasonSearchInfo` — each call adds an entry to the visible search log). Delete the whole statement each time, keeping the surrounding if/else blocks valid.
   c. In the JSX near the bottom of the file (~lines 1449–1548), delete the entire debug card/section that contains:
      - `<p>Game: {data.teamdata?.game ?? "CS2"}</p>`
      - `<p>Active roster: ...</p>`
      - `<p>ESEA seasons on record: ...</p>`
      - `<p>Auto-selected season: S{thisSeason}</p>`
      - the `Season Search` heading (`<p className="text-lg font-semibold mt-4 mb-2">Season Search</p>`)
      - the `seasonSearchInfo.map(...)` list block and its "No season search information yet." fallback
      Remove the whole wrapping Card/div of that debug section (match opening and closing tags correctly). Keep every other card and the surrounding page layout intact.
   d. Do NOT touch the season dropdown rendering, the auto-selection logic (`trySelectSeasonAndDivision`, the fallback season selection), `handleSelectionChange`, the `seasonHasRecord`/`seasonGroupHasRecord`/`standingHasRecord` helpers, or any element ids/classes used by the direct DOM manipulation code.
2. In `main/components/FetchProfile.js`, comment out the active (uncommented) console.log lines so season testing no longer prints in the browser console:
   - line 6: `console.log("🔑 Using API headers:", ...)`
   - line 12: `console.log("📡 API Response status:", ...)`
   - line 56: `console.log("🏆 Organized League Season Info:", ...)`
   Leave every other file's console.logs alone.

## Constraints
- No new dependencies; no restyling — only removal of the debug section and console spam.
- Preserve the existing auto-select behavior (still auto-picks the newest season with a record).
- `main/components/CreateTeamProfile.tsx` must remain valid TSX after removing the state and JSX block.
- Do not change any other component.

## Acceptance check
`cd main && npm run build`
