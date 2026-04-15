# Google Project Aristotle — Team Effectiveness Research

## Overview

Named after Aristotle's quote *"the whole is greater than the sum of its parts,"* Project Aristotle (2012–2016) studied 180+ Google teams to understand what makes teams effective. 

**Core question**: Given the same individual talent, why do some teams dramatically outperform others?

The surprising finding: **Who is on the team matters less than how team members interact, structure their work, and view their contributions.**

---

## The 5 Dynamics of Effective Teams

Listed in order of importance (statistically):

### 1. Psychological Safety (Most Important)
> *"Can we take risks on this team without feeling insecure or embarrassed?"*

Team members feel safe to speak up, ask questions, admit mistakes, and propose unusual ideas without fear of punishment or humiliation. This is the foundational dynamic — without it, the other four are severely constrained.

**Observable behaviors**: Members interrupt each other rarely; everyone speaks roughly equal amounts in meetings; members ask for help openly; failures are discussed without blame.

**What it is NOT**: Being nice to each other, avoiding conflict, or group harmony.

### 2. Dependability
> *"Can we count on each other to do high-quality work on time?"*

Team members reliably complete quality work on time. When commitments are made, they're kept. When they can't be kept, the team communicates early.

**Observable behaviors**: Deadlines are met or proactively re-negotiated; quality standards are consistently applied; handoffs are clean.

### 3. Structure & Clarity
> *"Are goals, roles, and execution plans on our team clear?"*

Everyone understands their role, the team's goals, and how their work contributes. Ambiguity about priorities or responsibilities is resolved quickly.

**Observable behaviors**: Meeting agendas exist; decisions have owners; team knows quarterly/annual objectives; role overlap is acknowledged and negotiated.

### 4. Meaning of Work
> *"Are we working on something that is personally important for each of us?"*

Team members find personal meaning in their work — whether through the work itself, the team relationships, financial security, or impact.

**Observable behaviors**: Members can articulate why their work matters; there's visible enthusiasm in at least some tasks; team celebrates milestones.

### 5. Impact of Work (Least Constraining)
> *"Do we fundamentally believe that the work we're doing matters?"*

The team believes their work creates change — for the organization, customers, or society. This is less about individual meaning and more about collective belief in the mission.

**Observable behaviors**: Team can connect their deliverables to organizational outcomes; there's a visible "north star" everyone references.

---

## The 5-Dynamics Team Assessment Survey

Teams self-assess twice per year. 5-point Likert scale (1 = Strongly Disagree, 5 = Strongly Agree).

```json
[
  {
    "dynamic": "psychological_safety",
    "questions": [
      { "id": "ps1", "text": "If I make a mistake on this team, it is not held against me." },
      { "id": "ps2", "text": "Members of this team are able to bring up problems and tough issues." },
      { "id": "ps3", "text": "People on this team sometimes reject others for being different." },
      { "id": "ps4", "text": "It is safe to take a risk on this team." },
      { "id": "ps5", "text": "It is difficult to ask other members of this team for help." },
      { "id": "ps6", "text": "No one on this team would deliberately act in a way that undermines my efforts." },
      { "id": "ps7", "text": "Working with members of this team, my unique skills and talents are valued and utilized." }
    ]
  },
  {
    "dynamic": "dependability",
    "questions": [
      { "id": "d1", "text": "When my teammates say they'll do something, they follow through with it." },
      { "id": "d2", "text": "I can rely on my teammates to get work done on time." },
      { "id": "d3", "text": "Work doesn't fall through the cracks on this team." }
    ]
  },
  {
    "dynamic": "structure_clarity",
    "questions": [
      { "id": "sc1", "text": "Our team has clear goals." },
      { "id": "sc2", "text": "Our team has a clear, efficient decision-making process." },
      { "id": "sc3", "text": "I clearly understand what is expected of me." }
    ]
  },
  {
    "dynamic": "meaning",
    "questions": [
      { "id": "m1", "text": "I find the work that I do on this team to be meaningful." },
      { "id": "m2", "text": "The work I do on this team gives me a sense of personal accomplishment." }
    ]
  },
  {
    "dynamic": "impact",
    "questions": [
      { "id": "i1", "text": "I understand how our team's work contributes to the goals of the company." },
      { "id": "i2", "text": "I believe this team's work makes a difference." }
    ]
  }
]
```

### Scoring
- **Dynamic score**: Average of questions in that dynamic
- **Overall team health score**: Weighted average (PS: 35%, Dependability: 25%, Structure: 20%, Meaning: 10%, Impact: 10%)
- **Threshold for action**: Any dynamic scoring ≤ 3.2 triggers an intervention recommendation

---

## Key Research Findings

### The "Psychological Safety First" Law
Teams with high psychological safety (PS) were measurably more likely to:
- Leave Google less often
- Bring in more revenue
- Be rated as effective twice as often by executives

PS score was the strongest single predictor of team effectiveness — more than composition, resources, or manager quality.

### The Equal Participation Pattern
Re: measuring psychological safety behaviorally, the data revealed: 
**In the most effective teams, everyone speaks roughly the same amount over a given period.** It's not about a single meeting — it's about the aggregate. High-PS teams naturally regulate this without rules.

### Surprising Non-Predictors
- Colocation vs. distributed
- Seniority composition
- Individual intelligence levels
- Personality mix (introvert/extrovert)
- Team size (beyond extremes)

---

## Intervention Frameworks

### For Low Psychological Safety
**The "Frame, Invite, Respond" Model**:
1. **Frame** — Manager explicitly names that they want dissent: *"I could be wrong here..."*
2. **Invite** — Ask specific questions: *"What am I missing?"*
3. **Respond** — Thank people for raising concerns, even if you disagree

**Workshop**: "Failure Postmortem Without Blame" — structured review of a recent setback, no individual names in first 20 minutes

### For Low Dependability
Root causes are usually: unclear ownership, underestimates, competing priorities, or trust deficits.
Intervention: **RACI matrix + weekly commitment tracking** (public, brief, team-run)

### For Low Structure & Clarity
**OKR cascade workshop**: Each team member writes what they believe the team's top 3 goals are. Compare. The variance is the problem — visible to all, solvable in a single 90-minute session.

---

## Source
- Original research: re:Work with Google (rework.withgoogle.com/guides/understanding-team-effectiveness)
- HBR coverage: Duhigg, C. (2016). "What Google Learned From Its Quest to Build the Perfect Team." NYT Magazine
- License: Google re:Work materials are CC BY-NC-SA 4.0 — for internal/educational use only
