# PLAN: Fantasy page showing stored team and player data by division

## Goal
`/fantasy` tells visitors that more information from more teams is needed before the league is made, then shows everything stored about each team and player, grouped by division.

## Files
- main/lib/firebase-db.ts  (edit: add one function)
- main/app/api/data/fantasy/route.ts  (create)
- main/public/fantasy.html  (edit)
- main/public/src/fantasy.js  (create)
- main/public/src/fantasy.css  (create)

## Steps
1. In `firebase-db.ts`, add `export async function readRaw(path: string): Promise<any | null>`. It uses `db()`, does `database.ref(path).once("value")` with its own 15s timeout, returns `snap.val()`, returns null when the DB is not configured or on any error, and never throws. Do not change existing functions.
2. Create `route.ts` (`export const dynamic = "force-dynamic"`, `GET`). Read `readRaw("teams")`, `readRaw("players")`, `readRaw("matches")`. Stored leaves look like `{ json: string, updatedAt: number }`: `teams/{teamId}`, `matches/{matchId}`, `players/{teamId}/{playerId}`. Parse each `json` inside try/catch and skip bad entries. Make no FACEIT calls.
3. Data shapes: team = `{ teamdata, teamstats: { lifetime, segments }, leagues }`. `teamdata` is the FACEIT team object (`team_id, name, nickname, avatar, cover_image, description, leader, website, facebook, twitter, youtube, faceit_url, team_type, verified, game, members[]`). Members have `user_id, nickname, avatar, country, skill_level, membership_type, faceit_url`. Seasons are in `leagues[0].league_seasons_info[]`, each `{ season_number, season_standings }`, where `season_standings` is an array of arrays of `{ division_name, wins, losses, ... }` (apply `.flat()`). Handle any missing field with `?.`.
4. Match = `{ teamMatchData, matchData, PicksAndBans }`. Player stats are in `matchData.rounds[].teams[].players[]` = `{ player_id, nickname, player_stats }`, with string values. For each `player_id` (equal to member `user_id`), count `maps`, and for every numeric `player_stats` key compute `average` per map, plus `total` unless the key contains `%`, `Ratio`, `ADR`, `Average` or `Rate`. For `Result` (1 = win) the total is the map wins. Count each match id once.
5. A team's division: take the highest `season_number` that has a standing with `wins + losses > 0`, and use the `division_name` of that season's standing with the most games. Fallback `"Unknown division"`.
6. A player's nickname and avatar: prefer `players/{teamId}/{user_id}` over the member object. `captain` = `user_id === teamdata.leader`.
7. Respond with `{ divisions: [{ name, teams: [{ info, division, lifetime, maps: segments, seasons: [{ season, standings }], players: [{ ...member, captain, maps, stats }] }] }] }`. `info` is `teamdata` without `members`. Sort divisions by the first case-insensitive match in the order Elite, Advanced, Main, Intermediate, Entry, Open, then others alphabetically, with Unknown last. Sort teams by name and seasons newest first.
8. In `fantasy.html`, keep the head links, the "FACEIT Fantasy" h1 and the home button. Add `<link href="./src/fantasy.css" rel="stylesheet" />`. Replace the coming-soon h3 with `<div class="fantasy-notice">We need more information from more teams before we can make the league.</div>`. After `.intro` (not inside it, but inside `.container`), add `<div id="fantasy-data" class="fantasy-data"><p>Loading teams...</p></div>`, and load `./src/fantasy.js` at the end of body.
9. `fantasy.js`: an IIFE that fetches `/api/data/fantasy`. Build the DOM with `createElement` and `textContent` only, never `innerHTML` with data. Only use URLs starting with `https://` for links and images, and use `images/DEFAULT.jpg` when an avatar is missing or fails to load. Show one section per division (heading with team count) holding team cards.
10. Each team card: cover image, avatar, name, tag, a verified badge, description, type, game, FACEIT and social links (replace `{lang}` in FACEIT URLs with `en`), and the headline lifetime stats as tiles. Add `<details>` blocks for "All team stats" (every lifetime key; join arrays with ", "), "Map stats" (every segment: label, image, every stat), "Season history" (every season and every primitive field of each standing) and "More details" (every other primitive field of `info`).
11. Each team card also has a player grid. Each player shows avatar, nickname, captain badge, country, skill level, membership type and FACEIT link. It shows tiles for maps played, K/D, ADR, HS % and kills per map, then `<details>` "All stats" with every average and total. With no match data, show "No match stats saved yet".
12. If there are no teams, show "No team data has been collected yet." If the fetch fails, show "Could not load team data."
13. `fantasy.css`: scope under `.home-page`. Use the dark cards and `#FF6900` accents from `home.css`, responsive CSS grids, `.fantasy-data` with max-width 1200px, centered, padding 16px, white text. The global stylesheet sets `h2 { top:-40px; position:relative; color:grey }`, so override it inside `.fantasy-data` (`top:0`, white). Style `.fantasy-notice` as a centered orange-bordered banner.

## Constraints
- No new dependencies. Do not change `home.css`, `home.html`, `next.config.js` or other API routes.

## Acceptance check
`cd main && node --check public/src/fantasy.js && npm run build`
