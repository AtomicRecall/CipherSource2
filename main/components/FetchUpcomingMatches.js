

export default async function fetchUpcomingMatches(teamId,champID) {
  try {
    // 1️⃣ Fetch basic team info


    const Games = await fetch(`/api/data/matches?teamId=${teamId}&champID=${champID}`, {

    });
    if (!Games.ok) throw new Error("Failed to fetch poop info");
    console.log(`[${Games.headers.get("X-Data-Source")}] match list ${champID}`);

    return Games;
    }catch (err) {
        console.error(err);
        throw err;
     }
 }
