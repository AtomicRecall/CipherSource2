import { NextResponse } from "next/server";
import { readRaw } from "../../../../lib/firebase-db";

export const dynamic = "force-dynamic";

const DIVISION_ORDER = ["Elite", "Advanced", "Main", "Intermediate", "Entry", "Open"];
const STAT_EXCLUDE = /%|Ratio|ADR|Average|Rate/i;

function parseLeaf(obj: any, key: string): any | null {
  const leaf = obj?.[key];
  if (!leaf || typeof leaf !== "object") return null;
  try {
    return JSON.parse(leaf.json);
  } catch {
    return null;
  }
}

function divisionKey(name: string | null | undefined): [number, string] {
  const n = (name || "").trim();
  const lower = n.toLowerCase();
  const idx = DIVISION_ORDER.findIndex((d) => d.toLowerCase() === lower);
  if (idx !== -1) return [idx, ""];
  if (n === "") return [7, ""];
  return [6, n];
}

function teamDivision(team: any): string {
  const seasons = team?.leagues?.[0]?.league_seasons_info || [];
  let bestSeason = -1;
  let bestStandings: any[] = [];
  for (const si of seasons) {
    const sn = Number(si?.season_number);
    const standings = Array.isArray(si?.season_standings) ? si.season_standings.flat() : [];
    const hasRecord = standings.some((s) => Number(s?.wins || 0) + Number(s?.losses || 0) > 0);
    if (hasRecord && sn > bestSeason) {
      bestSeason = sn;
      bestStandings = standings;
    }
  }
  if (bestSeason === -1) return "Unknown division";
  let best: any = null;
  let bestGames = -1;
  for (const s of bestStandings) {
    const games = Number(s?.wins || 0) + Number(s?.losses || 0);
    if (games > bestGames) {
      bestGames = games;
      best = s;
    }
  }
  return best?.division_name || "Unknown division";
}

function teamSeasons(team: any): { season: number | null; standings: any[] }[] {
  const seasons = team?.leagues?.[0]?.league_seasons_info || [];
  return seasons
    .map((si) => ({
      season: si?.season_number != null ? Number(si.season_number) : null,
      standings: Array.isArray(si?.season_standings) ? si.season_standings.flat() : [],
    }))
    .sort((a, b) => Number(b.season || -1) - Number(a.season || -1));
}

interface PlayerEntry {
  maps: number;
  sums: Record<string, number>;
  nickname?: string;
  avatar?: string;
  skill_level?: number;
  lastPlayed?: string | null;
}

function accumulatePlayerStats(matchesRaw: any, storedTeamIds: Set<string>) {
  const byTeam = new Map<string, Map<string, PlayerEntry>>();
  const matches = matchesRaw || {};
  for (const matchId of Object.keys(matches)) {
    const match = parseLeaf(matches, matchId);
    if (!match) continue;
    const teamMatchData = match?.teamMatchData || {};
    const started_at = teamMatchData.started_at;
    const teamsData = teamMatchData.teams || {};
    const roster1 = Array.isArray(teamsData.faction1?.roster) ? teamsData.faction1.roster : [];
    const roster2 = Array.isArray(teamsData.faction2?.roster) ? teamsData.faction2.roster : [];
    const rounds = match?.matchData?.rounds || [];
    for (const round of rounds) {
      for (const t of round.teams || []) {
        const teamId = String(t?.team_id || "");
        if (!storedTeamIds.has(teamId)) continue;
        let teamMap = byTeam.get(teamId);
        if (!teamMap) {
          teamMap = new Map();
          byTeam.set(teamId, teamMap);
        }
        for (const p of t.players || []) {
          const pid = String(p?.player_id || "");
          if (!pid) continue;
          let entry = teamMap.get(pid);
          if (!entry) {
            entry = { maps: 0, sums: {} };
            teamMap.set(pid, entry);
          }
          entry.maps += 1;
          const ps = p?.player_stats || {};
          for (const [key, val] of Object.entries(ps)) {
            const num = Number(val);
            if (!Number.isFinite(num)) continue;
            entry.sums[key] = (entry.sums[key] || 0) + num;
          }
          const roster = roster1.concat(roster2);
          const rp = roster.find((r: any) => String(r?.player_id) === pid);
          if (started_at != null && (entry.lastPlayed == null || started_at >= entry.lastPlayed)) {
            if (p?.nickname) entry.nickname = p.nickname;
            if (rp?.avatar) entry.avatar = rp.avatar;
            if (rp?.game_skill_level != null) entry.skill_level = rp.game_skill_level;
            entry.lastPlayed = started_at;
          } else {
            if (!entry.nickname && p?.nickname) entry.nickname = p.nickname;
            if (!entry.avatar && rp?.avatar) entry.avatar = rp.avatar;
            if (entry.skill_level == null && rp?.game_skill_level != null) entry.skill_level = rp.game_skill_level;
          }
        }
      }
    }
  }
  return byTeam;
}

async function buildResponse() {
  const teamsRaw = (await readRaw("teams")) || {};
  const playersRaw = (await readRaw("players")) || {};
  const matchesRaw = (await readRaw("matches")) || {};

  const teamIds = Object.keys(teamsRaw || {});
  const teams: any[] = [];
  const storedTeamIds = new Set<string>();

  for (const teamId of teamIds) {
    const team = parseLeaf(teamsRaw, teamId);
    if (!team || !team?.teamdata) continue;
    const teamdata = team.teamdata;
    if (teamdata.team_id) storedTeamIds.add(String(teamdata.team_id));
    teams.push({ teamId, teamdata, teamstats: team.teamstats || {}, leagues: team.leagues });
  }

  const playersByTeam = accumulatePlayerStats(matchesRaw, storedTeamIds);

  const divisionsMap = new Map<string, any[]>();
  for (const t of teams) {
    const division = teamDivision(t);
    if (!divisionsMap.has(division)) divisionsMap.set(division, []);
    divisionsMap.get(division)!.push(t);
  }

  const divisions: any[] = [];
  for (const [name, teamList] of divisionsMap) {
    const outTeams: any[] = [];
    for (const t of teamList) {
      const teamdata = t.teamdata;
      const members = Array.isArray(teamdata.members) ? teamdata.members : [];
      const info: any = { ...teamdata };
      delete info.members;
      const playerMap = playersByTeam.get(String(teamdata.team_id || t.teamId));
      const players: any[] = [];
      if (playerMap) {
        for (const [playerId, entry] of playerMap) {
          const member = members.find((m) => String(m?.user_id) === playerId);
          const stored = playersRaw?.[t.teamId]?.[playerId];
          let pdata: any = null;
          try {
            if (stored?.json) pdata = JSON.parse(stored.json);
          } catch {}
          const nickname = pdata?.nickname ?? entry.nickname ?? member?.nickname;
          const avatar = pdata?.avatar ?? entry.avatar ?? member?.avatar;
          const skill_level = member?.skill_level ?? entry.skill_level;
          const faceit_url = member?.faceit_url ?? ("https://www.faceit.com/en/players/" + encodeURIComponent(nickname || ""));
          const averages: Record<string, any> = {};
          const totals: Record<string, any> = {};
          for (const [key, sum] of Object.entries(entry.sums)) {
            const avg = entry.maps ? sum / entry.maps : 0;
            averages[key] = avg;
            if (!STAT_EXCLUDE.test(key)) totals[key] = sum;
          }
          players.push({
            ...member,
            user_id: playerId,
            nickname,
            avatar,
            skill_level,
            country: member?.country,
            membership_type: member?.membership_type,
            faceit_url,
            captain: playerId === teamdata.leader,
            maps: entry.maps,
            stats: { averages, totals },
          });
        }
      }
      players.sort((a, b) => b.maps - a.maps || String(a.nickname || "").localeCompare(String(b.nickname || "")));
      outTeams.push({
        info,
        division: name,
        lifetime: t.teamstats?.lifetime,
        maps: t.teamstats?.segments,
        seasons: teamSeasons(t),
        players,
      });
    }
    outTeams.sort((a, b) => String(a.info?.name || "").localeCompare(String(b.info?.name || "")));
    divisions.push({ name, teams: outTeams });
  }

  divisions.sort((a, b) => {
    const ka = divisionKey(a.name);
    const kb = divisionKey(b.name);
    if (ka[0] !== kb[0]) return ka[0] - kb[0];
    return ka[1].localeCompare(kb[1]);
  });

  return NextResponse.json({ divisions });
}

export async function GET() {
  try {
    return await buildResponse();
  } catch (err: any) {
    console.error("fantasy route failed:", err);
    return NextResponse.json(
      {
        error: String(err?.message || err),
        where: String(err?.stack || "").split("\n").slice(0, 4),
      },
      { status: 500 }
    );
  }
}
