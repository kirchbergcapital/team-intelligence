// Survey configurations based on:
// - Google Project Aristotle (5 dynamics)
// - Amy Edmondson Psychological Safety Scale (1999)
// - Google Project Oxygen (10 behaviors, 13-question survey)

export type ScaleType = "likert5" | "likert7";

export interface SurveyQuestion {
  id: string;
  text: string;
  reverseScored?: boolean;
  groupKey?: string; // maps to a scoring dimension
}

export interface SurveyConfig {
  type: "ARISTOTLE" | "PS_SCALE" | "OXYGEN";
  title: string;
  description: string;
  scale: ScaleType;
  scaleLabels: string[];
  questions: SurveyQuestion[];
  estimatedMinutes: number;
}

// ─────────────────────────────────────────────
// Google Project Aristotle — 5 Dynamics Survey
// Scale: 1-5 Likert
// Source: re:Work with Google (CC BY-NC-SA 4.0)
// ─────────────────────────────────────────────
export const ARISTOTLE_SURVEY: SurveyConfig = {
  type: "ARISTOTLE",
  title: "Team Effectiveness Survey",
  description:
    "Help us understand how well your team works together. All responses are anonymous and aggregated.",
  scale: "likert5",
  scaleLabels: [
    "Strongly Disagree",
    "Disagree",
    "Neutral",
    "Agree",
    "Strongly Agree",
  ],
  estimatedMinutes: 5,
  questions: [
    // Psychological Safety (7 items)
    {
      id: "ps1",
      groupKey: "psychological_safety",
      text: "If I make a mistake on this team, it is not held against me.",
    },
    {
      id: "ps2",
      groupKey: "psychological_safety",
      text: "Members of this team are able to bring up problems and tough issues.",
    },
    {
      id: "ps3",
      groupKey: "psychological_safety",
      text: "People on this team sometimes reject others for being different.",
      reverseScored: true,
    },
    {
      id: "ps4",
      groupKey: "psychological_safety",
      text: "It is safe to take a risk on this team.",
    },
    {
      id: "ps5",
      groupKey: "psychological_safety",
      text: "It is difficult to ask other members of this team for help.",
      reverseScored: true,
    },
    {
      id: "ps6",
      groupKey: "psychological_safety",
      text: "No one on this team would deliberately act in a way that undermines my efforts.",
    },
    {
      id: "ps7",
      groupKey: "psychological_safety",
      text: "Working with members of this team, my unique skills and talents are valued and utilized.",
    },
    // Dependability (3 items)
    {
      id: "d1",
      groupKey: "dependability",
      text: "When my teammates say they'll do something, they follow through with it.",
    },
    {
      id: "d2",
      groupKey: "dependability",
      text: "I can rely on my teammates to get work done on time.",
    },
    {
      id: "d3",
      groupKey: "dependability",
      text: "Work doesn't fall through the cracks on this team.",
    },
    // Structure & Clarity (3 items)
    {
      id: "sc1",
      groupKey: "structure_clarity",
      text: "Our team has clear goals.",
    },
    {
      id: "sc2",
      groupKey: "structure_clarity",
      text: "Our team has a clear, efficient decision-making process.",
    },
    {
      id: "sc3",
      groupKey: "structure_clarity",
      text: "I clearly understand what is expected of me.",
    },
    // Meaning (2 items)
    {
      id: "m1",
      groupKey: "meaning",
      text: "I find the work that I do on this team to be meaningful.",
    },
    {
      id: "m2",
      groupKey: "meaning",
      text: "The work I do on this team gives me a sense of personal accomplishment.",
    },
    // Impact (2 items)
    {
      id: "i1",
      groupKey: "impact",
      text: "I understand how our team's work contributes to the goals of the company.",
    },
    {
      id: "i2",
      groupKey: "impact",
      text: "I believe this team's work makes a difference.",
    },
  ],
};

// ─────────────────────────────────────────────
// Edmondson Psychological Safety Scale (1999)
// Scale: 1-7 Likert, items 1/3/5 reverse-scored
// Citation: Edmondson (1999) Admin Science Quarterly 44(2)
// License: Academic — free for internal org use
// ─────────────────────────────────────────────
export const PS_SCALE_SURVEY: SurveyConfig = {
  type: "PS_SCALE",
  title: "Psychological Safety Assessment",
  description:
    "A brief, validated measure of how safe your team feels to speak up, take risks, and admit mistakes.",
  scale: "likert7",
  scaleLabels: [
    "Strongly Disagree",
    "Disagree",
    "Somewhat Disagree",
    "Neutral",
    "Somewhat Agree",
    "Agree",
    "Strongly Agree",
  ],
  estimatedMinutes: 3,
  questions: [
    {
      id: "edm1",
      groupKey: "psychological_safety",
      text: "If you make a mistake on this team, it is often held against you.",
      reverseScored: true,
    },
    {
      id: "edm2",
      groupKey: "psychological_safety",
      text: "Members of this team are able to bring up problems and tough issues.",
    },
    {
      id: "edm3",
      groupKey: "psychological_safety",
      text: "People on this team sometimes reject others for being different.",
      reverseScored: true,
    },
    {
      id: "edm4",
      groupKey: "psychological_safety",
      text: "It is safe to take a risk on this team.",
    },
    {
      id: "edm5",
      groupKey: "psychological_safety",
      text: "It is difficult to ask other members of this team for help.",
      reverseScored: true,
    },
    {
      id: "edm6",
      groupKey: "psychological_safety",
      text: "No one on this team would deliberately act in a way that undermines my efforts.",
    },
    {
      id: "edm7",
      groupKey: "psychological_safety",
      text: "Working with members of this team, my unique skills and talents are valued and utilized.",
    },
  ],
};

// ─────────────────────────────────────────────
// Google Project Oxygen — Manager Effectiveness
// Scale: 1-5 Likert, 12 scored + 1 open-ended
// Source: re:Work with Google (CC BY-NC-SA 4.0)
// ─────────────────────────────────────────────
export const OXYGEN_SURVEY: SurveyConfig = {
  type: "OXYGEN",
  title: "Manager Effectiveness Survey",
  description:
    "Help your manager grow by sharing honest, anonymous feedback on their leadership behaviors.",
  scale: "likert5",
  scaleLabels: [
    "Strongly Disagree",
    "Disagree",
    "Neutral",
    "Agree",
    "Strongly Agree",
  ],
  estimatedMinutes: 7,
  questions: [
    // Behavior 1: Is a good coach
    {
      id: "o1",
      groupKey: "1",
      text: "My manager gives me actionable feedback that helps me improve my performance.",
    },
    {
      id: "o2",
      groupKey: "1",
      text: "My manager provides recognition for good work, not only when appraising performance formally.",
    },
    // Behavior 2: Empowers, avoids micromanaging
    {
      id: "o3",
      groupKey: "2",
      text: 'My manager does not "micromanage" (get involved in details that should be handled at other levels).',
    },
    // Behavior 3: Creates inclusive environment, cares for well-being
    {
      id: "o4",
      groupKey: "3",
      text: "My manager shows consideration for me as a person.",
    },
    {
      id: "o5",
      groupKey: "3",
      text: "The actions of my manager show that they value the perspective I bring to the team, even if it is different from their own.",
    },
    // Behavior 4: Productive and results-oriented
    {
      id: "o6",
      groupKey: "4",
      text: "My manager keeps the team focused on our priority results/deliverables.",
    },
    // Behavior 5: Good communicator, listens and shares information
    {
      id: "o7",
      groupKey: "5",
      text: "My manager regularly shares relevant information from their manager and senior leadership.",
    },
    // Behavior 6: Supports career development
    {
      id: "o8",
      groupKey: "6",
      text: "My manager has had a meaningful discussion with me about my career development in the past six months.",
    },
    // Behavior 7: Clear vision/strategy for team
    {
      id: "o9",
      groupKey: "7",
      text: "My manager communicates clear goals for our team.",
    },
    // Behavior 8: Technical skills
    {
      id: "o10",
      groupKey: "8",
      text: "My manager has the technical expertise required to effectively manage me.",
    },
    // Behavior 9: Collaborates across org
    {
      id: "o11",
      groupKey: "9",
      text: "I would recommend my manager to other team members.",
    },
    // Behavior 10: Strong decision-maker (overall)
    {
      id: "o12",
      groupKey: "10",
      text: "I am satisfied with my manager's overall performance as a manager.",
    },
    // Open-ended (not scored)
    {
      id: "o13",
      groupKey: "open",
      text: "What would you recommend your manager keep doing? (Optional)",
    },
  ],
};

export const BEHAVIOR_LABELS: Record<string, string> = {
  "1": "Is a good coach",
  "2": "Empowers team, avoids micromanaging",
  "3": "Creates inclusive environment",
  "4": "Productive and results-oriented",
  "5": "Good communicator",
  "6": "Supports career development",
  "7": "Clear vision & strategy",
  "8": "Has relevant technical expertise",
  "9": "Collaborates across the org",
  "10": "Strong decision-maker",
};

export const DYNAMIC_LABELS: Record<string, string> = {
  psychological_safety: "Psychological Safety",
  dependability: "Dependability",
  structure_clarity: "Structure & Clarity",
  meaning: "Meaning of Work",
  impact: "Impact of Work",
};

export const SURVEY_CONFIGS: Record<string, SurveyConfig> = {
  ARISTOTLE: ARISTOTLE_SURVEY,
  PS_SCALE: PS_SCALE_SURVEY,
  OXYGEN: OXYGEN_SURVEY,
};

// ─────────────────────────────────────────────
// Custom Survey Config Builder (Phase 5)
// ─────────────────────────────────────────────

export interface CustomQuestionInput {
  id: string;
  text: string;
  groupKey?: string;
  reverseScored?: boolean;
}

/**
 * Build a SurveyConfig-compatible object from a CustomSurveyTemplate record.
 * The `questions` field in the DB is stored as JSON array of CustomQuestionInput.
 */
export function getCustomSurveyConfig(template: {
  name: string;
  scale: string;
  questions: unknown;
}): SurveyConfig {
  const rawQuestions = (template.questions as CustomQuestionInput[]) ?? [];

  const scaleType: ScaleType = template.scale === "likert7" ? "likert7" : "likert5";
  const scaleLabels =
    scaleType === "likert7"
      ? ["Strongly Disagree", "Disagree", "Somewhat Disagree", "Neutral", "Somewhat Agree", "Agree", "Strongly Agree"]
      : ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"];

  const questions: SurveyQuestion[] = rawQuestions.map((q) => ({
    id: q.id,
    text: q.text,
    groupKey: q.groupKey,
    reverseScored: q.reverseScored,
  }));

  return {
    type: "ARISTOTLE", // CUSTOM surveys are scored like Aristotle (generic groupKey aggregation)
    title: template.name,
    description: `Custom survey: ${template.name}`,
    scale: scaleType,
    scaleLabels,
    questions,
    estimatedMinutes: Math.ceil(questions.length * 0.5),
  };
}
