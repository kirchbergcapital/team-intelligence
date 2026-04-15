// Scoring algorithms for all three survey types
// Based on Google Project Oxygen, Aristotle, and Edmondson PS Scale

import { ARISTOTLE_SURVEY, PS_SCALE_SURVEY, OXYGEN_SURVEY, BEHAVIOR_LABELS } from "./survey-configs";

export type ResponseMap = Record<string, number>;

// ─────────────────────────────────────────────
// Aristotle Team Health Score
// ─────────────────────────────────────────────

export interface TeamDynamicScore {
  dynamic: string;
  label: string;
  score: number;          // 1.0 – 5.0
  questionCount: number;
  mean: number;
  stddev: number;
  isCritical: boolean;    // score < 3.2 triggers intervention
}

export interface TeamHealthResult {
  psychologicalSafety: number;
  dependability: number;
  structureClarity: number;
  meaning: number;
  impact: number;
  overallScore: number;
  dynamics: TeamDynamicScore[];
  distributionData: Record<string, { mean: number; stddev: number; min: number; max: number }>;
}

const ARISTOTLE_WEIGHTS = {
  psychological_safety: 0.35,
  dependability: 0.25,
  structure_clarity: 0.20,
  meaning: 0.10,
  impact: 0.10,
};

const CRITICAL_THRESHOLD = 3.2;

/** Calculate team health score from an array of response maps */
export function calculateTeamHealthScore(
  allResponses: ResponseMap[],
  surveyType: "ARISTOTLE" | "PS_SCALE" = "ARISTOTLE"
): TeamHealthResult {
  const config = surveyType === "PS_SCALE" ? PS_SCALE_SURVEY : ARISTOTLE_SURVEY;

  // Group questions by dynamic
  const groupedQuestions: Record<string, string[]> = {};
  for (const q of config.questions) {
    if (!q.groupKey || q.groupKey === "open") continue;
    if (!groupedQuestions[q.groupKey]) groupedQuestions[q.groupKey] = [];
    groupedQuestions[q.groupKey].push(q.id);
  }

  const reverseScored = new Set(
    config.questions.filter((q) => q.reverseScored).map((q) => q.id)
  );
  const maxScore = config.scale === "likert7" ? 7 : 5;

  // Calculate per-dynamic scores across all responses
  const dynamicScores: Record<string, number[]> = {};
  for (const group of Object.keys(groupedQuestions)) {
    dynamicScores[group] = [];
  }

  for (const response of allResponses) {
    for (const [group, qIds] of Object.entries(groupedQuestions)) {
      const scores: number[] = [];
      for (const qId of qIds) {
        const raw = response[qId];
        if (raw === undefined) continue;
        // Apply reverse scoring
        const adjusted = reverseScored.has(qId) ? maxScore + 1 - raw : raw;
        // Normalize to 1-5 if 7-point scale
        const normalized = config.scale === "likert7" ? ((adjusted - 1) / 6) * 4 + 1 : adjusted;
        scores.push(normalized);
      }
      if (scores.length > 0) {
        const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
        dynamicScores[group].push(avg);
      }
    }
  }

  // Aggregate per dynamic
  function stats(values: number[]) {
    if (values.length === 0) return { mean: 0, stddev: 0, min: 0, max: 0 };
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
    return {
      mean: +mean.toFixed(2),
      stddev: +Math.sqrt(variance).toFixed(2),
      min: +Math.min(...values).toFixed(2),
      max: +Math.max(...values).toFixed(2),
    };
  }

  const distributionData: Record<string, { mean: number; stddev: number; min: number; max: number }> = {};
  for (const group of Object.keys(dynamicScores)) {
    distributionData[group] = stats(dynamicScores[group]);
  }

  const ps = distributionData["psychological_safety"]?.mean ?? 0;
  const dep = distributionData["dependability"]?.mean ?? 0;
  const sc = distributionData["structure_clarity"]?.mean ?? 0;
  const m = distributionData["meaning"]?.mean ?? 0;
  const imp = distributionData["impact"]?.mean ?? 0;

  const overall =
    ps * ARISTOTLE_WEIGHTS.psychological_safety +
    dep * ARISTOTLE_WEIGHTS.dependability +
    sc * ARISTOTLE_WEIGHTS.structure_clarity +
    m * ARISTOTLE_WEIGHTS.meaning +
    imp * ARISTOTLE_WEIGHTS.impact;

  const dynamicLabels: Record<string, string> = {
    psychological_safety: "Psychological Safety",
    dependability: "Dependability",
    structure_clarity: "Structure & Clarity",
    meaning: "Meaning of Work",
    impact: "Impact of Work",
  };

  const dynamics: TeamDynamicScore[] = [
    { dynamic: "psychological_safety", label: "Psychological Safety", score: ps, questionCount: groupedQuestions["psychological_safety"]?.length ?? 0, mean: distributionData["psychological_safety"]?.mean ?? 0, stddev: distributionData["psychological_safety"]?.stddev ?? 0, isCritical: ps < CRITICAL_THRESHOLD },
    { dynamic: "dependability", label: "Dependability", score: dep, questionCount: groupedQuestions["dependability"]?.length ?? 0, mean: distributionData["dependability"]?.mean ?? 0, stddev: distributionData["dependability"]?.stddev ?? 0, isCritical: dep < CRITICAL_THRESHOLD },
    { dynamic: "structure_clarity", label: "Structure & Clarity", score: sc, questionCount: groupedQuestions["structure_clarity"]?.length ?? 0, mean: distributionData["structure_clarity"]?.mean ?? 0, stddev: distributionData["structure_clarity"]?.stddev ?? 0, isCritical: sc < CRITICAL_THRESHOLD },
    { dynamic: "meaning", label: "Meaning of Work", score: m, questionCount: groupedQuestions["meaning"]?.length ?? 0, mean: distributionData["meaning"]?.mean ?? 0, stddev: distributionData["meaning"]?.stddev ?? 0, isCritical: m < CRITICAL_THRESHOLD },
    { dynamic: "impact", label: "Impact of Work", score: imp, questionCount: groupedQuestions["impact"]?.length ?? 0, mean: distributionData["impact"]?.mean ?? 0, stddev: distributionData["impact"]?.stddev ?? 0, isCritical: imp < CRITICAL_THRESHOLD },
  ];

  void dynamicLabels; // suppress unused warning

  return {
    psychologicalSafety: +ps.toFixed(2),
    dependability: +dep.toFixed(2),
    structureClarity: +sc.toFixed(2),
    meaning: +m.toFixed(2),
    impact: +imp.toFixed(2),
    overallScore: +overall.toFixed(2),
    dynamics,
    distributionData,
  };
}

// ─────────────────────────────────────────────
// Oxygen Manager Effectiveness Score
// ─────────────────────────────────────────────

export interface BehaviorScore {
  behavior: string;
  label: string;
  score: number;    // 1.0 – 5.0
  questionCount: number;
  isBottomTwo: boolean;
}

export interface ManagerEffectivenessResult {
  behaviorScores: Record<string, number>;   // { "1": 4.2, ... "10": 3.8 }
  overallScore: number;
  behaviors: BehaviorScore[];
  bottomTwoBehaviors: BehaviorScore[];
  qualitativeThemes: string[];
}

/** Calculate manager effectiveness from Oxygen survey responses */
export function calculateManagerEffectivenessScore(
  allResponses: ResponseMap[],
  qualitativeTexts: string[] = []
): ManagerEffectivenessResult {
  const questions = OXYGEN_SURVEY.questions.filter((q) => q.groupKey !== "open");

  // Group question IDs by behavior number
  const behaviorGroups: Record<string, string[]> = {};
  for (const q of questions) {
    const key = q.groupKey!;
    if (!behaviorGroups[key]) behaviorGroups[key] = [];
    behaviorGroups[key].push(q.id);
  }

  // Aggregate scores per behavior across all responses
  const behaviorAggregates: Record<string, number[]> = {};
  for (const response of allResponses) {
    for (const [behavior, qIds] of Object.entries(behaviorGroups)) {
      if (!behaviorAggregates[behavior]) behaviorAggregates[behavior] = [];
      const scores = qIds.map((id) => response[id]).filter((s): s is number => s !== undefined);
      if (scores.length > 0) {
        behaviorAggregates[behavior].push(scores.reduce((a, b) => a + b, 0) / scores.length);
      }
    }
  }

  // Final behavior scores
  const behaviorScores: Record<string, number> = {};
  for (const [behavior, values] of Object.entries(behaviorAggregates)) {
    behaviorScores[behavior] = values.length > 0
      ? +(values.reduce((a, b) => a + b, 0) / values.length).toFixed(2)
      : 0;
  }

  const overallScore = +(
    Object.values(behaviorScores).reduce((a, b) => a + b, 0) /
    Math.max(Object.values(behaviorScores).length, 1)
  ).toFixed(2);

  const behaviors: BehaviorScore[] = Object.entries(BEHAVIOR_LABELS).map(([key, label]) => ({
    behavior: key,
    label,
    score: behaviorScores[key] ?? 0,
    questionCount: behaviorGroups[key]?.length ?? 0,
    isBottomTwo: false,
  }));

  // Mark bottom 2 by score
  const sorted = [...behaviors].sort((a, b) => a.score - b.score);
  const bottomTwo = new Set(sorted.slice(0, 2).map((b) => b.behavior));
  behaviors.forEach((b) => { b.isBottomTwo = bottomTwo.has(b.behavior); });

  return {
    behaviorScores,
    overallScore,
    behaviors,
    bottomTwoBehaviors: behaviors.filter((b) => b.isBottomTwo),
    qualitativeThemes: qualitativeTexts.filter(Boolean),
  };
}

/** Benchmark label for a score */
export function scoreBenchmark(score: number): { label: string; color: string } {
  if (score >= 4.5) return { label: "Top Quartile", color: "emerald" };
  if (score >= 4.0) return { label: "Above Average", color: "green" };
  if (score >= 3.5) return { label: "Average", color: "yellow" };
  return { label: "Needs Attention", color: "red" };
}
