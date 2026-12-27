# PLAN: Firebase Realtime Database storage for team data

## Goal
Team page data goes through Next.js API routes that save it in Firebase Realtime Database. Finished matches and player names are read from the database first; team profile and match lists are checked live on each search, with the database as fallback.

## Files
- main/package.json  (edit: add dependency)
- main/lib/firebase-db.ts  (create)
- main/app/api/data/match/[id]/route.ts  (create)
- main/app/api/data/player/[id]/route.ts  (create)
- main/app/api/data/team/[id]/route.ts  (create)
- main/app/api/data/matches/route.ts  (create)
- main/components/FetchGameStats.js, FetchLatestUsername.js, FetchProfile.js, FetchUpcomingMatches.js  (edit)
- main/components/CreateTeamProfile.tsx  (edit: the FetchLatestUsername call near line 714)

## Steps
1. In `main/package.json` dependencies add `"firebase-admin": "^13.0.0"`.
2. Create `main/lib/firebase-db.ts` (server only). Import `initializeApp, getApps, cert` from `firebase-admin/app`, `getDatabase` from `firebase-admin/database`, `readFileSync` from `fs`.
   - Internal `db()`: raw = `process.env.FIREBASE_SERVICE_ACCOUNT`, or else the contents of the file at `process.env.FIREBASE_SERVICE_ACCOUNT_PATH`. If neither is set, return null. Initialize once (`getApps().length`) with `credential: cert(JSON.parse(raw))` and `databaseURL: process.env.FIREBASE_DATABASE_URL || "https://faceithltv-b9b0f-default-rtdb.firebaseio.com/"`. Do nothing at import time.
   - Export `readData(path): Promise<any | null>`: get `path`, return `JSON.parse(val.json)` or null.
   - Export `writeData(path, data)`: set `{ json: JSON.stringify(data), updatedAt: Date.now() }`. Data is stored as a string because Realtime Database drops empty arrays and rejects some key characters.
   - Export `removeData(path)`.
   - All three exports wrap everything in try/catch, log with `console.warn`, never throw, and give up after 5 seconds using `Promise.race` (read returns null).
   - Export `isValidId(id)`: `typeof id === "string" && /^[A-Za-z0-9_-]+$/.test(id)`.
3. All four routes: export `async function GET(request: Request, ...)`, use `NextResponse.json`, add `export const dynamic = "force-dynamic"`, return status 400 if an id fails `isValidId`. Dynamic params are typed `{ params }: { params: Promise<{ id: string }> }` and awaited.
4. `match/[id]/route.ts`:
   - `readData("matches/<id>")`; if found, return it.
   - Otherwise move the three fetches from `FetchGameStats.js` (history proxy, match, match stats), including the 404 handling, `skipPrinting` and the winner-to-faction_id conversion, into this route. Return `{ PicksAndBans, matchData, teamMatchData, skipPrinting }` without seasonNum or Division. On a non-404 error return `{ error }` with status 502.
   - Call `writeData` only if `!skipPrinting && teamMatchData.status === "FINISHED"`.
5. Replace the body of `FetchGameStats.js` (same signature and default export): fetch `/api/data/match/${matchid}`, throw if `!res.ok`, parse JSON, set `result.matchData.seasonNum = seasonNum` and `result.matchData.Division = seasonDiv`, return result. Remove the now-unused import.
6. `player/[id]/route.ts`: `teamId` comes from the query string (validate it). `readData("players/<teamId>/<id>")`; if found, return it. Otherwise fetch `https://open.faceit.com/data/v4/players/<id>` with `getFaceitHeaders()`; if not ok return status 502; else build `{ nickname, avatar }`, `writeData` it and return it.
7. `FetchLatestUsername.js`: signature `fetchLatestUsername(playerId, teamId)`; fetch `/api/data/player/${playerId}?teamId=${teamId}`; keep returning the parsed object, or null on any error. Remove the unused import.
8. In `CreateTeamProfile.tsx` pass `data.teamdata?.team_id` as the second argument of `FetchLatestUsername(player.player_id, ...)`.
9. `team/[id]/route.ts`: move the whole fetch and season-grouping logic of `FetchProfile.js` into this route, producing `{ teamdata, teamstats, leagues }`.
   - Always fetch live. On success, `old = await readData("teams/<id>")`. If `JSON.stringify(old) !== JSON.stringify(result)`, `writeData("teams/<id>", result)` and `removeData("players/<id>")`. Return result.
   - On any fetch error, return the stored copy if there is one, else `{ error }` with status 502.
10. Replace the body of `FetchProfile.js` (same default export): fetch `/api/data/team/${teamId}`, throw if `!res.ok`, return `res.json()`. Remove the unused import.
11. `matches/route.ts`: read `teamId` and `champID` from the query (validate both). Fetch `https://cipher-virid.vercel.app/api/ChampionshipMatchesProxy?teamId=...&champID=...`.
    - If ok: parse, `writeData("championships/<champID>/<teamId>", json)`, return it.
    - If it fails or throws: return the stored copy if present, else `{ error }` with the upstream status (502 if it threw).
12. In `FetchUpcomingMatches.js` change only the URL to `/api/data/matches?teamId=${teamId}&champID=${champID}` and delete the stray labelled URL line after the fetch. It must still return the Response object.

## Constraints
- Do not change what the four Fetch functions return to their callers.
- The app and the build must work with no Firebase environment variables (the database is simply skipped).
- Do not create `.env.local` or any key file, and put no credentials in code.
- Do not touch the static pages in `main/public/`.
- No dependencies other than `firebase-admin`.

## Acceptance check
`cd main && npm install && npm run build`
