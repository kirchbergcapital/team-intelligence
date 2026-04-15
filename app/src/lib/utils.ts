import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import crypto from "crypto";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Hash respondent token for anonymous storage — never stores PII */
export function hashRespondent(cycleId: string, respondentToken: string): string {
  return crypto
    .createHash("sha256")
    .update(`${cycleId}:${respondentToken}`)
    .digest("hex");
}

/** Score color based on value (1-5 or 1-7 scale, normalized to 0-1) */
export function scoreColor(score: number, max = 5): string {
  const normalized = score / max;
  if (normalized >= 0.8) return "text-emerald-600";
  if (normalized >= 0.65) return "text-yellow-600";
  return "text-red-600";
}

/** Background color for heatmap cells */
export function heatmapBg(score: number, max = 5): string {
  const normalized = score / max;
  if (normalized >= 0.8) return "bg-emerald-100 text-emerald-800";
  if (normalized >= 0.65) return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
}

export function formatScore(score: number): string {
  return score.toFixed(1);
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
