"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Papa from "papaparse";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

export default function DrawdownPlot() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    fetch("/trades_with_spy.csv")
      .then((res) => res.text())
      .then((csvText) => {
        const parsed = Papa.parse(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
        });
        setRows(parsed.data);
      });
  }, []);

  if (rows.length === 0) {
    return <p>Loading drawdown data...</p>;
  }

  // ---- columns ----
  const allSeries = Object.keys(rows[0]).filter(
    (key) => key !== "Date"
  );

  const simulationNames = allSeries.filter(
    (key) => key !== "SPY"
  );

  const dates = rows.map((row) => row.Date);

  // ---- convert to cumulative returns ----
  const seriesReturns = {};
  allSeries.forEach((name) => {
    seriesReturns[name] = rows.map((row) => row[name]);
  });

  // ---- mean cumulative return ----
  const meanCumulative = rows.map((_, t) => {
    let sum = 0;
    for (let s = 0; s < simulationNames.length; s++) {
      sum += seriesReturns[simulationNames[s]][t];
    }
    return sum / simulationNames.length;
  });

  // ---- drawdown function ----
  function computeDrawdown(series) {
    let peak = series[0];
    return series.map((v) => {
      peak = Math.max(peak, v);
      return ((v / peak) - 1) * 100;
    });
  }

  const meanDrawdown = computeDrawdown(meanCumulative);
  const spyDrawdown = computeDrawdown(seriesReturns["SPY"]);

  // ---- traces ----
  const meanTrace = {
    x: dates,
    y: meanDrawdown,
    type: "scatter",
    mode: "lines",
    name: "Mean Strategy Drawdown",
    line: {
      color: "black",
      width: 3,
    },
  };

  const spyTrace = {
    x: dates,
    y: spyDrawdown,
    type: "scatter",
    mode: "lines",
    name: "SPY Drawdown",
    line: {
      color: "#4C72B0",
      width: 3,
    },
  };

  return (
    <Plot
      data={[meanTrace, spyTrace]}
      layout={{
        title: {
          text: "Average Performance vs SPY Drawdown",
          font: {
            size: 18,
          },
          x: 0.5,
          xanchor: "center",
        },

        xaxis: {
          title: {
            text: "Date",
            standoff: 20,
          },
          type: "date",
        },

        yaxis: {
          title: {
            text: "Drawdown (%)",
            standoff: 5,
          },
          ticksuffix: "%",
        },

        hovermode: "x unified",
        legend: {
          orientation: "h",
          x: 0.5,
          xanchor: "center",
          y: -0.2,
        },
      }}
      style={{ width: "100%", height: "550px" }}
    />
  );
}