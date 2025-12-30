"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Papa from "papaparse";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

export default function MeanVsSPYPlot() {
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
    return <p>Loading Mean vs SPY...</p>;
  }

  // ---- column handling ----
  const allSeries = Object.keys(rows[0]).filter(
    (key) => key !== "Date"
  );

  const simulationNames = allSeries.filter(
    (key) => key !== "SPY"
  );

  const dates = rows.map((row) => row.Date);

  // ---- convert all series to % cumulative return ----
  const seriesReturns = {};
  allSeries.forEach((name) => {
    seriesReturns[name] = rows.map(
      (row) => (row[name] - 1) * 100
    );
  });

  // ---- mean cumulative return (simulations only) ----
  const meanReturns = rows.map((_, t) => {
    let sum = 0;
    for (let i = 0; i < simulationNames.length; i++) {
      sum += seriesReturns[simulationNames[i]][t];
    }
    return sum / simulationNames.length;
  });

  // ---- excess return = mean − SPY ----
  const excessReturns = meanReturns.map(
    (val, i) => val - seriesReturns["SPY"][i]
  );

  // ---- Mean strategy trace ----
  const meanTrace = {
    x: dates,
    y: meanReturns,
    type: "scatter",
    mode: "lines",
    name: "Mean Strategy",
    line: {
      width: 3,
      color: "black",
    },
  };

  // ---- SPY trace ----
  const spyTrace = {
    x: dates,
    y: seriesReturns["SPY"],
    type: "scatter",
    mode: "lines",
    name: "SPY",
    line: {
      width: 3,
      color: "#4C72B0",
    },
  };

  // ---- Excess return trace ----
  const excessTrace = {
    x: dates,
    y: excessReturns,
    type: "scatter",
    mode: "lines",
    name: "Excess Return",
    line: {
      width: 3,
      color: "#1b7b03ff", 
    },
  };

  return (
    <Plot
      data={[spyTrace, meanTrace, excessTrace]}
      layout={{
        title: {
            text: "Mean Portfolio Performance vs SPY",
            font: { size: 18 },
            x: 0.5,
            xanchor: "center",
        },

        xaxis: {
          title: {
            text: "Date",
            font: { size: 14 },
          },
          type: "date",
        },

        yaxis: {
          title: {
            text: "Cumulative Return (%)",
            font: { size: 14 },
            standoff: 5,
          },
          ticksuffix: "%",
          zeroline: true,
          zerolinecolor: "#444",
        },

        hovermode: "x unified",
        legend: {
          itemclick: "toggle",
          itemdoubleclick: "toggleothers",
        },
      }}
      style={{ width: "100%", height: "550px" }}
    />
  );
}