export default async function fetchGameStats(matchid, seasonNum, seasonDiv, signal) {
  const res = await fetch(`/api/data/match/${matchid}`, { signal });
  if (!res.ok) throw new Error("Failed to fetch game stats");
  console.log(`[${res.headers.get("X-Data-Source")}] match ${matchid}`);
  const result = await res.json();
  result.matchData.seasonNum = seasonNum;
  result.matchData.Division = seasonDiv;
  return result;
}
