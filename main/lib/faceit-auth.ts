import { getFaceitHeaders } from "../config/api-keys";

export const ESEA_CURRENT_SEASON = 60;
const MAX_TEAMS = 25;
const TEAM_TIMEOUT_MS = 5000;

export function getRequestOrigin(req: Request): string {
  const xfh = req.headers.get("x-forwarded-host");
  const xfp = req.headers.get("x-forwarded-proto");
  if (xfh) {
    const hostFirst = xfh.split(",")[0].trim().toLowerCase();
    if (hostFirst) {
      const protoFirst = (xfp ? xfp.split(",")[0].trim() : "https").toLowerCase();
      return new URL(`${protoFirst}://${hostFirst}`).origin;
    }
  }
  return new URL(req.url).origin;
}

export function getRedirectUri(req: Request): string {
  return (
    process.env.FACEIT_REDIRECT_URI ||
    `${getRequestOrigin(req)}/api/auth/faceit/callback`
  );
}

export type EseaResult = {
  playing: boolean;
  season: number;
  teamName: string | null;
  teamId: string | null;
  division: string | null;
  teamsChecked: number;
  note: string;
};

export async function checkEseaLeague(profile: any): Promise<EseaResult> {
  const playerId = profile?.player_id;
  if (!playerId) {
    return {
      playing: false,
      season: ESEA_CURRENT_SEASON,
      teamName: null,
      teamId: null,
      division: null,
      teamsChecked: 0,
      note: "no player_id in profile",
    };
  }

  let teamsResp: Response;
  try {
    teamsResp = await fetch(
      `https://open.faceit.com/data/v4/players/${encodeURIComponent(
        playerId
      )}/teams`,
      { headers: getFaceitHeaders(), cache: "no-store", signal: AbortSignal.timeout(TEAM_TIMEOUT_MS) }
    );
  } catch (err) {
    return {
      playing: false,
      season: ESEA_CURRENT_SEASON,
      teamName: null,
      teamId: null,
      division: null,
      teamsChecked: 0,
      note: `check failed: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  if (!teamsResp.ok) {
    return {
      playing: false,
      season: ESEA_CURRENT_SEASON,
      teamName: null,
      teamId: null,
      division: null,
      teamsChecked: 0,
      note: `could not fetch teams (HTTP ${teamsResp.status})`,
    };
  }

  const teamsJson = await teamsResp.json();
  const teams = Array.isArray(teamsJson?.items) ? teamsJson.items : [];
  const teamsToCheck = teams.slice(0, MAX_TEAMS);

  for (const team of teamsToCheck) {
    const teamId = team?.team_id;
    if (!teamId) continue;
    try {
      const proxyRes = await fetch(
        `https://cipher-virid.vercel.app/api/TeamLeagueProxy?teamId=${encodeURIComponent(
          teamId
        )}`,
        { cache: "no-store", signal: AbortSignal.timeout(TEAM_TIMEOUT_MS) }
      );
      if (!proxyRes.ok) continue;
      const proxyJson = await proxyRes.json();
      const payload = Array.isArray(proxyJson?.payload) ? proxyJson.payload : [];
      const seasons = Array.isArray(payload[0]?.league_seasons_info)
        ? payload[0].league_seasons_info
        : [];
      for (const entry of seasons) {
        const seasonNumber = Number(entry?.season_number);
        if (!Number.isNaN(seasonNumber) && seasonNumber >= ESEA_CURRENT_SEASON) {
          const standings = Array.isArray(entry?.season_standings)
            ? entry.season_standings
            : [];
          let division: string | null = null;
          for (const st of standings) {
            if (!division && st?.division_name) division = st.division_name;
          }
          for (const st of standings) {
            if (
              st?.division_name &&
              (Number(st.wins) || 0) + (Number(st.losses) || 0) > 0
            ) {
              division = st.division_name;
              break;
            }
          }
          return {
            playing: true,
            season: ESEA_CURRENT_SEASON,
            division,
            teamName: team.name || team.team_id || null,
            teamId: teamId || null,
            teamsChecked: teamsToCheck.length,
            note: "Active in ESEA League",
          };
        }
      }
    } catch {
      continue;
    }
  }

  return {
    playing: false,
    season: ESEA_CURRENT_SEASON,
    teamName: null,
      teamId: null,
      division: null,
      teamsChecked: teamsToCheck.length,
      note: "Not found in an active ESEA League season",
  };
}

export function escapeHtml(s: unknown): string {
  if (s === null || s === undefined) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const FACEIT_CLIENT_ID = "fc47747f-a252-4e38-b3be-028626a8a06e";
export const FACEIT_CLIENT_SECRET = "wIVJZ74QTGEPSvdvPkVWr0P0r4vj8t2zZdUzaUZg";
export const FACEIT_AUTHORIZE_URL = "https://accounts.faceit.com/accounts";
export const FACEIT_TOKEN_URL = "https://api.faceit.com/auth/v1/oauth/token";
export const FACEIT_USERINFO_URL = "https://api.faceit.com/auth/v1/resources/userinfo";

export function base64UrlEncode(data: ArrayBuffer | Uint8Array): string {
  return Buffer.from(data as any).toString("base64url");
}

export async function createPkcePair(): Promise<{ verifier: string; challenge: string }> {
  const verifier = base64UrlEncode(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = base64UrlEncode(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  return { verifier, challenge };
}

export function createOAuthState(): string {
  return base64UrlEncode(crypto.getRandomValues(new Uint8Array(16)));
}

export function readCookie(cookieHeader: string, name: string): string | null {
  const m = cookieHeader.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[1]) : null;
}

export function getPlayerSummary(profile: any) {
  const games = profile?.games ?? {};
  const cs2 = games?.cs2;
  const game = cs2 ?? Object.values(games)[0] ?? null;

  return {
    player_id: profile?.player_id ?? null,
    nickname: profile?.nickname ?? null,
    avatar: profile?.avatar || profile?.picture || null,
    country: profile?.country ?? null,
    faceit_url: profile?.faceit_url ?? null,
    elo: game?.faceit_elo ?? game?.elo ?? null,
    skill_level: game?.skill_level ?? null,
    region: game?.region ?? null,
  };
}

export async function getTeamWithRoster(teamId: string) {
  try {
    const res = await fetch(
      `https://open.faceit.com/data/v4/teams/${encodeURIComponent(teamId)}`,
      { headers: getFaceitHeaders(), cache: "no-store" }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const members = await Promise.all(
      (Array.isArray(json?.members) ? json.members : []).map(async (m: any) => {
        let player: any = null;
        if (m?.user_id || m?.player_id) {
          try {
            const r = await fetch(
              `https://open.faceit.com/data/v4/players/${encodeURIComponent(m.user_id || m.player_id)}`,
              { headers: getFaceitHeaders(), cache: "no-store", signal: AbortSignal.timeout(5000) }
            );
            if (r.ok) player = await r.json();
          } catch {
            // show the member without level/elo
          }
        }
        return {
          player_id: m?.user_id ?? m?.player_id ?? null,
          nickname: m?.nickname ?? null,
          avatar: m?.avatar || player?.avatar || null,
          country: m?.country || player?.country || null,
          membership: m?.membership ?? null,
          skill_level: player?.games?.cs2?.skill_level ?? null,
          elo: player?.games?.cs2?.faceit_elo ?? null,
        };
      })
    );
    return {
      team_id: json?.team_id ?? null,
      name: json?.name ?? null,
      avatar: json?.avatar ?? null,
      members,
    };
  } catch {
    return null;
  }
}
