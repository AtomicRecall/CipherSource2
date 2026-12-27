"use client";
import { useState } from "react";
import { getImageForKey } from "./CreateIcicleGraph";

function whatColor(mapname: string): string {
  switch (mapname) {
    case "de_dust2":
      return "#FFF2BA";
    case "de_ancient":
      return "#00FF00";
    case "de_nuke":
      return "#00C8FF";
    case "de_anubis":
      return "#FF6666";
    case "de_inferno":
      return "#FFCD00";
    case "de_vertigo":
      return "#0000FF";
    case "de_mirage":
      return "#994C00";
    case "de_train":
      return "#331900";
    case "de_overpass":
      return "#660066";
    case "de_cache":
      return "#ebfddb";
    default:
      return "#ffffffff";
  }
}
function estimateVeto(matches: any[], teamId: string, teamA: boolean, status: "drop" | "pick") {
  const slots: Record<string, number>[] = [];
  let games = 0;
  for (const match of matches) {
    const tickets = match?.PicksAndBans?.payload?.tickets;
    const entities: any[] = tickets?.[tickets.length - 1]?.entities ?? [];
    if (!entities.length || (entities[0].selected_by === teamId) !== teamA) continue;
    games++;
    entities
      .filter((e) => e.selected_by === teamId && e.status === status)
      .forEach((e, i) => {
        slots[i] = slots[i] || {};
        slots[i][e.guid] = (slots[i][e.guid] || 0) + 1;
      });
  }
  const used = new Set<string>();
  const guesses = slots.slice(0, 3).map((slot) => {
    const total = Object.values(slot).reduce((sum, n) => sum + n, 0);
    const best = Object.entries(slot)
      .filter(([map]) => !used.has(map))
      .sort((a, b) => b[1] - a[1])[0];
    if (!best) return null;
    used.add(best[0]);
    return { map: best[0], count: best[1], total };
  });
  return { games, guesses };
}

function splitByTeam(matches: any[], teamId: string) {
  const result: Record<
    string,
    { ban1: { A: number; B: number }; ban2: { A: number; B: number }; pick1: { A: number; B: number }; pick2: { A: number; B: number } }
  > = {};
  for (const match of matches ?? []) {
    const tickets = match?.PicksAndBans?.payload?.tickets;
    const entities = tickets?.[tickets.length - 1]?.entities ?? [];
    if (!entities.length) continue;
    const side = entities[0].selected_by === teamId ? "A" : "B";
    const drops = entities.filter((e: any) => e.selected_by === teamId && e.status === "drop");
    drops.forEach((e: any, i: number) => {
      if (i > 1) return;
      const key = i === 0 ? "ban1" : "ban2";
      const entry =
        result[e.guid] || {
          ban1: { A: 0, B: 0 },
          ban2: { A: 0, B: 0 },
          pick1: { A: 0, B: 0 },
          pick2: { A: 0, B: 0 },
        };
      entry[key][side] = (entry[key][side] || 0) + 1;
      result[e.guid] = entry;
    });
    const totalPicks = entities.filter((e: any) => e.status === "pick").length;
    if (totalPicks >= 2) {
      const picks = entities.filter((e: any) => e.selected_by === teamId && e.status === "pick");
      picks.forEach((e: any, i: number) => {
        if (i > 1) return;
        const key = i === 0 ? "pick1" : "pick2";
        const entry =
          result[e.guid] || {
            ban1: { A: 0, B: 0 },
            ban2: { A: 0, B: 0 },
            pick1: { A: 0, B: 0 },
            pick2: { A: 0, B: 0 },
          };
        entry[key][side] = (entry[key][side] || 0) + 1;
        result[e.guid] = entry;
      });
    }
  }
  return result;
}

const MODE_INFO = {
  played: {
    tab: "Played",
    icon: "",
    title: "MAPS PLAYED",
    description: "How often each map was played, with wins and losses.",
    active: "bg-linear-to-r from-green-600 to-red-600 text-white border-white/60",
    panel: "border-transparent [background:linear-gradient(#0b0b0b,#0b0b0b)_padding-box,linear-gradient(to_right,#16a34a,#dc2626)_border-box]",
    legend: [
      { label: "Win", color: "bg-green-700" },
      { label: "Loss", color: "bg-red-700" },
    ],
  },
  bans: {
    tab: "Bans",
    icon: "🚫",
    title: "MAP BANS",
    description: "How often each map was banned, split by ban order · Team A vetoes first, Team B second.",
    active: "bg-orange-700 text-white border-orange-400",
    panel: "border-orange-500/60 bg-orange-500/5",
    legend: [
      { label: "Banned first (Team A)", color: "bg-red-800" },
      { label: "Banned first (Team B)", color: "bg-red-600" },
      { label: "Banned second (Team A)", color: "bg-orange-700" },
      { label: "Banned second (Team B)", color: "bg-orange-500" },
      { label: "Banned third", color: "bg-amber-600" },
    ],
  },
  picks: {
    tab: "Picks",
    icon: "✅",
    title: "MAP PICKS",
    description: "How often each map was picked, split by pick order · Team A vetoes first, Team B second.",
    active: "bg-[#00ff00] text-black border-[#00ff00]",
    panel: "border-[#00ff00]/70 bg-[#00ff00]/5",
    legend: [
      { label: "Picked first (Team A)", color: "bg-[#00ff00]" },
      { label: "Picked first (Team B)", color: "bg-[#99ff99]" },
      { label: "Picked second (Team A)", color: "bg-[#00b300]" },
      { label: "Picked second (Team B)", color: "bg-[#66cc66]" },
      { label: "Leftover", color: "bg-[#009900]" },
    ],
  },
} as const;

export const MyBarCanvas = ({
  data,
  picks = [],
  bans = [],
  firstBans = [],
  secondBans = [],
  thirdBans = [],
  firstPicks = [],
  secondPicks = [],
  leftoverPicks = [],
  matchCount = 0,
  matches = [],
  teamId,
}: {
  data: any;
  picks?: any[];
  bans?: any[];
  firstBans?: any[];
  secondBans?: any[];
  thirdBans?: any[];
  firstPicks?: any[];
  secondPicks?: any[];
  leftoverPicks?: any[];
  matchCount?: number;
  matches?: any[];
  teamId?: string;
}) => {
  // console.log("MyBarCanvas received data:", data);

  const [mode, setMode] = useState<"played" | "bans" | "picks">("played");

  if (!data || data.length === 0) {
    return <div className="text-white text-center">No data available!</div>;
  }

  const countFor = (list: any[], map: string) =>
    Number(list.find((m: any) => m.map_name === map)?.count) || 0;
  const rate = (n: number) =>
    matchCount > 0 ? Math.round((n / matchCount) * 100) : 0;

  const extraMaps = Array.from(
    new Set<string>([...picks, ...bans].map((m: any) => m.map_name)),
  ).filter((map) => !data.some((d: any) => d.country === map));
  const allMaps = [
    ...data,
    ...extraMaps.map((map) => ({ country: map, wins: 0, losses: 0 })),
  ];

  // Process data to remove de_ prefix from map names and add total
  const processedData = allMaps.map((item: any) => {
    const processedName =
      item.country?.replace(/^de_/, "").substring(0, 1).toUpperCase() +
        item.country?.replace(/^de_/, "").substring(1) || item.country;
    const total = (Number(item.wins) || 0) + (Number(item.losses) || 0);
    const winRate = total > 0 ? Math.round(((Number(item.wins) || 0) / total) * 100) : 0;

    return {
      ...item,
      country: processedName,
      originalMap: item.country,
      total: total,
      winRate: winRate,
      picked: countFor(picks, item.country),
      banned: countFor(bans, item.country),
      firstBanned: countFor(firstBans, item.country),
      secondBanned: countFor(secondBans, item.country),
      thirdBanned: countFor(thirdBans, item.country),
      firstPicked: countFor(firstPicks, item.country),
      secondPicked: countFor(secondPicks, item.country),
      leftoverPicked: countFor(leftoverPicks, item.country),
    };
  });
  processedData.sort((a: any, b: any) => {
    if (mode === "played") return a.total - b.total || b.banned - a.banned;
    if (mode === "bans")
      return a.banned - b.banned || a.firstBanned - b.firstBanned;
    return a.picked - b.picked || a.total - b.total;
  });

  const maxTotal = Math.max(...processedData.map((i: any) => i.total), 1);
  // console.log("organize infofr", processedData);
  let mostPlayed: any = [];
  let leastPlayed: any = [];
  let maxCount = 0;
  let minCount = Infinity;

  for (const item of processedData.filter((i: any) => i.total > 0)) {
    const total = item.total;

    if (total > maxCount) {
      maxCount = total;
      mostPlayed = [item];
    } else if (total === maxCount) {
      mostPlayed.push(item);
    }
    if (total < minCount) {
      minCount = total;
      leastPlayed = [item];
    } else if (total === minCount) {
      leastPlayed.push(item);
    }
  }
  const topBy = (key: "picked" | "banned") => {
    const max = Math.max(0, ...processedData.map((i: any) => i[key]));
    return max > 0 ? processedData.filter((i: any) => i[key] === max) : [];
  };

  const info = MODE_INFO[mode];
  const splitMap: any = teamId ? splitByTeam(matches, teamId) : {};
  const timeWord = (n: number) => (n === 1 ? "time" : "times");
  const seg = (
    count: number,
    color: string,
    textColor: string,
    long: string,
    short: string,
  ) => {
    if (count <= 0) return null;
    return (
      <div
        key={long}
        title={long}
        className={`@container flex items-center justify-center text-base font-bold whitespace-nowrap overflow-hidden ${color} border-r border-black/60 ${textColor}`}
        style={{ width: `${(count / Math.max(matchCount, 1)) * 100}%` }}
      >
        <span className="hidden @min-[11rem]:inline text-sm">{long}</span>
        <span className="@min-[11rem]:hidden">{short}</span>
      </div>
    );
  };

  const mapTag = (
    title: string,
    items: any[],
    valueKey: "total" | "picked" | "banned",
  ) => (
    <div className="flex-1 min-w-[260px] rounded-lg border border-white/20 p-2">
      <p className="text-sm font-bold tracking-widest text-zinc-300 mb-1">{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item: any) => {
          const image = getImageForKey(item.originalMap);

          return (
            <div
              key={item.originalMap}
              className="relative flex-1 min-w-[140px] h-20 rounded-md overflow-hidden bg-zinc-800 bg-cover bg-center"
              style={{
                backgroundImage: image ? `url(${image})` : undefined,
                borderBottom: `4px solid ${whatColor(item.originalMap)}`,
              }}
            >
              <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-white">{item.country}</span>
                <span className="text-sm text-white">
                  {item[valueKey]} Time{item[valueKey] === 1 ? "" : "s"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className={`w-full font-play rounded-xl border-2 p-3 transition-colors ${info.panel}`}>
      <div className="flex justify-center gap-2 mb-3">
        {(["played", "bans", "picks"] as const).map((m) => (
          <button
            type="button"
            key={m}
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={`px-4 py-1 rounded-md border font-bold text-sm cursor-pointer transition-colors ${
              mode === m
                ? MODE_INFO[m].active
                : "bg-transparent text-white border-white/30 hover:bg-white/10"
            }`}
          >
            {MODE_INFO[m].icon} {MODE_INFO[m].tab}
          </button>
        ))}
      </div>
      <div className="flex flex-col items-center gap-1 mb-3" aria-live="polite">
        <h3 className="text-2xl font-bold tracking-widest text-white">
          {info.icon} {info.title}
        </h3>
        <p className="text-sm text-zinc-300">{info.description}</p>
        <div className="flex flex-wrap justify-center gap-4 mt-2">
          {info.legend.map((entry) => (
            <span key={entry.label} className="flex items-center gap-1 text-sm text-white">
              <span className={`inline-block w-3 h-3 rounded-sm ${entry.color}`} />
              {entry.label}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-3 mb-3">
        {mode === "played" ? (
          <>
            {mapTag("MOST PLAYED", mostPlayed, "total")}
            {mapTag("LEAST PLAYED", leastPlayed, "total")}
          </>
        ) : mode === "bans" ? (
          topBy("banned").length > 0 ? (
            mapTag("MOST BANNED", topBy("banned"), "banned")
          ) : (
            <p className="text-zinc-400">No bans recorded</p>
          )
        ) : (
          topBy("picked").length > 0 ? (
            mapTag("MOST PICKED", topBy("picked"), "picked")
          ) : (
            <p className="text-zinc-400">No picks recorded</p>
          )
        )}
      </div>
      {mode !== "played" && teamId ? (
        <div className="flex flex-wrap gap-3 mb-3">
          {[true, false].map((teamA) => {
            const { games, guesses } = estimateVeto(
              matches,
              teamId,
              teamA,
              mode === "bans" ? "drop" : "pick",
            );
            const validGuesses = guesses.filter(Boolean);
            if (games === 0 || validGuesses.length === 0) {
              return (
                <div
                  key={teamA ? "A" : "B"}
                  className="flex-1 min-w-[320px] rounded-lg border border-white/20 p-2"
                >
                  <p className="text-sm font-bold text-zinc-300">
                    {teamA ? "AS TEAM A (vetoes first)" : "AS TEAM B (vetoes second)"}
                    {" · "}
                    {games} matches
                  </p>
                  <p className="text-zinc-400">Not enough data</p>
                </div>
              );
            }
            return (
              <div
                key={teamA ? "A" : "B"}
                className="flex-1 min-w-[320px] rounded-lg border border-white/20 p-2"
              >
                <p className="text-sm font-bold text-zinc-300">
                  {teamA ? "AS TEAM A (vetoes first)" : "AS TEAM B (vetoes second)"}
                  {" · "}
                  {games} matches
                </p>
                <div className="flex gap-2 mt-2">
                  {validGuesses.map((guess, i) => {
                    const mapName = guess.map.replace(/^de_/, "");
                    const capitalized =
                      mapName.substring(0, 1).toUpperCase() + mapName.substring(1);
                    const image = getImageForKey(guess.map);
                    return (
                      <div
                        key={guess.map}
                        className="relative flex-1 h-20 rounded-md overflow-hidden bg-zinc-800 bg-cover bg-center"
                        style={{
                          backgroundImage: image ? `url(${image})` : undefined,
                        }}
                      >
                        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white">
                          <span className="text-xs">
                            Likely {["1st", "2nd", "3rd"][i]} {mode === "bans" ? "ban" : "pick"}
                          </span>
                          <span className="text-lg font-bold">{capitalized}</span>
                          <span className="text-xs">
                            {guess.count}/{guess.total} times
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
      <div className="flex flex-col gap-2">
        {[...processedData].reverse().map((item: any) => {
          const image = getImageForKey(item.originalMap);
          const wins = Number(item.wins) || 0;
          const losses = Number(item.losses) || 0;
          const s: any =
            splitMap[item.originalMap] ?? {
              ban1: { A: 0, B: 0 },
              ban2: { A: 0, B: 0 },
              pick1: { A: 0, B: 0 },
              pick2: { A: 0, B: 0 },
            };

          return (
            <div key={item.originalMap} className="flex items-center gap-3">
              <div className={`relative w-72 ${mode === "played" ? "h-32" : "h-24"} flex-shrink-0 rounded-md overflow-hidden bg-zinc-800 bg-cover bg-center`} style={{
                backgroundImage: image ? `url(${image})` : undefined,
                borderLeft: `4px solid ${whatColor(item.originalMap)}`,
              }}>
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
                  <div className="text-lg font-bold">{item.country}</div>
                  {mode === "played" ? (
                    <div className="text-sm font-bold">
                      {item.total === 0 ? "—" : `${item.winRate}% WR`} · {item.total} played
                    </div>
                  ) : mode === "bans" ? (
                    <div className="text-sm font-bold">
                      {rate(item.banned)}% ban · {item.banned} banned
                    </div>
                  ) : (
                    <div className="text-sm font-bold">
                      {rate(item.picked)}% pick · {item.picked} picked
                    </div>
                  )}
                  <div className="text-sm font-bold">
                    Record:{" "}
                    <span className="text-green-400">{Number(item.wins) || 0}W</span>{" "}
                    <span className="text-red-400">{Number(item.losses) || 0}L</span>
                  </div>
                  {mode === "played" && (
                    <>
                      <div className="text-sm font-bold text-[#00ff00]">
                        Picked {rate(item.picked)}% ({item.picked})
                      </div>
                      <div className="text-sm font-bold text-orange-300">
                        Banned {rate(item.banned)}% ({item.banned})
                      </div>
                    </>
                  )}
                </div>
              </div>
              {mode === "played" ? (
                <>
                  <div className="flex-1 h-9 flex rounded-md overflow-hidden bg-white/10">
                    {wins > 0 && (
                      <div
                        className="flex items-center justify-center text-base font-bold text-white whitespace-nowrap overflow-hidden bg-green-700"
                        style={{ width: `${(wins / maxTotal) * 100}%` }}
                      >
                        {wins}W
                      </div>
                    )}
                    {losses > 0 && (
                      <div
                        className="flex items-center justify-center text-base font-bold text-white whitespace-nowrap overflow-hidden bg-red-700"
                        style={{ width: `${(losses / maxTotal) * 100}%` }}
                      >
                        {losses}L
                      </div>
                    )}
                  </div>
                  <div className="w-52 flex-shrink-0 text-sm font-bold">
                    <p className="text-zinc-400 whitespace-nowrap">
                      {item.firstBanned} {item.firstBanned === 1 ? "time" : "times"} banned first
                    </p>
                    <p className="text-zinc-400 whitespace-nowrap">
                      {item.secondBanned} {item.secondBanned === 1 ? "time" : "times"} banned second
                    </p>
                    <p className="text-zinc-400 whitespace-nowrap">
                      {item.thirdBanned} {item.thirdBanned === 1 ? "time" : "times"} banned third
                    </p>
                  </div>
                </>
              ) : mode === "bans" ? (
                <>
                  <div className="flex-1 h-9 flex rounded-md overflow-hidden bg-white/10">
                    {teamId ? (
                      <>
                        {seg(
                          s.ban1.A,
                          "bg-red-800",
                          "text-white",
                          `${s.ban1.A} ${timeWord(s.ban1.A)} banned first as Team A`,
                          `${s.ban1.A} 1st A`,
                        )}
                        {seg(
                          s.ban1.B,
                          "bg-red-600",
                          "text-white",
                          `${s.ban1.B} ${timeWord(s.ban1.B)} banned first as Team B`,
                          `${s.ban1.B} 1st B`,
                        )}
                        {seg(
                          s.ban2.A,
                          "bg-orange-700",
                          "text-white",
                          `${s.ban2.A} ${timeWord(s.ban2.A)} banned second as Team A`,
                          `${s.ban2.A} 2nd A`,
                        )}
                        {seg(
                          s.ban2.B,
                          "bg-orange-500",
                          "text-white",
                          `${s.ban2.B} ${timeWord(s.ban2.B)} banned second as Team B`,
                          `${s.ban2.B} 2nd B`,
                        )}
                        {item.thirdBanned > 0 && (
                          <div
                            title={`${item.thirdBanned} ${item.thirdBanned === 1 ? "time" : "times"} banned third`}
                            className={`@container flex items-center justify-center text-base font-bold text-white whitespace-nowrap overflow-hidden bg-amber-600`}
                            style={{
                              width: `${(item.thirdBanned / Math.max(matchCount, 1)) * 100}%`,
                            }}
                          >
                            <span className="hidden @min-[11rem]:inline text-sm">
                              {item.thirdBanned} {item.thirdBanned === 1 ? "time" : "times"} banned third
                            </span>
                            <span className="@min-[11rem]:hidden">{item.thirdBanned} 3rd</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {item.firstBanned > 0 && (
                          <div
                            title={`${item.firstBanned} ${item.firstBanned === 1 ? "time" : "times"} banned first`}
                            className={`@container flex items-center justify-center text-base font-bold text-white whitespace-nowrap overflow-hidden bg-orange-800`}
                            style={{
                              width: `${(item.firstBanned / Math.max(matchCount, 1)) * 100}%`,
                            }}
                          >
                            <span className="hidden @min-[11rem]:inline text-sm">
                              {item.firstBanned} {item.firstBanned === 1 ? "time" : "times"} banned first
                            </span>
                            <span className="@min-[11rem]:hidden">{item.firstBanned} 1st</span>
                          </div>
                        )}
                        {item.secondBanned > 0 && (
                          <div
                            title={`${item.secondBanned} ${item.secondBanned === 1 ? "time" : "times"} banned second`}
                            className={`@container flex items-center justify-center text-base font-bold text-white whitespace-nowrap overflow-hidden bg-orange-600`}
                            style={{
                              width: `${(item.secondBanned / Math.max(matchCount, 1)) * 100}%`,
                            }}
                          >
                            <span className="hidden @min-[11rem]:inline text-sm">
                              {item.secondBanned} {item.secondBanned === 1 ? "time" : "times"} banned second
                            </span>
                            <span className="@min-[11rem]:hidden">{item.secondBanned} 2nd</span>
                          </div>
                        )}
                        {item.thirdBanned > 0 && (
                          <div
                            title={`${item.thirdBanned} ${item.thirdBanned === 1 ? "time" : "times"} banned third`}
                            className={`@container flex items-center justify-center text-base font-bold text-white whitespace-nowrap overflow-hidden bg-amber-600`}
                            style={{
                              width: `${(item.thirdBanned / Math.max(matchCount, 1)) * 100}%`,
                            }}
                          >
                            <span className="hidden @min-[11rem]:inline text-sm">
                              {item.thirdBanned} {item.thirdBanned === 1 ? "time" : "times"} banned third
                            </span>
                            <span className="@min-[11rem]:hidden">{item.thirdBanned} 3rd</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex-1 h-9 flex rounded-md overflow-hidden bg-white/10">
                    {teamId ? (
                      <>
                        {seg(
                          s.pick1.A,
                          "bg-[#00ff00]",
                          "text-black",
                          `${s.pick1.A} ${timeWord(s.pick1.A)} picked first as Team A`,
                          `${s.pick1.A} 1st A`,
                        )}
                        {seg(
                          s.pick1.B,
                          "bg-[#99ff99]",
                          "text-black",
                          `${s.pick1.B} ${timeWord(s.pick1.B)} picked first as Team B`,
                          `${s.pick1.B} 1st B`,
                        )}
                        {seg(
                          s.pick2.A,
                          "bg-[#00b300]",
                          "text-black",
                          `${s.pick2.A} ${timeWord(s.pick2.A)} picked second as Team A`,
                          `${s.pick2.A} 2nd A`,
                        )}
                        {seg(
                          s.pick2.B,
                          "bg-[#66cc66]",
                          "text-black",
                          `${s.pick2.B} ${timeWord(s.pick2.B)} picked second as Team B`,
                          `${s.pick2.B} 2nd B`,
                        )}
                        {item.leftoverPicked > 0 && (
                          <div
                            title={`${item.leftoverPicked} ${item.leftoverPicked === 1 ? "time" : "times"} left over`}
                            className={`@container flex items-center justify-center text-base font-bold text-black whitespace-nowrap overflow-hidden bg-[#009900]`}
                            style={{
                              width: `${(item.leftoverPicked / Math.max(matchCount, 1)) * 100}%`,
                            }}
                          >
                            <span className="hidden @min-[11rem]:inline text-sm">
                              {item.leftoverPicked} {item.leftoverPicked === 1 ? "time" : "times"} left over
                            </span>
                            <span className="@min-[11rem]:hidden">{item.leftoverPicked} left</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {item.firstPicked > 0 && (
                          <div
                            title={`${item.firstPicked} ${item.firstPicked === 1 ? "time" : "times"} picked first`}
                            className={`@container flex items-center justify-center text-base font-bold text-black whitespace-nowrap overflow-hidden bg-[#00ff00]`}
                            style={{
                              width: `${(item.firstPicked / Math.max(matchCount, 1)) * 100}%`,
                            }}
                          >
                            <span className="hidden @min-[11rem]:inline text-sm">
                              {item.firstPicked} {item.firstPicked === 1 ? "time" : "times"} picked first
                            </span>
                            <span className="@min-[11rem]:hidden">{item.firstPicked} 1st</span>
                          </div>
                        )}
                        {item.secondPicked > 0 && (
                          <div
                            title={`${item.secondPicked} ${item.secondPicked === 1 ? "time" : "times"} picked second`}
                            className={`@container flex items-center justify-center text-base font-bold text-black whitespace-nowrap overflow-hidden bg-[#00cc00]`}
                            style={{
                              width: `${(item.secondPicked / Math.max(matchCount, 1)) * 100}%`,
                            }}
                          >
                            <span className="hidden @min-[11rem]:inline text-sm">
                              {item.secondPicked} {item.secondPicked === 1 ? "time" : "times"} picked second
                            </span>
                            <span className="@min-[11rem]:hidden">{item.secondPicked} 2nd</span>
                          </div>
                        )}
                        {item.leftoverPicked > 0 && (
                          <div
                            title={`${item.leftoverPicked} ${item.leftoverPicked === 1 ? "time" : "times"} left over`}
                            className={`@container flex items-center justify-center text-base font-bold text-black whitespace-nowrap overflow-hidden bg-[#009900]`}
                            style={{
                              width: `${(item.leftoverPicked / Math.max(matchCount, 1)) * 100}%`,
                            }}
                          >
                            <span className="hidden @min-[11rem]:inline text-sm">
                              {item.leftoverPicked} {item.leftoverPicked === 1 ? "time" : "times"} left over
                            </span>
                            <span className="@min-[11rem]:hidden">{item.leftoverPicked} left</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
