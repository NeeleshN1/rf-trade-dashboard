"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Papa from "papaparse";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

export default function TradePlot() {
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
    return <p>Loading simulations...</p>;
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
    for (let s = 0; s < simulationNames.length; s++) {
      sum += seriesReturns[simulationNames[s]][t];
    }
    return sum / simulationNames.length;
  });

  // ---- simulation traces ----
  const simulationTraces = simulationNames.map((name) => ({
    x: dates,
    y: seriesReturns[name],
    type: "scatter",
    mode: "lines",
    name,
    line: { width: 1 },
  }));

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

  // ---- mean trace ----
  const meanTrace = {
    x: dates,
    y: meanReturns,
    type: "scatter",
    mode: "lines",
    name: "Mean Strategy",
    line: {
      color: "black",
      width: 3,
    },
  };

  return (
    <Plot
      data={[
        ...simulationTraces,
        spyTrace,
        meanTrace,
      ]}
      layout={{
        title: {
        text: "Random Forest Portfolio Simulations",
        font : { size: 18},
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
            standoff: 7,
          },
          ticksuffix: "%",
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
