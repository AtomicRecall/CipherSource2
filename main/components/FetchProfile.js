export default async function fetchTeamProfile(teamId) {
  try {
    const res = await fetch(`/api/data/team/${teamId}`);
    if (!res.ok) throw new Error("Failed to fetch team info");
    return await res.json();
  } catch (err) {
    console.error(err);
    throw err;
  }
}