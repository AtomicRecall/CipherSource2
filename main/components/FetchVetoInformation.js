import fetchUpcomingMatches from "@/components/FetchUpcomingMatches.js";
import fetchGameStats from "@/components/FetchGameStats.js";

export default async function ObtainVetoInfo(championshipID, teamID, seasonNum, seasonDiv, signal) {
 // console.log("CHAMP ID: ", championshipID);
  
  if (signal?.aborted) return [];
  const res = await fetchUpcomingMatches(teamID, championshipID, signal);
  if(res.status == "404"){
    return;
  }
  const fart = await res.json();
 console.log(`EVERYTHANG BITCH [${res.headers.get("X-Data-Source")}]`,fart.payload.items)
  let Stats = [];

  for (const match of fart.payload.items) {
    if (signal?.aborted) { Stats.length = 0; return []; }
   // console.log("penis 123",match);
    let shouldFinish = false;
    for (const team of match.factions){
      if(team.id == "bye" || match.status == "dummy"){
        shouldFinish = true;

      }
    }

    if(shouldFinish) continue;
    let fac1id;
    let fac2id;

    for(const faction of match.factions){
    //  console.log("FACTION: ",faction);
      switch(faction.number){
        case 1:
          fac1id = faction.id;
          break;
        case 2:
          fac2id = faction.id;
          break;
      }
    }

    if (match.status === "finished") {
        let amtOfPicks = 0;
      const stats = await fetchGameStats(match.origin.id, seasonNum, seasonDiv, signal);
      console.log("DA STATS OR NO?", stats);
      if (signal?.aborted) { Stats.length = 0; return []; }
      if(stats && (!stats.skipPrinting || shouldFinish)){
        
        for (let d = 0; d < stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities.length; d++) {

        if(stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities[d].status == "pick"){
            amtOfPicks++;
        }
       // console.log("SELECTED BY??!? ",stats.PicksAndBans["payload"].tickets[2].entities[d].selected_by);
        if (stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities[d].selected_by === "faction1") {
          stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities[d].selected_by = fac1id;
        } 
        else if (stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities[d].selected_by === "faction2"){
          stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities[d].selected_by = fac2id;
        }
      }


      
        stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities[stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities.length-1].selected_by = stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities[stats.PicksAndBans["payload"].tickets[stats.PicksAndBans["payload"].tickets.length-1].entities.length-2].selected_by
      
      Stats.push(stats);
      }
      
    }
  }


  return Stats;
}

export async function teamPlayedMatchInSeason(championshipID, teamID, signal) {
  try {
    if (signal?.aborted) return false;
    const res = await fetchUpcomingMatches(teamID, championshipID, signal);
    if (!res || res.status == "404") return false;
    const fart = await res.json();
    const items = fart?.payload?.items ?? [];
    return items.some((match) => {
      if (!match || match.status !== "finished") return false;
      const factions = match.factions ?? [];
      if (factions.some((team) => team.id === "bye")) return false;
      return true;
    });
  } catch (err) {
    if (err?.name === "AbortError") return false;
    console.error(err);
    return false;
  }
}
