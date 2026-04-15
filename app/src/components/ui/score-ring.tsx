"use client";

import { cn } from "@/lib/utils";

interface ScoreRingProps {
  score: number;       // 1.0 – 5.0
  max?: number;
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

const sizeConfig = {
  sm: { r: 20, stroke: 4, text: "text-lg", sub: "text-xs", size: 56 },
  md: { r: 30, stroke: 5, text: "text-2xl", sub: "text-xs", size: 80 },
  lg: { r: 42, stroke: 6, text: "text-3xl", sub: "text-sm", size: 108 },
};

function scoreToColor(score: number): string {
  if (score >= 4.5) return "#10b981"; // emerald-500
  if (score >= 3.5) return "#f59e0b"; // amber-500
  return "#ef4444"; // red-500
}

export function ScoreRing({ score, max = 5, size = "md", label, className }: ScoreRingProps) {
  const cfg = sizeConfig[size];
  const circumference = 2 * Math.PI * cfg.r;
  const progress = Math.max(0, Math.min(1, (score - 1) / (max - 1)));
  const dashOffset = circumference * (1 - progress);
  const color = scoreToColor(score);
  const cx = cfg.size / 2;
  const cy = cfg.size / 2;

  return (
    <div className={cn("flex flex-col items-center gap-1", className)}>
      <svg width={cfg.size} height={cfg.size} viewBox={`0 0 ${cfg.size} ${cfg.size}`}>
        {/* Track */}
        <circle
          cx={cx} cy={cy} r={cfg.r}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={cfg.stroke}
        />
        {/* Progress */}
        <circle
          cx={cx} cy={cy} r={cfg.r}
          fill="none"
          stroke={color}
          strokeWidth={cfg.stroke}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {/* Score text */}
        <text
          x={cx} y={cy}
          textAnchor="middle"
          dominantBaseline="central"
          className={cn("font-bold fill-gray-900", cfg.text)}
          style={{ fontSize: size === "sm" ? 14 : size === "md" ? 20 : 26 }}
        >
          {score.toFixed(1)}
        </text>
      </svg>
      {label && (
        <span className={cn("text-gray-500 text-center leading-tight", cfg.sub)}>
          {label}
        </span>
      )}
    </div>
  );
}
