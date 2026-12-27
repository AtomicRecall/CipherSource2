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
    return NextResponse.json({ error: "Invalid player id" }, { status: 400 });
  }

  const url = new URL(request.url);
  const teamId = url.searchParams.get("teamId");
  if (!teamId || !isValidId(teamId)) {
    return NextResponse.json({ error: "Invalid team id" }, { status: 400 });
  }

  const stored = await readData(`players/${teamId}/${id}`);
  if (stored) {
    console.log(`[DATABASE] player ${id}`);
    return NextResponse.json(stored, { headers: { "X-Data-Source": "DATABASE" } });
  }
  console.log(`[FACEIT API] player ${id}`);

  try {
    const headers = getFaceitHeaders();
    const resPlayer = await fetch(`https://open.faceit.com/data/v4/players/${id}`, {
      headers,
    });
    if (!resPlayer.ok) {
      return NextResponse.json({ error: "Failed to fetch player info" }, { status: 502 });
    }
    const PlayerData = await resPlayer.json();
    const result = {
      nickname: PlayerData.nickname,
      avatar: PlayerData.avatar,
    };
    await writeData(`players/${teamId}/${id}`, result);
    return NextResponse.json(result, { headers: { "X-Data-Source": "FACEIT API" } });
  } catch (err) {
    console.error("Error fetching latest username:", err);
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}
