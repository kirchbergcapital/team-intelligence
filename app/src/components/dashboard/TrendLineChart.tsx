"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

export interface TrendDataPoint {
  date: string;
  psychological_safety?: number;
  dependability?: number;
  structure_clarity?: number;
  meaning?: number;
  impact?: number;
  overall?: number;
}

interface TrendLineChartProps {
  data: TrendDataPoint[];
  showAll?: boolean;   // if false, show only 'overall'
}

const LINE_CONFIG = [
  { key: "overall", color: "#6366f1", label: "Overall" },
  { key: "psychological_safety", color: "#10b981", label: "Psych Safety" },
  { key: "dependability", color: "#3b82f6", label: "Dependability" },
  { key: "structure_clarity", color: "#f59e0b", label: "Structure" },
  { key: "meaning", color: "#ec4899", label: "Meaning" },
  { key: "impact", color: "#8b5cf6", label: "Impact" },
];

export function TrendLineChart({ data, showAll = false }: TrendLineChartProps) {
  const lines = showAll ? LINE_CONFIG : LINE_CONFIG.filter((l) => l.key === "overall");

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11 }} />
        <ReferenceLine y={3.2} stroke="#fca5a5" strokeDasharray="4 2" label={{ value: "Critical", position: "insideRight", fontSize: 9, fill: "#ef4444" }} />
        <Tooltip
          formatter={(value, name) => [typeof value === "number" ? value.toFixed(2) : value, name]}
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
        />
        {showAll && <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />}
        {lines.map((l) => (
          <Line
            key={l.key}
            type="monotone"
            dataKey={l.key}
            stroke={l.color}
            strokeWidth={l.key === "overall" ? 2.5 : 1.5}
            dot={{ r: 4 }}
            name={l.label}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
