"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import { useTradesData } from "./useTradesData";

// Plotly dynamic import with TS-safe cast
const Plot = dynamic(() => import("react-plotly.js"), {
  ssr: false,
}) as React.ComponentType<any>;

type ViewType = "all" | "mean" | "drawdown";

export default function UnifiedPlot({ view }: { view: ViewType }) {
  const { rows, loading } = useTradesData();

  const { data, layout } = useMemo(() => {
    if (loading || rows.length === 0) {
      return { data: [], layout: {} };
    }

    const dates = rows.map((r: any) => r.Date);
    const allSeries = Object.keys(rows[0]).filter((k) => k !== "Date");
    const simulations = allSeries.filter((k) => k !== "SPY");

    // IMPORTANT CHANGE #1:
    // Use cumulative WEALTH directly (NO % here)
    const wealth: Record<string, number[]> = {};
    for (const name of allSeries) {
      wealth[name] = rows.map((r: any) => r[name]);
    }

    let traces: any[] = [];
    let titleText = "";

    // ---------- ALL SIMULATIONS ----------
    // ---------- ALL SIMULATIONS ----------
    if (view === "all") {
      titleText = "Random Forest Portfolio Simulations";

      // Mean wealth across simulations
      const meanWealth = dates.map(
        (_, i) =>
          simulations.reduce((sum, s) => sum + wealth[s][i], 0) /
          simulations.length
      );

      traces = [
        // Individual simulations
        ...simulations.map((name) => ({
          x: dates,
          y: wealth[name].map((v) => (v - 1) * 100),
          type: "scatter",
          mode: "lines",
          name,
          line: { width: 1 },
        })),

        // Mean strategy (BLACK)
        {
          x: dates,
          y: meanWealth.map((v) => (v - 1) * 100),
          type: "scatter",
          mode: "lines",
          name: "Mean Strategy",
          line: {
            width: 3,
            color: "black",
          },
        },

        // SPY
        {
          x: dates,
          y: wealth.SPY.map((v) => (v - 1) * 100),
          type: "scatter",
          mode: "lines",
          name: "SPY",
          line: {
            width: 3,
            color: "#4C72B0",
          },
        },
      ];
    }


    // ---------- MEAN VS SPY ----------
    if (view === "mean") {
      titleText = "Mean Strategy vs SPY";

      const meanWealth = dates.map(
        (_, i) =>
          simulations.reduce((sum, s) => sum + wealth[s][i], 0) /
          simulations.length
      );

      traces = [
        {
          x: dates,
          y: meanWealth.map((v) => (v - 1) * 100),
          type: "scatter",
          mode: "lines",
          name: "Mean Strategy",
          line: { width: 3, color: "black" },
        },
        {
          x: dates,
          y: wealth.SPY.map((v) => (v - 1) * 100),
          type: "scatter",
          mode: "lines",
          name: "SPY",
          line: { width: 3, color: "#4C72B0" },
        },
      ];
    }

    // ---------- DRAWDOWN (FIXED) ----------
    if (view === "drawdown") {
      titleText = "Drawdown Comparison";

      // IMPORTANT CHANGE #2:
      // Drawdown computed on WEALTH, not % returns
      const computeDrawdown = (w: number[]) => {
        let peak = w[0];
        return w.map((v) => {
          peak = Math.max(peak, v);
          return (v / peak - 1) * 100;
        });
      };

      const meanWealth = dates.map(
        (_, i) =>
          simulations.reduce((sum, s) => sum + wealth[s][i], 0) /
          simulations.length
      );

      traces = [
        {
          x: dates,
          y: computeDrawdown(meanWealth),
          type: "scatter",
          mode: "lines",
          name: "Mean Strategy Drawdown",
          line: { width: 3, color: "black" },
        },
        {
          x: dates,
          y: computeDrawdown(wealth.SPY),
          type: "scatter",
          mode: "lines",
          name: "SPY Drawdown",
          line: { width: 3, color: "#4C72B0" },
        },
      ];
    }

    return {
      data: traces,
      layout: {
        title: { 
          text: titleText, 
          x: 0.5,
          y: 0.92,
          xanchor: "center",
          yanchor: "top",
        },
        xaxis: { type: "date", title: { text: "Date" } },
        yaxis: {
          title: {
            text: view === "drawdown"
              ? "Drawdown (%)"
              : "Cumulative Return (%)",
          },
          ticksuffix: "%",
        },
        hovermode: "x unified",
        showlegend: true,
      },
    };
  }, [rows, loading, view]);

  if (loading) {
    return <p>Loading chart…</p>;
  }

  return (
    <div style={{ width: "100%", height: "550px", overflow: "hidden" }}>
      <Plot
        data={data}
        layout={layout}
        style={{ width: "100%", height: "550px" }}
        config={{
          responsive: false, // prevents flicker
        }}
      />
    </div>
  );
}
