import { checkEseaLeague } from "../../../../../lib/faceit-auth";

export async function GET(req: Request) {
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(/faceit_session=([^;]+)/);

  if (!match) {
    return new Response(JSON.stringify({ loggedIn: false }), {
      status: 401,
      headers: { "Cache-Control": "no-store" },
    });
  }

  let profile: any;
  try {
    profile = JSON.parse(decodeURIComponent(match[1]));
  } catch {
    return new Response(JSON.stringify({ loggedIn: false }), {
      status: 401,
      headers: { "Cache-Control": "no-store" },
    });
  }

  let esea: any = null;
  try {
    esea = await checkEseaLeague(profile);
  } catch {
    esea = {
      playing: false,
      season: 58,
      teamName: null,
      teamsChecked: 0,
      note: "esea check unavailable",
    };
  }

  return new Response(
    JSON.stringify({
      loggedIn: true,
      profile,
      esea,
    }),
    {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    }
  );
}
