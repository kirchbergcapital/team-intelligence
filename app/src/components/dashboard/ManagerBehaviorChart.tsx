"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { BEHAVIOR_LABELS } from "@/lib/survey-configs";

interface ManagerBehaviorChartProps {
  behaviorScores: Record<string, number>;
}

function scoreColor(score: number): string {
  if (score >= 4.5) return "#10b981";
  if (score >= 3.5) return "#6366f1";
  return "#ef4444";
}

export function ManagerBehaviorChart({ behaviorScores }: ManagerBehaviorChartProps) {
  const data = Object.entries(BEHAVIOR_LABELS).map(([key, label]) => ({
    behavior: `B${key}`,
    fullLabel: label,
    score: behaviorScores[key] ?? 0,
  }));

  return (
    <div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 32, top: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
          <XAxis type="number" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="behavior" tick={{ fontSize: 11 }} width={28} />
          <ReferenceLine x={3.5} stroke="#d1d5db" strokeDasharray="4 2" label={{ value: "Avg", position: "insideTopRight", fontSize: 10 }} />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-md text-xs">
                  <p className="font-medium text-gray-900 mb-1">{d.fullLabel}</p>
                  <p className="text-gray-600">Score: <span className="font-semibold">{d.score.toFixed(2)}/5.0</span></p>
                </div>
              );
            }}
          />
          <Bar dataKey="score" radius={[0, 4, 4, 0]}>
            {data.map((entry) => (
              <Cell key={entry.behavior} fill={scoreColor(entry.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {/* Legend */}
      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
        {data.map((d) => (
          <div key={d.behavior} className="flex items-center gap-1.5 text-xs text-gray-600">
            <span className="font-medium text-gray-800">{d.behavior}</span>
            <span className="truncate">{d.fullLabel}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
