// Intervention Planner Agent
// Input: team diagnostic results + context
// Output: detailed 30/60/90-day intervention roadmap with facilitation guides
// Combines evidence-based interventions with context-sensitive sequencing

import { anthropic, AI_MODEL, AI_MAX_TOKENS } from "@/lib/anthropic";
import type { TeamDiagnosticReport } from "./team-diagnostics";

export interface WorkshopMaterial {
  title: string;
  duration: string;
  participants: string;
  objective: string;
  agenda: string[];
  facilitatorNotes: string;
  preReads: string[];
}

export interface InterventionAction {
  week: string;
  action: string;
  owner: string;
  successCriteria: string;
}

export interface InterventionRoadmap {
  executiveSummary: string;
  thirtyDayActions: InterventionAction[];
  sixtyDayActions: InterventionAction[];
  ninetyDayActions: InterventionAction[];
  workshops: WorkshopMaterial[];
  successMetrics: string[];
  checkInQuestions: string[];
  riskFactors: string[];
}

export interface InterventionPlannerInput {
  teamName: string;
  teamSize: number;
  isRemote: boolean;
  diagnostic: TeamDiagnosticReport;
}

const SYSTEM_PROMPT = `You are an organizational effectiveness consultant creating specific, practical intervention plans for teams. You combine Google's Project Aristotle research with evidence-based facilitation practices.

Your intervention plans must be:
1. SPECIFIC — named workshops, exact timeframes, clear owners (manager vs HR vs team)
2. SEQUENCED correctly — Psychological Safety interventions always precede Dependability/Structure interventions
3. CONTEXT-SENSITIVE — remote vs. in-person changes the mechanics significantly
4. MEASURABLE — each action has a success criterion tied back to the diagnostic dynamics
5. REALISTIC — don't recommend more than 2 workshops in 30 days for any team

Key intervention library:
- PS: "Failure Postmortem Without Blame" (90 min, full team + manager)
- PS: "Frame-Invite-Respond Practice" (30 min, manager prep session only)
- Dependability: "Commitment Tracker Setup" (45 min, full team)
- Structure: "OKR Alignment Workshop" (120 min, full team)
- Meaning: "Impact Mapping Session" (60 min, full team)
- Remote-adapted: All workshops should have async prep option and virtual facilitation notes

IMPORTANT: Respond ONLY with valid JSON matching the specified schema. No markdown, no preamble.`;

function buildPrompt(input: InterventionPlannerInput): string {
  const criticalDynamics = input.diagnostic.recommendedInterventions
    .map((i) => `  - ${i.intervention}: ${i.rationale}`)
    .join("\n");

  return `Team: ${input.teamName}
Team size: ${input.teamSize}
Remote: ${input.isRemote ? "Yes (all interventions need virtual facilitation option)" : "No"}

Diagnostic Summary: ${input.diagnostic.healthSummary}
Critical Dynamic: ${input.diagnostic.criticalDynamic} — ${input.diagnostic.criticalDynamicRationale}

Root Causes to Address:
${input.diagnostic.rootCauseHypotheses.map((h) => `  - ${h}`).join("\n")}

Recommended Interventions from Diagnostic:
${criticalDynamics}

Escalation Required: ${input.diagnostic.escalationRequired ? "YES — " + input.diagnostic.escalationReason : "No"}

Generate a detailed 90-day intervention roadmap as JSON with this exact structure:
{
  "executiveSummary": "2-3 sentences on the overall intervention approach and expected outcome",
  "thirtyDayActions": [
    {
      "week": "Week 1-2",
      "action": "specific action",
      "owner": "manager|HR|team|all",
      "successCriteria": "observable indicator"
    }
  ],
  "sixtyDayActions": [
    {
      "week": "Week 5-6",
      "action": "...",
      "owner": "...",
      "successCriteria": "..."
    }
  ],
  "ninetyDayActions": [
    {
      "week": "Week 9-12",
      "action": "...",
      "owner": "...",
      "successCriteria": "..."
    }
  ],
  "workshops": [
    {
      "title": "Workshop name",
      "duration": "90 minutes",
      "participants": "Full team + manager",
      "objective": "specific outcome",
      "agenda": ["item 1 (15 min)", "item 2 (30 min)"],
      "facilitatorNotes": "specific facilitation guidance including what NOT to do",
      "preReads": ["material 1", "material 2"]
    }
  ],
  "successMetrics": [
    "metric 1 — how to measure at 90 days",
    "metric 2 — how to measure at 90 days"
  ],
  "checkInQuestions": [
    "question to ask team at 30 days",
    "question to ask team at 60 days",
    "question to ask team at 90 days"
  ],
  "riskFactors": [
    "risk 1 — what to watch for",
    "risk 2 — what to watch for"
  ]
}`;
}

export async function runInterventionPlannerAgent(
  input: InterventionPlannerInput
): Promise<InterventionRoadmap> {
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

  return JSON.parse(jsonStr) as InterventionRoadmap;
}
