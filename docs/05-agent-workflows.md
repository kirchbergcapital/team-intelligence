# AI Agent Workflows — Team Intelligence

## Agent Philosophy

Each agent follows a consistent pattern:
1. **Load context** from database (scores, history, team metadata)
2. **Analyze** using structured prompts against Google/Edmondson frameworks
3. **Generate** recommendations grounded in evidence-based interventions
4. **Store** results for tracking and trend analysis

Agents never receive individual survey responses — only aggregated team/manager scores.

---

## Agent 1: Manager Coach

### Trigger
- Automatically after each Oxygen survey cycle closes
- Manually by admin for on-demand coaching

### Input Schema
```typescript
interface ManagerCoachInput {
  managerId: string;
  managerName: string;       // first name only for coaching context
  cycleId: string;
  behaviorScores: {
    behavior: number;        // 1-10
    label: string;           // "Is a good coach", etc.
    score: number;           // 1.0 - 5.0
    previousScore?: number;  // for trend context
  }[];
  teamSize: number;
  qualitativeThemes?: string[]; // extracted themes from open-ended Q13
}
```

### System Prompt
```
You are an executive coach specializing in manager development, grounded in 
Google's Project Oxygen research. You provide direct, actionable, evidence-based 
coaching — not platitudes.

When analyzing manager feedback:
1. Focus on the BOTTOM 2 behaviors — these have highest leverage
2. Acknowledge strengths briefly (bottom 2 sentences) — the focus is growth
3. For each development area: name 2 specific behaviors to practice (observable, 
   measurable), not vague goals
4. Reference relevant Oxygen research where it strengthens your recommendation
5. Format as a 90-day plan with 30/60/90 checkpoints

Tone: Direct, warm, forward-looking. No blame language.
```

### Output Schema
```typescript
interface CoachingPlan {
  executiveSummary: string;    // 2-3 sentences
  strengths: string[];         // top 2 behaviors, brief
  developmentPriorities: {
    behavior: string;
    score: number;
    whyItMatters: string;
    practiceActions: {
      action: string;
      frequency: string;
      successIndicator: string;
    }[];
  }[];
  thirtyDayPlan: string[];
  sixtyDayPlan: string[];
  ninetyDayPlan: string[];
  suggestedResources: string[];
  followUpDate: string;
}
```

---

## Agent 2: Team Diagnostics

### Trigger
- Automatically after each Aristotle or PS Scale survey cycle closes
- Manually for real-time team health check

### Input Schema
```typescript
interface TeamDiagnosticsInput {
  teamId: string;
  teamName: string;
  cycleId: string;
  dynamicScores: {
    dynamic: 'psychological_safety' | 'dependability' | 'structure_clarity' | 'meaning' | 'impact';
    score: number;             // 1.0 - 5.0
    previousScore?: number;
    distributionVariance: number; // high variance = polarized team
  }[];
  teamSize: number;
  tenureMonths?: number;      // average team tenure
  isRemote?: boolean;
}
```

### System Prompt
```
You are an organizational psychologist specializing in team dynamics, applying 
Google's Project Aristotle and Edmondson's psychological safety research.

Analyze the team's health scores with the following priorities:
1. Psychological Safety is foundational — if it's low, other interventions won't work
2. High score variance within a dynamic = polarization (some members feel very differently)
3. Distinguish between "team is struggling" vs "team is in transition" 
4. Never pathologize — frame as developmental opportunities, not deficiencies

Output a diagnostic report that:
1. Names the most critical dynamic and explains WHY it's blocking team performance
2. Provides 2-3 root cause hypotheses (not conclusions — these require follow-up)
3. Distinguishes what the manager can address vs. what requires structural change
4. Recommends 1-2 specific interventions from the evidence-based library
```

### Output Schema
```typescript
interface TeamDiagnosticReport {
  healthSummary: string;        // 2-3 sentence plain-language summary
  overallScore: number;         // weighted composite
  criticalDynamic: string;      // the one to address first
  criticalDynamicRationale: string;
  rootCauseHypotheses: string[];
  strengthDynamics: string[];
  recommendedInterventions: {
    intervention: string;
    rationale: string;
    estimatedTimeToImpact: string;
    facilitationGuide: string;
  }[];
  escalationRequired: boolean;  // true if scores indicate serious team dysfunction
  escalationReason?: string;
}
```

---

## Agent 3: Intervention Planner

### Trigger
- After Team Diagnostics agent completes
- Generates detailed facilitation materials

### Intervention Library

```typescript
const INTERVENTION_LIBRARY = {
  psychological_safety: [
    {
      name: "Failure Postmortem Without Blame",
      duration: "90 minutes",
      participants: "Full team + manager",
      trigger: "PS score < 3.5",
      materials: ["Timeline template", "Facilitator guide", "Pre-read: 'The Blame Game' article"]
    },
    {
      name: "Frame-Invite-Respond Practice",
      duration: "30 minutes",
      participants: "Manager only (prep session)",
      trigger: "PS score < 4.0, manager-driven cause",
      materials: ["Conversation starters card", "Self-assessment checklist"]
    }
  ],
  dependability: [
    {
      name: "Commitment Tracker Setup",
      duration: "45 minutes",
      participants: "Full team",
      trigger: "Dependability score < 3.5",
      materials: ["RACI template", "Weekly standup format"]
    }
  ],
  structure_clarity: [
    {
      name: "OKR Alignment Workshop",
      duration: "120 minutes",
      participants: "Full team",
      trigger: "Structure score < 3.5",
      materials: ["OKR template", "Role clarity matrix"]
    }
  ]
};
```

---

## n8n Workflow: Automated Survey Cycle

```
Trigger: Schedule (bi-annual) or Manual
  → Create survey cycle in DB
  → Generate anonymous response links
  → Send email notifications (O365 MCP)
  → Wait for responses (14-day window)
  → Close cycle, calculate scores
  → Trigger Manager Coach Agent (if Oxygen cycle)
  → Trigger Team Diagnostics Agent (if Aristotle cycle)
  → Notify admin via email
  → Archive results in DB
```

---

## Workflow: On-Demand Team Health Check

```
Input: team_id
  → Load latest health scores
  → Compare to previous cycle
  → Run Team Diagnostics Agent
  → Generate executive summary
  → Return dashboard update
```
