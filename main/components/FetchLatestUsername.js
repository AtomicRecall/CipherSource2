export default async function fetchLatestUsername(playerId, teamId, signal) {
    try {
      const resPlayer = await fetch(`/api/data/player/${playerId}?teamId=${teamId}`, { signal });
      if (!resPlayer.ok) return null;
      console.log(`[${resPlayer.headers.get("X-Data-Source")}] player ${playerId}`);
      const playerInfo = await resPlayer.json();
      return playerInfo;
    } catch (error) {
      if (error?.name === "AbortError") throw error;
      console.error("Error fetching latest username:", error);
      return null;
    }
  }