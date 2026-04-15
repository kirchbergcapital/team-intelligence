# Team Intelligence — System Architecture

## Vision

A complete AI-powered organizational intelligence system that applies Google's Oxygen + Aristotle research to measure, analyze, and improve manager effectiveness and team dynamics at scale.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        TEAM INTELLIGENCE                         │
│                     http://localhost:3300                        │
├─────────────────────┬──────────────────┬────────────────────────┤
│   SURVEY ENGINE     │   AI AGENTS      │   DASHBOARD            │
│  ─────────────────  │  ─────────────── │  ─────────────────     │
│  Oxygen Survey      │  Manager Coach   │  Org Health Map        │
│  Aristotle Survey   │  Team Diagnose   │  Team Heatmap          │
│  PS Scale           │  Intervention    │  Manager Profiles      │
│  Custom Surveys     │  Planner         │  Trend Analysis        │
└─────────────────────┴──────────────────┴────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │  PostgreSQL :5435  │
                    │  (Docker)         │
                    └───────────────────┘
```

## Tech Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Frontend + API | Next.js 15 (App Router) | Consistent with comm-hub, brand-command-center |
| Database | PostgreSQL 17 (Docker :5435) | Matches existing stack |
| ORM | Prisma 7 | Consistent with comm-hub |
| UI Components | shadcn/ui + Tailwind CSS | Fast, accessible dashboard components |
| Charts | Recharts | React-native, no D3 complexity |
| AI Analysis | Claude claude-sonnet-4-6 via Anthropic SDK | Manager coaching, pattern analysis |
| AI Orchestration | Vercel AI SDK | Streaming responses in dashboard |
| Authentication | NextAuth.js | Simple, extensible |
| Type Safety | TypeScript | Standard |

## Database Schema

### Core Entities

```
Organizations
  └── Teams
        ├── TeamMembers
        └── Surveys
              └── SurveyResponses

Managers
  └── ManagerSurveys
        └── ManagerSurveyResponses

AIAnalysisRuns
  └── CoachingPlans
        └── CoachingActions
```

### Key Tables

**teams**
- id, org_id, name, created_at
- manager_id (FK → managers)
- team_size

**survey_cycles**
- id, team_id, type (oxygen|aristotle|ps_scale|custom)
- started_at, closed_at, status

**survey_responses**
- id, cycle_id, respondent_hash (anonymized)
- responses (JSONB — question_id: score)
- qualitative_text
- submitted_at

**team_health_scores**
- id, team_id, cycle_id
- psychological_safety, dependability, structure_clarity, meaning, impact
- overall_score, calculated_at

**manager_effectiveness_scores**
- id, manager_id, cycle_id
- behavior_scores (JSONB — behavior_id: score)
- overall_score, calculated_at

**ai_coaching_plans**
- id, manager_id or team_id, generated_at
- analysis (TEXT), recommendations (JSONB)
- follow_up_at

## Module Architecture

### 1. Survey Engine (`/app/api/surveys/`)
- Survey creation and scheduling
- Anonymous link generation
- Response collection
- Score calculation

### 2. AI Agents (`/agents/`)

#### Manager Coach Agent (`/agents/manager-coach/`)
```
Input:  manager_id + latest survey results
Process:
  1. Load manager's behavior scores
  2. Identify bottom 2 behaviors
  3. Cross-ref with Oxygen development guide
  4. Generate 90-day coaching plan (Claude)
Output: Structured JSON coaching plan + narrative
```

#### Team Diagnostics Agent (`/agents/team-diagnostics/`)
```
Input:  team_id + latest health scores
Process:
  1. Load 5 Aristotle dynamics scores
  2. Identify critical dynamics (< 3.2 threshold)
  3. Identify root cause hypotheses
  4. Generate diagnostic narrative (Claude)
Output: Team health report + intervention priority
```

#### Intervention Planner Agent (`/agents/intervention-planner/`)
```
Input:  team_id + diagnostic results
Process:
  1. Match low-scoring dynamics to intervention library
  2. Consider team context (size, remote/onsite, tenure)
  3. Sequence interventions (30/60/90 day plan)
  4. Generate facilitation guides (Claude)
Output: Intervention roadmap + workshop materials
```

### 3. Dashboard (`/app/dashboard/`)

#### Views
- **Org Overview** — All teams health at a glance (heatmap)
- **Team Detail** — Radar chart of 5 dynamics + trends
- **Manager Profile** — Behavior scores + coaching plan
- **Survey Management** — Launch, track, close surveys
- **AI Insights** — Latest agent analyses

## API Routes

```
GET  /api/teams                          → List teams
POST /api/teams                          → Create team
GET  /api/teams/[id]/health-score        → Latest health score
GET  /api/teams/[id]/history             → Historical scores
POST /api/surveys/create                 → Create survey cycle
GET  /api/surveys/[id]/respond           → Get survey (anonymous)
POST /api/surveys/[id]/respond           → Submit response
POST /api/agents/manager-coach           → Trigger coaching analysis
POST /api/agents/team-diagnostics        → Trigger team analysis
POST /api/agents/intervention-planner    → Generate intervention plan
GET  /api/reports/org-health             → Org-wide report
```

## Ports

| Service | Port |
|---------|------|
| Next.js dev server | 3300 |
| PostgreSQL (Docker) | 5435 |

## Security Considerations

- Survey responses: stored as anonymized hashes only (no respondent identity)
- AI analysis: only aggregated scores sent to Claude API (no individual data)
- Authentication: role-based (admin, manager, team_member)
- API keys: stored in Apple Keychain (`dev-api-keys`), never in .env files
