"use client";

import { useState } from "react";
import UnifiedPlot from "./components/UnifiedPlot";

export default function Home() {
  const [activeView, setActiveView] = useState<"all" | "mean" | "drawdown">("mean");
  const [showMethods, setShowMethods] = useState(false);

  return (
    <main style={{ padding: "24px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <h1
          style={{
            marginBottom: "16px",
            textAlign: "center",
            fontWeight: 600,
          }}
        >
          Random Forest Driven Systematic Equity Trading Strategy
        </h1>

        {/* Buttons */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button onClick={() => setActiveView("mean")} style={buttonStyle(activeView === "mean")}>
            Mean vs SPY
          </button>

          <button
            onClick={() => setActiveView("drawdown")}
            style={buttonStyle(activeView === "drawdown")}
          >
            Drawdown
          </button>

          <button onClick={() => setActiveView("all")} style={buttonStyle(activeView === "all")}>
            All Simulations
          </button>

          <button onClick={() => setShowMethods(!showMethods)} style={buttonStyle(showMethods)}>
            Methods
          </button>
        </div>
      </div>

      {/* Chart Container (ONE chart at a time — Plotly-safe) */}
      <div
        style={{
          width: "100%",
          height: "550px",
          overflow: "hidden",
        }}
      >
        <UnifiedPlot view={activeView} />
      </div>

      {/* Caption */}
      <p
        style={{
          textAlign: "center",
          marginTop: "8px",
          fontSize: "12px",
          color: "#9ca3af",
        }}
      >
        Interactive chart — hover to inspect values, double click legend items to toggle strategies
      </p>

      {/* Methods Section */}
      {showMethods && (
        <div
          style={{
            maxWidth: "900px",
            margin: "32px auto 0",
            padding: "24px 28px",
            border: "1px solid #333",
            borderRadius: "12px",
            background: "linear-gradient(180deg, #0b1220 0%, #070d18 100%)",
            color: "#e5e7eb",
            lineHeight: 1.7,
            fontSize: "14.5px",
          }}
        >
          <h2
            style={{
              marginBottom: "16px",
              fontSize: "20px",
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            Methodology Overview
          </h2>

          <div style={{ textAlign: "left" }}>
            This project evaluates a{" "}
            <strong>Random Forest–driven systematic equity trading strategy</strong> using historical
            market data within a fixed-horizon binary classification framework. A set of{" "}
            <IndicatorTooltip /> capturing return dynamics, momentum, trend, volatility, and volume
            information is computed daily and used as input features for the model. The Random Forest
            classifier estimates the probability of positive future returns, and long trades in SPY
            are executed only when model confidence exceeds a predefined threshold, reducing noise
            sensitivity and overtrading. Performance is assessed across multiple simulated runs and
            compared against a passive SPY benchmark using cumulative returns, excess returns, and
            drawdown analysis.
          </div>

          <p
            style={{
              marginTop: "16px",
              fontSize: "13px",
              color: "#9ca3af",
              textAlign: "center",
            }}
          >
            All results shown are out-of-sample and intended for research and educational purposes only.
          </p>
        </div>
      )}
    </main>
  );
}

/* ---------- Indicator Tooltip ---------- */
function IndicatorTooltip() {
  const [visible, setVisible] = useState(false);

  return (
    <span
      style={{ position: "relative", display: "inline-block" }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <span
        style={{
          textDecoration: "underline",
          textDecorationStyle: "dotted",
          cursor: "pointer",
          color: "#93c5fd",
        }}
      >
        technical indicators
      </span>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "140%",
          transform: "translateX(-50%)",
          width: "260px",
          padding: "10px 12px",
          backgroundColor: "#020617",
          border: "1px solid #334155",
          borderRadius: "8px",
          color: "#e5e7eb",
          fontSize: "12.5px",
          lineHeight: 1.5,
          opacity: visible ? 1 : 0,
          pointerEvents: "none",
          transition: "opacity 0.15s ease",
          zIndex: 50,
        }}
      >
        <div style={{ textAlign: "center", fontWeight: 600, marginBottom: "6px" }}>
          Indicators Used
        </div>
        <ul style={{ margin: "6px 0 0", paddingLeft: "16px" }}>
          <li>Daily Return</li>
          <li>RSI (Relative Strength Index)</li>
          <li>MACD (Moving Average Convergence Divergence)</li>
          <li>HLC3 (Typical Price)</li>
          <li>Simple Moving Averages</li>
          <li>TEMA (Triple Exponential Moving Average)</li>
          <li>Bollinger Bands</li>
          <li>OBV (On Balance Volume)</li>
        </ul>
      </div>
    </span>
  );
}

/* ---------- Button Styling ---------- */
function buttonStyle(active: boolean) {
  return {
    padding: "10px 18px",
    borderRadius: "8px",
    border: active ? "1px solid #2563eb" : "1px solid #444",
    backgroundColor: active ? "#2563eb" : "transparent",
    color: active ? "#fff" : "#ddd",
    cursor: "pointer",
    fontWeight: 500,
    transition: "all 0.2s ease",
  };
}
