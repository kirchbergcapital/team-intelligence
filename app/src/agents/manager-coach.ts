// Manager Coach Agent
// Input: manager behavior scores from Oxygen survey
// Output: 90-day personalized coaching plan
// Based on Google Project Oxygen research

import { anthropic, AI_MODEL, AI_MAX_TOKENS } from "@/lib/anthropic";
import { BEHAVIOR_LABELS } from "@/lib/survey-configs";
import { BehaviorScore, scoreBenchmark } from "@/lib/scoring";

export interface CoachingPlanAction {
  action: string;
  frequency: string;
  successIndicator: string;
}

export interface CoachingPlanPriority {
  behavior: string;
  score: number;
  benchmark: string;
  whyItMatters: string;
  practiceActions: CoachingPlanAction[];
}

export interface CoachingPlan {
  executiveSummary: string;
  strengths: string[];
  developmentPriorities: CoachingPlanPriority[];
  thirtyDayPlan: string[];
  sixtyDayPlan: string[];
  ninetyDayPlan: string[];
  suggestedResources: string[];
  followUpDate: string;
}

export interface ManagerCoachInput {
  managerId: string;
  managerFirstName: string;
  teamSize: number;
  behaviors: BehaviorScore[];
  qualitativeThemes: string[];
  previousOverallScore?: number;
}

const SYSTEM_PROMPT = `You are an executive coach specializing in manager development, grounded in Google's Project Oxygen research. You provide direct, actionable, evidence-based coaching — not generic platitudes.

Project Oxygen identified 10 key manager behaviors. The research found that:
1. Coaching quality is the #1 differentiator (not technical expertise, which ranked #8)
2. Moving a manager from bottom quartile to median improves team productivity by ~10%
3. Top managers create psychological safety in 1:1s and discuss career proactively

When analyzing manager feedback:
- Focus exclusively on the BOTTOM 2 behaviors — highest development leverage
- Name specific, observable behaviors to practice (not vague goals like "communicate better")
- Reference Oxygen research where it reinforces your recommendation
- Acknowledge top 2 strengths briefly at the end, not the beginning
- Format as a 90-day plan with 30/60/90 checkpoints

Tone: Direct, warm, forward-looking. Zero blame language. Frame everything as opportunity, not deficit.

IMPORTANT: Respond ONLY with valid JSON matching the specified schema. No markdown, no preamble.`;

function buildPrompt(input: ManagerCoachInput): string {
  const behaviorSummary = input.behaviors
    .map((b) => `  Behavior ${b.behavior}: "${b.label}" — Score: ${b.score.toFixed(1)}/5.0 ${b.isBottomTwo ? "← LOWEST" : ""}`)
    .join("\n");

  const qualSection = input.qualitativeThemes.length > 0
    ? `\nQualitative themes from open-ended responses:\n${input.qualitativeThemes.map((t) => `  - ${t}`).join("\n")}`
    : "";

  const trendSection = input.previousOverallScore !== undefined
    ? `\nPrevious overall score: ${input.previousOverallScore.toFixed(1)} (${input.previousOverallScore < (input.behaviors.reduce((a, b) => a + b.score, 0) / input.behaviors.length) ? "improving" : "declining"})`
    : "";

  return `Manager: ${input.managerFirstName}
Team size: ${input.teamSize} reports
${trendSection}

Behavior scores (Google Oxygen 10 behaviors, 1-5 scale):
${behaviorSummary}
${qualSection}

Generate a personalized 90-day coaching plan as JSON with this exact structure:
{
  "executiveSummary": "2-3 sentence plain-language summary of development focus",
  "strengths": ["strength 1", "strength 2"],
  "developmentPriorities": [
    {
      "behavior": "behavior name",
      "score": 3.2,
      "benchmark": "Needs Attention|Average|Above Average|Top Quartile",
      "whyItMatters": "evidence-based reason why this behavior impacts team performance",
      "practiceActions": [
        {"action": "specific observable action", "frequency": "daily|weekly|each 1:1", "successIndicator": "how you'll know it's working"},
        {"action": "...", "frequency": "...", "successIndicator": "..."}
      ]
    }
  ],
  "thirtyDayPlan": ["action 1", "action 2", "action 3"],
  "sixtyDayPlan": ["action 1", "action 2"],
  "ninetyDayPlan": ["action 1", "action 2"],
  "suggestedResources": ["resource 1", "resource 2"],
  "followUpDate": "YYYY-MM-DD (90 days from today)"
}`;
}

export async function runManagerCoachAgent(input: ManagerCoachInput): Promise<CoachingPlan> {
  // Log benchmark info for each behavior (for context in prompt)
  const behaviorsWithBenchmarks = input.behaviors.map((b) => ({
    ...b,
    benchmark: scoreBenchmark(b.score).label,
  }));
  void behaviorsWithBenchmarks;

  const message = await anthropic.messages.create({
    model: AI_MODEL,
    max_tokens: AI_MAX_TOKENS,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildPrompt(input) }],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from Claude");
  }

  // Parse JSON — Claude is instructed to return only JSON
  const text = content.text.trim();
  const jsonStart = text.indexOf("{");
  const jsonEnd = text.lastIndexOf("}");
  const jsonStr = text.slice(jsonStart, jsonEnd + 1);

  return JSON.parse(jsonStr) as CoachingPlan;
}

// Convenience: add behavior labels to input from behavior numbers
export function prepareBehaviorScores(
  behaviorScores: Record<string, number>
): BehaviorScore[] {
  return Object.entries(BEHAVIOR_LABELS).map(([key, label]) => ({
    behavior: key,
    label,
    score: behaviorScores[key] ?? 0,
    questionCount: 0,
    isBottomTwo: false,
  })).map((b, _, arr) => {
    const sorted = [...arr].sort((a, c) => a.score - c.score);
    const bottomTwoSet = new Set(sorted.slice(0, 2).map((s) => s.behavior));
    return { ...b, isBottomTwo: bottomTwoSet.has(b.behavior) };
  });
}
