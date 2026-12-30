export default async function fetchUpcomingMatches(teamId,champID,signal) {
  try {
    // 1️⃣ Fetch basic team info




    const Games = await fetch(`/api/data/matches?teamId=${teamId}&champID=${champID}`, {

      signal,
    });
    if (!Games.ok) throw new Error("Failed to fetch poop info");
    console.log(`[${Games.headers.get("X-Data-Source")}] match list ${champID}`);

    return Games;
    }catch (err) {
        if (err?.name === "AbortError") throw err;
        console.error(err);
        throw err;
     }
 }
