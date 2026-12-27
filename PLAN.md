# PLAN: Fantasy players come from match history, not the FACEIT roster

## Goal
Each team's player list in `/api/data/fantasy` is every player who played for that team in any stored match, with stats from those matches only.

## Files
- main/app/api/data/fantasy/route.ts  (edit: `accumulatePlayerStats` and the player-building loop)
- main/public/src/fantasy.js  (edit: the player grid empty state only)

## Steps
1. In `route.ts`, make `accumulatePlayerStats` group by team and then player: `Map<teamId, Map<playerId, entry>>`. The team id is `round.teams[].team_id`, and only ids of stored teams count (`teamdata.team_id`). `entry` = `{ maps, sums, nickname, avatar, skill_level, lastPlayed }`. Remove the `memberIds` filter and the `allMemberIds` set.
2. Take `nickname` from the match stats player. Take `avatar` and `skill_level` (`game_skill_level`) from the same `player_id` in `match.teamMatchData.teams.faction1.roster` or `faction2.roster`. Use `match.teamMatchData.started_at` as `lastPlayed`, so the newest match's values win and an empty value never overwrites a filled one.
3. Build each team's `players` from that team's map entries, NOT from `teamdata.members`. For each one, look up `member` = the `teamdata.members` item with `user_id === playerId` (may be undefined). Output `{ ...member, user_id: playerId, nickname, avatar, skill_level, country: member?.country, membership_type: member?.membership_type, faceit_url, captain: playerId === teamdata.leader, maps, stats: { averages, totals } }`.
4. Value priority: nickname and avatar come from `playersRaw[teamId][playerId]` (parsed `json`), then the match entry, then `member`. `skill_level` comes from `member`, then the match entry. `faceit_url` is `member?.faceit_url`, else `https://www.faceit.com/en/players/` + `encodeURIComponent(nickname)`.
5. Sort players by `maps` descending, then by nickname.
6. In `fantasy.js`, when a team's `players` array is empty, show "No saved matches for this team yet." in place of the player grid. Make sure missing country, skill level or membership type renders nothing (no "undefined").

## Constraints
- Keep the `GET` try/catch wrapper, the response shape and `lifetime`, `maps`, `seasons`, `info`.
- TypeScript errors are ignored by the build, so check that every variable used in `route.ts` is declared in scope (inside the output loop the division name is `name`; keep `division: name`).

## Acceptance check
`cd main && node --check public/src/fantasy.js && npm run build`
