# Google Project Oxygen — Manager Effectiveness Research

## Overview

Project Oxygen began in 2008 when Google's People Analytics team set out to prove (or disprove) that managers don't matter. They were wrong. Using performance reviews, surveys, and nominations for top-manager awards, they identified 10 behaviors that distinguish the best managers at Google.

The core finding: **Technical expertise ranked last (behavior #8). Coaching, communication, and empathy ranked first.**

---

## The 10 Oxygen Behaviors (Revised 2018)

| # | Behavior | Description |
|---|----------|-------------|
| 1 | **Is a good coach** | Provides specific, constructive feedback; has regular 1:1s; balances positive and developmental feedback |
| 2 | **Empowers team, avoids micromanaging** | Gives autonomy, allows team to solve problems independently; checks in without hovering |
| 3 | **Creates inclusive team environment showing concern for success and well-being** | Shows care for every team member's well-being and development |
| 4 | **Is productive and results-oriented** | Focuses on outputs, prioritizes ruthlessly, helps team prioritize work |
| 5 | **Is a good communicator — listens and shares information** | Two-way communication; keeps team informed; actively listens |
| 6 | **Supports career development and discusses performance** | Helps team members develop, not just for current role but future roles |
| 7 | **Has a clear vision/strategy for the team** | Keeps team focused on goals; involves team in vision-setting |
| 8 | **Has key technical skills to help advise the team** | Understands the technical challenges; doesn't need to be the expert, but needs enough to be credible |
| 9 | **Collaborates across Google** | Breaks silos; builds relationships across the organization |
| 10 | **Is a strong decision-maker** | Makes decisions based on data; considers perspectives; acts decisively |

---

## The 13-Question Manager Feedback Survey (Upward Feedback)

Teams rate their manager twice per year. Questions use a 5-point Likert scale (1 = Strongly Disagree, 5 = Strongly Agree).

### Core Questions (mapping to behaviors)

```json
[
  { "id": "o1", "behavior": 1, "text": "My manager gives me actionable feedback that helps me improve my performance." },
  { "id": "o2", "behavior": 1, "text": "My manager provides recognition for good work, not only when appraising performance formally." },
  { "id": "o3", "behavior": 2, "text": "My manager does not \"micromanage\" (get involved in details that should be handled at other levels)." },
  { "id": "o4", "behavior": 2, "text": "My manager shows consideration for me as a person." },
  { "id": "o5", "behavior": 3, "text": "The actions of my manager show that they value the perspective I bring to the team, even if it is different from their own." },
  { "id": "o6", "behavior": 4, "text": "My manager keeps the team focused on our priority results/deliverables." },
  { "id": "o7", "behavior": 5, "text": "My manager regularly shares relevant information from their manager and senior leadership." },
  { "id": "o8", "behavior": 5, "text": "My manager has had a meaningful discussion with me about my career development in the past six months." },
  { "id": "o9", "behavior": 6, "text": "My manager communicates clear goals for our team." },
  { "id": "o10", "behavior": 7, "text": "My manager has the technical expertise required to effectively manage me." },
  { "id": "o11", "behavior": 8, "text": "I would recommend my manager to other Googlers." },
  { "id": "o12", "behavior": 9, "text": "I am satisfied with my manager's overall performance as a manager." },
  { "id": "o13", "behavior": 10, "text": "What would you recommend your manager keep doing?" }
]
```

### Scoring
- **Individual behavior score**: Average of questions mapping to that behavior
- **Overall manager score**: Average of all 12 quantitative questions
- **Benchmark**: Top quartile (≥4.5), Needs improvement (≤3.5)
- Question 13 is qualitative — fed into AI analysis

---

## Key Research Findings

### What distinguishes high-scoring managers
1. **Psychological safety in 1:1s** — Top managers create environments where reports can speak up about challenges without fear
2. **Career conversations happen proactively** — Not just in performance reviews, but quarterly
3. **Vision clarity** — High scorers can articulate *why* the team's work matters in 30 seconds

### The Inflection Point
Google found manager quality has non-linear impact:
- Moving a manager from bottom quartile to median: **+10% team productivity**
- Moving from median to top quartile: **+14% additional productivity**
- Insight: Eliminating bad management is more valuable than optimizing good management

### What didn't matter (surprising)
- Whether the manager was an introvert or extrovert
- Technical background (in top 10 = they had some, not necessarily expert)
- Age or tenure as a manager

---

## AI Agent Applications

### Manager Coach Agent
**Input**: Manager's survey results (anonymized aggregated team responses)
**Process**: 
1. Identify bottom 2 scoring behaviors
2. Cross-reference with Google's development recommendations
3. Generate personalized coaching plan with 90-day actions
**Output**: Structured development plan + suggested resources

### Pattern Recognition Agent
**Input**: Multiple managers' survey results over time
**Process**: 
1. Identify organizational patterns (which behaviors score low across org)
2. Correlate with team performance metrics if available
3. Flag systematic training needs vs. individual coaching needs
**Output**: Org-level manager effectiveness heat map

---

## Source
- Original research: re:Work with Google (rework.withgoogle.com)
- Publication: Garvin, D.A. (2013). "How Google Sold Its Engineers on Management." Harvard Business Review
- License: Google re:Work materials are CC BY-NC-SA 4.0 — for internal/educational use only
