// Team Diagnostics Agent
// Input: team health scores from Aristotle/PS survey
// Output: diagnostic report with root cause hypotheses and intervention priorities
// Based on Google Project Aristotle and Edmondson (1999)

import { anthropic, AI_MODEL, AI_MAX_TOKENS } from "@/lib/anthropic";
import { TeamDynamicScore } from "@/lib/scoring";

export interface InterventionRecommendation {
  intervention: string;
  rationale: string;
  estimatedTimeToImpact: string;
  facilitationGuide: string;
}

export interface TeamDiagnosticReport {
  healthSummary: string;
  overallScore: number;
  criticalDynamic: string;
  criticalDynamicRationale: string;
  rootCauseHypotheses: string[];
  strengthDynamics: string[];
  recommendedInterventions: InterventionRecommendation[];
  escalationRequired: boolean;
  escalationReason?: string;
}

export interface TeamDiagnosticsInput {
  teamId: string;
  teamName: string;
  teamSize: number;
  isRemote: boolean;
  dynamics: TeamDynamicScore[];
  overallScore: number;
  previousOverallScore?: number;
  tenureMonthsAvg?: number;
}

const SYSTEM_PROMPT = `You are an organizational psychologist specializing in team dynamics, applying Google's Project Aristotle and Edmondson's (1999) psychological safety research.

Key research principles you apply:
- Psychological Safety is foundational. If it scores below 3.2/5.0, other interventions have limited effect until PS improves.
- High score variance within a dynamic signals team polarization (some members feel very differently) — more concerning than a uniformly low average.
- The 5 dynamics in order of importance: Psychological Safety (35%), Dependability (25%), Structure & Clarity (20%), Meaning (10%), Impact (10%)
- Psychological Safety is a team property, not an individual one. Don't pathologize individuals.
- Remote teams typically score 0.2-0.4 lower on Psychological Safety — adjust your benchmarks.

Critical threshold: Any dynamic < 3.2/5.0 requires active intervention.

When diagnosing:
1. Name the most critical dynamic with a specific causal explanation (not just "it's low")
2. Distinguish manager-addressable issues from structural/org issues
3. Provide 2-3 root cause hypotheses — frame as hypotheses to investigate, not conclusions
4. Match interventions to evidence-based approaches from the research
5. Escalation is warranted when: PS < 2.5, or 3+ dynamics are critical, or there's a declining trend

Tone: Clinical and objective. Constructive framing. No blame. Acknowledge complexity.

IMPORTANT: Respond ONLY with valid JSON matching the specified schema. No markdown, no preamble.`;

function buildPrompt(input: TeamDiagnosticsInput): string {
  const dynamicSummary = input.dynamics
    .sort((a, b) => a.score - b.score)
    .map(
      (d) =>
        `  ${d.label}: ${d.score.toFixed(2)}/5.0${d.stddev > 0.8 ? " (HIGH VARIANCE — polarized)" : ""}${d.isCritical ? " ⚠ CRITICAL" : ""}`
    )
    .join("\n");

  const trendSection = input.previousOverallScore !== undefined
    ? `\nPrevious overall score: ${input.previousOverallScore.toFixed(2)} (${input.overallScore > input.previousOverallScore ? "improving ↑" : "declining ↓"})`
    : "";

  return `Team: ${input.teamName}
Team size: ${input.teamSize}
Remote: ${input.isRemote ? "Yes" : "No"}
Average tenure: ${input.tenureMonthsAvg ? `${input.tenureMonthsAvg} months` : "Unknown"}
Overall score: ${input.overallScore.toFixed(2)}/5.0${trendSection}

Dynamics (sorted worst-to-best):
${dynamicSummary}

Generate a team diagnostic report as JSON with this exact structure:
{
  "healthSummary": "2-3 sentence plain-language summary of team health for a non-specialist reader",
  "overallScore": ${input.overallScore},
  "criticalDynamic": "name of the most critical dynamic to address first",
  "criticalDynamicRationale": "specific explanation of why this is the highest-leverage intervention point",
  "rootCauseHypotheses": [
    "hypothesis 1 — specific and testable",
    "hypothesis 2 — specific and testable",
    "hypothesis 3 — specific and testable"
  ],
  "strengthDynamics": ["dynamic 1 (score)", "dynamic 2 (score)"],
  "recommendedInterventions": [
    {
      "intervention": "Name of specific intervention",
      "rationale": "Why this intervention addresses the root cause",
      "estimatedTimeToImpact": "e.g. 4-6 weeks",
      "facilitationGuide": "Step-by-step guide: who, when, how long, what to say/do"
    }
  ],
  "escalationRequired": false,
  "escalationReason": null
}`;
}

export async function runTeamDiagnosticsAgent(
  input: TeamDiagnosticsInput
): Promise<TeamDiagnosticReport> {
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

  const text = content.text.trim();
  const jsonStart = text.indexOf("{");
  const jsonEnd = text.lastIndexOf("}");
  const jsonStr = text.slice(jsonStart, jsonEnd + 1);

  return JSON.parse(jsonStr) as TeamDiagnosticReport;
}
