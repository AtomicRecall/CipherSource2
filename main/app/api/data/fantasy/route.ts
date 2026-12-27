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

function accumulatePlayerStats(matchesRaw: any, memberIds: Set<string>) {
  const stats = new Map<string, { maps: number; sums: Record<string, number> }>();
  const matches = matchesRaw || {};
  for (const matchId of Object.keys(matches)) {
    const match = parseLeaf(matches, matchId);
    if (!match) continue;
    const rounds = match?.matchData?.rounds || [];
    for (const round of rounds) {
      for (const t of round.teams || []) {
        for (const p of t.players || []) {
          const pid = p?.player_id;
          if (!pid || !memberIds.has(pid)) continue;
          let entry = stats.get(pid);
          if (!entry) {
            entry = { maps: 0, sums: {} };
            stats.set(pid, entry);
          }
          entry.maps += 1;
          const ps = p?.player_stats || {};
          for (const [key, val] of Object.entries(ps)) {
            const num = Number(val);
            if (!Number.isFinite(num)) continue;
            entry.sums[key] = (entry.sums[key] || 0) + num;
          }
        }
      }
    }
  }
  return stats;
}

async function buildResponse() {
  const teamsRaw = (await readRaw("teams")) || {};
  const playersRaw = (await readRaw("players")) || {};
  const matchesRaw = (await readRaw("matches")) || {};

  const teamIds = Object.keys(teamsRaw || {});
  const teams: any[] = [];
  const allMemberIds = new Set<string>();

  for (const teamId of teamIds) {
    const team = parseLeaf(teamsRaw, teamId);
    if (!team || !team?.teamdata) continue;
    const teamdata = team.teamdata;
    const members = Array.isArray(teamdata.members) ? teamdata.members : [];
    for (const m of members) if (m?.user_id) allMemberIds.add(String(m.user_id));
    teams.push({ teamId, teamdata, teamstats: team.teamstats || {}, leagues: team.leagues });
  }

  const playerStats = accumulatePlayerStats(matchesRaw, allMemberIds);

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
      const players: any[] = [];
      for (const m of members) {
        const userId = String(m?.user_id || "");
        const stored = playersRaw?.[t.teamId]?.[userId];
        let pdata: any = null;
        try {
          if (stored?.json) pdata = JSON.parse(stored.json);
        } catch {}
        const entry = playerStats.get(userId) || { maps: 0, sums: {} };
        const averages: Record<string, any> = {};
        const totals: Record<string, any> = {};
        for (const [key, sum] of Object.entries(entry.sums)) {
          const avg = entry.maps ? sum / entry.maps : 0;
          averages[key] = avg;
          if (!STAT_EXCLUDE.test(key)) totals[key] = sum;
        }
        players.push({
          ...m,
          captain: String(m?.user_id) === String(teamdata.leader),
          nickname: pdata?.nickname ?? m?.nickname,
          avatar: pdata?.avatar ?? m?.avatar,
          maps: entry.maps,
          stats: { averages, totals },
        });
      }
      players.sort((a, b) => String(a.nickname || "").localeCompare(String(b.nickname || "")));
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
