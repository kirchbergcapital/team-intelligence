"use client";

interface BenchmarkBandProps {
  score: number;
  p25?: number;
  p50?: number;
  p75?: number;
  label: string;
}

export function BenchmarkBand({ score, p25, p50, p75, label }: BenchmarkBandProps) {
  const min = 1;
  const max = 5;
  const range = max - min;

  function pct(val: number) {
    return ((val - min) / range) * 100;
  }

  const scorePct = Math.min(100, Math.max(0, pct(score)));

  // Determine band the score is in
  let bandLabel = "No benchmark data";
  let dotColor = "#6366f1";
  if (p25 !== undefined && p50 !== undefined && p75 !== undefined) {
    if (score >= p75) { bandLabel = "Top quartile"; dotColor = "#16a34a"; }
    else if (score >= p50) { bandLabel = "Above median"; dotColor = "#65a30d"; }
    else if (score >= p25) { bandLabel = "Below median"; dotColor = "#ca8a04"; }
    else { bandLabel = "Bottom quartile"; dotColor = "#dc2626"; }
  }

  return (
    <div style={{ marginBottom: "8px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
        <span style={{ fontSize: "12px", fontWeight: 500, color: "#374151" }}>{label}</span>
        <span style={{ fontSize: "11px", color: dotColor, fontWeight: 600 }}>{score.toFixed(2)} — {bandLabel}</span>
      </div>
      <div style={{ position: "relative", height: "12px", borderRadius: "6px", overflow: "hidden", background: "#f3f4f6" }}>
        {/* Red zone: 0–p25 */}
        {p25 !== undefined && (
          <div
            style={{
              position: "absolute",
              left: "0%",
              width: `${pct(p25)}%`,
              height: "100%",
              background: "#fecaca",
            }}
          />
        )}
        {/* Yellow zone: p25–p50 */}
        {p25 !== undefined && p50 !== undefined && (
          <div
            style={{
              position: "absolute",
              left: `${pct(p25)}%`,
              width: `${pct(p50) - pct(p25)}%`,
              height: "100%",
              background: "#fef08a",
            }}
          />
        )}
        {/* Green zone: p50–p75 */}
        {p50 !== undefined && p75 !== undefined && (
          <div
            style={{
              position: "absolute",
              left: `${pct(p50)}%`,
              width: `${pct(p75) - pct(p50)}%`,
              height: "100%",
              background: "#bbf7d0",
            }}
          />
        )}
        {/* Top zone: p75–max */}
        {p75 !== undefined && (
          <div
            style={{
              position: "absolute",
              left: `${pct(p75)}%`,
              width: `${100 - pct(p75)}%`,
              height: "100%",
              background: "#86efac",
            }}
          />
        )}
        {/* Score dot */}
        <div
          style={{
            position: "absolute",
            left: `${scorePct}%`,
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: "10px",
            height: "10px",
            borderRadius: "50%",
            background: dotColor,
            border: "2px solid #fff",
            boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
            zIndex: 1,
          }}
        />
      </div>
      {p25 !== undefined && p50 !== undefined && p75 !== undefined && (
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "2px" }}>
          <span style={{ fontSize: "9px", color: "#9ca3af" }}>P25: {p25.toFixed(1)}</span>
          <span style={{ fontSize: "9px", color: "#9ca3af" }}>P50: {p50.toFixed(1)}</span>
          <span style={{ fontSize: "9px", color: "#9ca3af" }}>P75: {p75.toFixed(1)}</span>
        </div>
      )}
    </div>
  );
}
