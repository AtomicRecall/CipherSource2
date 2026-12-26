import { ResponsiveBar } from "@nivo/bar";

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
export const MyBarCanvas = ({ data }: { data: any }) => {
  // console.log("MyBarCanvas received data:", data);

  if (!data || data.length === 0) {
    return <div className="text-white text-center">No data available!</div>;
  }

  // Process data to remove de_ prefix from map names and add total
  const processedData = data.map((item: any) => {
    const processedName =
      item.country?.replace(/^de_/, "").substring(0, 1).toUpperCase() +
        item.country?.replace(/^de_/, "").substring(1) || item.country;
    const total = (Number(item.wins) || 0) + (Number(item.losses) || 0);
    const winRate = total > 0 ? Math.round(((Number(item.wins) || 0) / total) * 100) : 0;

    return {
      ...item,
      country: `${processedName} (${total}) · ${winRate}%`,
      originalMap: item.country,
      total: total,
    };
  });
  processedData.sort((a: any, b: any) => a.total - b.total);

  // Compute max total (wins + losses or provided totalPlayed) to drive dynamic grid/ticks
  const getTotal = (item: any) => {
    const wins = Number(item.wins) || 0;
    const losses = Number(item.losses) || 0;
    const totalPlayed = Number(item.totalPlayed);

    return Number.isFinite(totalPlayed) && totalPlayed >= 0
      ? totalPlayed
      : wins + losses;
  };

  const maxTotal = Math.max(...processedData.map(getTotal), 0);
  const step = Math.max(1, Math.ceil(maxTotal / 10));
  const tickValues = Array.from({ length: Math.floor(maxTotal / step) + 1 }, (_, i) => i * step);

  // Dynamic sizing based on number of maps
  const chartHeight = Math.max(160, data.length * 44 + 40);
  // console.log("organize infofr", processedData);
  let mostPlayed: any = [];
  let leastPlayed: any = [];
  let maxCount = 0;
  let minCount = Infinity;

  for (const item of processedData) {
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
  // Use full width of container
  const widthPercentage = "100%";

  return (
    <div className="flex">
      {/* Bar Graph */}
      <div style={{ width: widthPercentage }}>
        <h3 className="text-center mb-1 font-bold text-white text-xl">
          Maps Played
        </h3>
        <div style={{ height: chartHeight }}>
          <ResponsiveBar
            axisBottom={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
              format: (value) =>
                Number.isInteger(value) || typeof value === "number"
                  ? value.toString()
                  : "",
              tickValues,
            }}
            axisTop={{
              tickSize: 0,
              tickPadding: 0,
              tickRotation: 0,
              format: () => "",
              tickValues: [],
            }}
            borderColor={{ from: "color", modifiers: [["darker", 1.6]] }}
            colors={["#15803d", "#b91c1c"]}
            padding={0.2}
            data={processedData}
            enableGridX={true}
            enableGridY={false}
            gridXValues={tickValues}
            gridYValues={[]}
            indexBy="country"
            keys={["wins", "losses"]}
            label={(d) => {
              const value = Number(d.value) || 0;
              return value > 0 ? `${value}${d.id === "wins" ? "W" : "L"}` : "";
            }}
            labelSkipHeight={0}
            labelSkipWidth={28}
            labelTextColor="#ffffff"
            layout="horizontal"
            margin={{ top: 4, right: 20, bottom: 30, left: 160 }}
            theme={{
              background: "transparent",
              labels: {
                text: {
                  fontSize: 15,
                  fill: "#ffffff",
                  fontFamily: "Play, sans-serif",
                  fontWeight: "bold",
                },
              },
              text: {
                fontSize: 15,
                fill: "#ffffff",
                fontFamily: "Play, sans-serif",
                textShadow: "2px 2px 1px rgba(0, 0, 0, 1)",
              },
              axis: {
                domain: {
                  line: {
                    stroke: "#ffffff",
                  },
                },
                legend: {
                  text: {
                    fill: "#ffffff",
                  },
                },
                ticks: {
                  line: {
                    stroke: "#ffffff",
                  },
                  text: {
                    fill: "#ffffff",
                  },
                },
              },
              grid: {
                line: {
                  stroke: "#ffffff",
                  strokeOpacity: 0.15,
                  strokeWidth: 1,
                },
              },
            }}
          />
        </div>
        <h3 className="text-center mb-1 font-bold text-white text-xl mt-2">
          MOST PLAYED:{" "}
          {mostPlayed.map((item: any, index: number) => (
            <span
              key={item.originalMap}
              style={{ color: whatColor(item.originalMap) }}
            >
              {item.country.split(" (")[0]}
              {index < mostPlayed.length - 1 ? "" : ""}
              <span className={"text-white"}>
                {index < mostPlayed.length - 1 ? (
                  ", "
                ) : (
                  <span>
                    {" "}
                    ({item.total} Time{item.total > 1 ? "s" : ""})
                  </span>
                )}
              </span>
            </span>
          ))}{" "}
          | LEAST PLAYED:{" "}
          {leastPlayed.map((item: any, index: number) => (
            <span
              key={item.originalMap}
              style={{ color: whatColor(item.originalMap) }}
            >
              {item.country.split(" (")[0]}
              {index < leastPlayed.length - 1 ? "" : ""}

              <span className={"text-white"}>
                {index < leastPlayed.length - 1 ? (
                  ", "
                ) : (
                  <span>
                    {" "}
                    ({item.total} Time{item.total > 1 ? "s" : ""})
                  </span>
                )}
              </span>
            </span>
          ))}
        </h3>
      </div>
    </div>
  );
};
