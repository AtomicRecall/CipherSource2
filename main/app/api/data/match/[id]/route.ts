import { NextResponse } from "next/server";
import { getFaceitHeaders } from "../../../../../config/api-keys";
import { readData, writeData, isValidId } from "../../../../../lib/firebase-db";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Invalid match id" }, { status: 400 });
  }

  const stored = await readData(`matches/${id}`);
  if (stored) {
    console.log(`[DATABASE] match ${id}`);
    return NextResponse.json(stored, { headers: { "X-Data-Source": "DATABASE" } });
  }
  console.log(`[FACEIT API] match ${id}`);

  try {
    let skipPrinting = false;

    // 1️⃣ Fetch basic team info
    let Stats = await fetch(
      `https://cipher-virid.vercel.app/api/proxy2?endpoint=${id}/history`,
    );
    if (!Stats.ok) {
      if (Stats.status === 404) {
        console.warn(`Stats not found for match ${id} (404). Continuing with empty stats.`);
        skipPrinting = true;
        Stats = {};
      } else {
        throw new Error(`Failed to fetch stats: ${Stats.status}`);
      }
    } else {
      Stats = await Stats.json();
    }

    // 2️⃣ Fetch team match data
    const headers = getFaceitHeaders();
    let teamMatchData = await fetch(`https://open.faceit.com/data/v4/matches/${id}`, {
      headers,
    });
    if (!teamMatchData.ok) {
      if (teamMatchData.status === 404) {
        console.warn(`Team match data not found for match ${id} (404). Using empty object.`);
        teamMatchData = {};
        skipPrinting = true;
      } else {
        throw new Error(`Failed to fetch team match data: ${teamMatchData.status}`);
      }
    } else {
      teamMatchData = await teamMatchData.json();
      if (teamMatchData.results?.winner) {
        if (teamMatchData.results.winner == "faction1") {
          teamMatchData.results.winner = teamMatchData.teams.faction1.faction_id;
        } else {
          teamMatchData.results.winner = teamMatchData.teams.faction2.faction_id;
        }
      }
    }

    // 3️⃣ Fetch match stats
    let matchData = await fetch(`https://open.faceit.com/data/v4/matches/${id}/stats`, {
      headers,
    });
    if (!matchData.ok) {
      if (matchData.status === 404) {
        console.warn(`Match stats not found for match ${id} (404). Using empty object.`);
        skipPrinting = true;
        matchData = {};
      } else {
        throw new Error(`Failed to fetch match stats: ${matchData.status}`);
      }
    } else {
      matchData = await matchData.json();
    }

    const result = {
      PicksAndBans: Stats,
      matchData: matchData,
      teamMatchData: teamMatchData,
      skipPrinting: skipPrinting,
    };

    if (!skipPrinting && teamMatchData.status === "FINISHED") {
      await writeData(`matches/${id}`, result);
    }

    return NextResponse.json(result, { headers: { "X-Data-Source": "FACEIT API" } });
  } catch (err) {
    console.error("Unexpected error fetching game stats:", err);
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}
