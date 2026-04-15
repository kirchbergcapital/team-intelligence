"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface TeamRadarChartProps {
  scores: {
    psychological_safety: number;
    dependability: number;
    structureClarity: number;
    meaning: number;
    impact: number;
  };
  previousScores?: {
    psychological_safety: number;
    dependability: number;
    structureClarity: number;
    meaning: number;
    impact: number;
  };
}

export function TeamRadarChart({ scores, previousScores }: TeamRadarChartProps) {
  const data = [
    { subject: "Psych Safety", current: scores.psychological_safety, previous: previousScores?.psychological_safety },
    { subject: "Dependability", current: scores.dependability, previous: previousScores?.dependability },
    { subject: "Structure", current: scores.structureClarity, previous: previousScores?.structureClarity },
    { subject: "Meaning", current: scores.meaning, previous: previousScores?.meaning },
    { subject: "Impact", current: scores.impact, previous: previousScores?.impact },
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
        <PolarGrid stroke="#e5e7eb" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: "#6b7280", fontSize: 12 }}
        />
        {previousScores && (
          <Radar
            name="Previous"
            dataKey="previous"
            stroke="#d1d5db"
            fill="#f3f4f6"
            fillOpacity={0.4}
            strokeDasharray="4 2"
          />
        )}
        <Radar
          name="Current"
          dataKey="current"
          stroke="#6366f1"
          fill="#6366f1"
          fillOpacity={0.25}
          strokeWidth={2}
        />
        <Tooltip
          formatter={(value) => [typeof value === "number" ? value.toFixed(2) : value, ""]}
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
