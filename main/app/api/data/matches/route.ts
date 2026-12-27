import { NextResponse } from "next/server";
import { readData, writeData, isValidId } from "../../../../lib/firebase-db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const teamId = url.searchParams.get("teamId");
  const champID = url.searchParams.get("champID");
  if (!teamId || !isValidId(teamId)) {
    return NextResponse.json({ error: "Invalid team id" }, { status: 400 });
  }
  if (!champID || !isValidId(champID)) {
    return NextResponse.json({ error: "Invalid champ id" }, { status: 400 });
  }

  try {
    const Games = await fetch(
      `https://cipher-virid.vercel.app/api/ChampionshipMatchesProxy?teamId=${teamId}&champID=${champID}`,
    );
    if (Games.ok) {
      const json = await Games.json();
      console.log(`[FACEIT API] match list ${champID} (live check for new matches)`);
      await writeData(`championships/${champID}/${teamId}`, json);
      return NextResponse.json(json, { headers: { "X-Data-Source": "FACEIT API" } });
    }
    const stored = await readData(`championships/${champID}/${teamId}`);
    if (stored) {
      return NextResponse.json(stored, { headers: { "X-Data-Source": "DATABASE" } });
    }
    return NextResponse.json({ error: "Failed to fetch matches" }, { status: Games.status });
  } catch (err) {
    console.error(err);
    const stored = await readData(`championships/${champID}/${teamId}`);
    if (stored) {
      return NextResponse.json(stored, { headers: { "X-Data-Source": "DATABASE" } });
    }
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}
