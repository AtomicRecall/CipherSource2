import { NextResponse } from "next/server";
import { getFaceitHeaders } from "../../../../../config/api-keys";
import { readData, writeData, removeData, isValidId } from "../../../../../lib/firebase-db";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Invalid team id" }, { status: 400 });
  }

  try {
    const headers = getFaceitHeaders();
    const resTeam = await fetch(`https://open.faceit.com/data/v4/teams/${id}`, {
      headers,
    });
    if (!resTeam.ok) {
      const errorText = await resTeam.text();
      console.error("❌ API Error:", errorText);
      throw new Error(`Failed to fetch team info: ${resTeam.status} - ${errorText}`);
    }
    const teamData = await resTeam.json();

    const resTeamStats = await fetch(`https://open.faceit.com/data/v4/teams/${id}/stats/cs2`, {
      headers,
    });
    if (!resTeamStats.ok) throw new Error("Failed to fetch team info");
    const teamDataStats = await resTeamStats.json();

    const resLeagues = await fetch(
      `https://cipher-virid.vercel.app/api/TeamLeagueProxy?teamId=${id}`,
    );
    if (!resLeagues.ok) throw new Error("Failed to fetch team leagues");
    let leagueData = await resLeagues.json();
    leagueData = leagueData.payload;

    for (const season of leagueData[0].league_seasons_info) {
      let organizedLeagueSeasonInfo = [];
      let DivisionCheck = season.season_standings[0].division_name;
      let DivisionArray = [];
      for (const Division of season.season_standings) {
        if (Division.division_name == DivisionCheck) {
          DivisionArray.push(Division);
        } else {
          DivisionCheck = Division.division_name;
          organizedLeagueSeasonInfo.push(DivisionArray);
          DivisionArray = [];
          DivisionArray.push(Division);
        }
      }
      if (DivisionArray.length > 0) {
        organizedLeagueSeasonInfo.push(DivisionArray);
      }
      season.season_standings = organizedLeagueSeasonInfo;
    }

    const result = {
      teamdata: teamData,
      teamstats: teamDataStats,
      leagues: leagueData,
    };

    console.log(`[FACEIT API] team ${id} (live check for changes)`);
    const old = await readData(`teams/${id}`);
    if (JSON.stringify(old) !== JSON.stringify(result)) {
      await writeData(`teams/${id}`, result);
      await removeData(`players/${id}`);
    }

    return NextResponse.json(result, { headers: { "X-Data-Source": "FACEIT API" } });
  } catch (err) {
    console.error(err);
    const stored = await readData(`teams/${id}`);
    if (stored) {
      return NextResponse.json(stored, { headers: { "X-Data-Source": "DATABASE" } });
    }
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}
