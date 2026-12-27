export default async function fetchLatestUsername(playerId, teamId) {
    try {
      const resPlayer = await fetch(`/api/data/player/${playerId}?teamId=${teamId}`);
      if (!resPlayer.ok) return null;
      console.log(`[${resPlayer.headers.get("X-Data-Source")}] player ${playerId}`);
      const playerInfo = await resPlayer.json();
      return playerInfo;
    } catch (error) {
      console.error("Error fetching latest username:", error);
      return null;
    }
}