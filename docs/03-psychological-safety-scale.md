# Amy Edmondson's Psychological Safety Scale

## Overview

Dr. Amy Edmondson (Harvard Business School) developed the psychological safety construct and measurement scale in her 1999 paper on medical teams. It has since become the most-cited team-level measurement instrument in organizational research (15,000+ citations, used at NASA, Microsoft, Pixar, and Google).

Unlike Google's Aristotle survey (designed for self-assessment), Edmondson's scale is academically validated for research and rigorous organizational measurement.

---

## The 7-Item Scale

Items use a 7-point Likert scale (1 = Strongly Disagree, 7 = Strongly Agree). Items 3, 6, 7 are **reverse-scored** (flip the score: 7 becomes 1, 6 becomes 2, etc.).

```json
{
  "scale_name": "Team Psychological Safety Scale",
  "author": "Amy Edmondson",
  "year": 1999,
  "citation": "Edmondson, A. (1999). Psychological Safety and Learning Behavior in Work Teams. Administrative Science Quarterly, 44(2), 350–383.",
  "scale": "7-point Likert (1=Strongly Disagree, 7=Strongly Agree)",
  "reverse_scored_items": [3, 6, 7],
  "items": [
    {
      "id": 1,
      "text": "If you make a mistake on this team, it is often held against you.",
      "reverse_scored": true,
      "note": "Reverse score: 7→1, 6→2, 5→3, 4→4, 3→5, 2→6, 1→7"
    },
    {
      "id": 2,
      "text": "Members of this team are able to bring up problems and tough issues.",
      "reverse_scored": false
    },
    {
      "id": 3,
      "text": "People on this team sometimes reject others for being different.",
      "reverse_scored": true
    },
    {
      "id": 4,
      "text": "It is safe to take a risk on this team.",
      "reverse_scored": false
    },
    {
      "id": 5,
      "text": "It is difficult to ask other members of this team for help.",
      "reverse_scored": true
    },
    {
      "id": 6,
      "text": "No one on this team would deliberately act in a way that undermines my efforts.",
      "reverse_scored": false
    },
    {
      "id": 7,
      "text": "Working with members of this team, my unique skills and talents are valued and utilized.",
      "reverse_scored": false
    }
  ]
}
```

---

## Scoring & Interpretation

### Calculation
1. Reverse-score items 1, 3, 5 (subtract raw score from 8)
2. Average all 7 (reverse-scored) items
3. Result: score between 1.0 and 7.0

### Benchmarks (from Edmondson's research)
| Score | Interpretation |
|-------|---------------|
| 6.0 – 7.0 | High psychological safety — team can take learning risks |
| 5.0 – 5.9 | Moderate-high — generally safe, some hesitation in high-stakes situations |
| 4.0 – 4.9 | Moderate — mixed; some members feel safe, others don't |
| 3.0 – 3.9 | Low — significant risk aversion; learning is suppressed |
| < 3.0 | Critical — fear-based climate; high error concealment risk |

### Cronbach's Alpha
The scale has validated internal consistency: α = 0.82 (Edmondson 1999), replicated at 0.77–0.84 across industries.

---

## Research-Backed Consequences of Low PS

Based on 25 years of research (Edmondson, 2023 "Right Kind of Wrong"):

| Consequence | Effect Size |
|-------------|-------------|
| Error concealment | High — near-misses go unreported |
| Innovation suppression | Moderate-high — ideas not shared in group settings |
| Learning curve delay | Moderate — new team members take longer to contribute |
| Voluntary turnover | Moderate — top performers leave first (have options) |
| Meeting participation gap | High — same 20% speak in every meeting |

---

## Adaptation for Team Intelligence System

### Scale Selection Decision
We use Edmondson's 7-item scale as the **primary psychological safety measurement** because:
1. Academically validated (25+ years, 15,000+ citations)
2. No license required for internal organizational use
3. Shorter than the Google Aristotle PS questions, reducing survey fatigue
4. Provides comparability to external benchmarks

### Integration with Aristotle Framework
- Edmondson scale score feeds the "Psychological Safety" dimension of the Aristotle Team Health Score
- Use Edmondson for **diagnostic precision**, use Aristotle for **full team health picture**

---

## Workshop Application: The PS Climate Audit

**Purpose**: Before launching team effectiveness work, baseline-measure PS to calibrate intervention intensity.

**Process**:
1. Administer 7-item scale anonymously (5 minutes)
2. Calculate team average and distribution (not individual scores)
3. Share results with team without attribution
4. Facilitator question: *"What does this number mean to you? What would need to be different for this to be a 6?"*

**Critical rule**: Never use individual scores. Only aggregate team-level data. Psychological safety is a team property, not an individual one.

---

## Citation
```
Edmondson, A. (1999). Psychological Safety and Learning Behavior in Work Teams. 
Administrative Science Quarterly, 44(2), 350–383. https://doi.org/10.2307/2666999
```
