# Implementation Roadmap

## Phase 1 — Foundation (Week 1-2)
**Goal**: Data model + survey engine running locally

### Deliverables
- [ ] Next.js 15 project setup (port 3300)
- [ ] PostgreSQL Docker container (port 5435)
- [ ] Prisma schema + migrations
- [ ] Survey JSON configs (Oxygen 13Q, Aristotle 5D, PS Scale 7Q)
- [ ] Anonymous survey response API
- [ ] Score calculation functions
- [ ] Basic admin UI to create survey cycles

### Success Criteria
- Can create a survey cycle and collect anonymous responses
- Scores calculate correctly from raw responses

---

## Phase 2 — AI Agents (Week 3-4)
**Goal**: All 3 agents operational with Claude API

### Deliverables
- [ ] Anthropic SDK integration
- [ ] Manager Coach Agent (system prompt + output schema)
- [ ] Team Diagnostics Agent
- [ ] Intervention Planner Agent
- [ ] Agent results stored in DB
- [ ] API routes to trigger agents

### Success Criteria
- Given mock survey data, each agent produces a structured, actionable output
- Results are readable and useful (manual review by Josef)

---

## Phase 3 — Dashboard (Week 5-6)
**Goal**: Full visualization layer

### Deliverables
- [ ] Org health overview (team heatmap)
- [ ] Team detail page (radar chart, trend line)
- [ ] Manager profile page (behavior scores + coaching plan)
- [ ] Survey management UI
- [ ] AI insights panel (streaming responses)

### Success Criteria
- All key data visible in dashboard
- Can navigate from org → team → manager
- Coaching plans render with proper formatting

---

## Phase 4 — Automation (Week 7-8)
**Goal**: Self-running survey cycles + notifications

### Deliverables
- [ ] n8n workflow: bi-annual survey automation
- [ ] O365 email notifications
- [ ] Survey reminder sequence
- [ ] Auto-trigger agents on cycle close
- [ ] Admin notification emails

### Success Criteria
- Full cycle runs end-to-end without manual intervention
- Team receives emails, completes survey, admin gets analysis automatically

---

## Phase 5 — YPO / Org Deployment (Week 9+)
**Goal**: Multi-organization support

### Deliverables
- [ ] Organization model (multi-tenant)
- [ ] Role-based access control
- [ ] Custom survey builder
- [ ] Export reports (PDF)
- [ ] Benchmark database (aggregated anonymous data)

---

## Current Status: Phases 4 + 5 — COMPLETE
Phases 1–5 completed 2026-04-15. Landing page deployed 2026-04-15.

### What was built (Phases 1–3)
- **Next.js 16** app on port 3300 (TypeScript, Tailwind 4, 0 build errors)
- **PostgreSQL** Docker on port 5435, 11 tables migrated
- **Survey engine**: Aristotle (17Q), PS Scale (7Q), Oxygen (13Q) — all scored, anonymous, hash-protected
- **3 AI agents**: Manager Coach, Team Diagnostics, Intervention Planner — all backed by Claude claude-sonnet-4-6
- **Dashboard**: Org heatmap, team detail (radar + trend), manager profile (behavior chart + coaching plan)
- **Admin UI**: Create orgs/teams/managers, launch surveys, trigger agents, copy shareable links
- **Scoring**: Correct weighted aggregation (PS 35%, Dep 25%, SC 20%, Meaning 10%, Impact 10%)

### Landing Page (deployed 2026-04-15)
- **URL**: https://team-intelligence-landing.vercel.app
- **Location**: `~/Developer/team-intelligence/landing/` (standalone Next.js 15.5.15, static export)
- **Content**: All 6 research docs — Oxygen, Aristotle, Edmondson, architecture, agents, roadmap
- **Vercel project**: josefs-projects-60598428/team-intelligence-landing

### Phase 4 — Automation (completed 2026-04-15)
- **n8n workflow**: "Team Intelligence — Survey Cycle Automation" (ID assigned by your n8n instance on import)
  - Schedule: Jan 1 + Jul 1 at 09:00 UTC (cron `0 9 1 1,7 *`)
  - Phase 1: Fetches all orgs → launches ARISTOTLE + PS_SCALE + Oxygen surveys → Outlook email per org
  - Phase 2 (day 14): Re-checks completion % per org → sends reminder email if any survey < 80%
  - Phase 3 (day 42): Closes all surveys → triggers AI coaching plan generation (fire-and-forget) → sends closed summary
  - Credentials required: `TI Automation API Key` (httpHeaderAuth, Bearer token), `Microsoft Outlook` (OAuth2)
- **Automation API routes**: `/api/automation/launch`, `/api/automation/close`, `/api/automation/status`, `/api/automation/orgs`
- **Auth**: `AUTOMATION_API_KEY` Bearer token (set in your `.env`)
- **AI agents non-blocking**: Uses Next.js `after()` hook — response returns immediately, agents run after

### Phase 5 — Multi-Tenant + Custom Surveys + PDF + Benchmarks (completed 2026-04-15)
- **RBAC**: `SUPER_ADMIN | ORG_ADMIN | ORG_VIEWER` roles with JWT session (`src/lib/auth.ts`, NextAuth v5)
- **Login**: `/auth/login` — credentials-based, bcrypt password, redirects to `/dashboard`
- **Middleware**: `src/proxy.ts` (Next.js 16 convention) protects `/dashboard/*` and `/admin/*`
- **User management**: `/api/auth/register` (SUPER_ADMIN gated), seed script creates admin@team-intelligence.local
- **Custom surveys**: `CustomSurveyTemplate` model, survey builder UI at `/admin/surveys/builder`, API at `/api/survey-templates`
- **PDF export**: `/api/export/team/[id]` and `/api/export/manager/[id]` — pdf-lib, returns `Buffer.from(pdfBytes)` 
- **Benchmarks**: `BenchmarkSnapshot` model, P25/P50/P75 per dimension, `/api/benchmarks`, `/api/benchmarks/snapshot` (SUPER_ADMIN)
- **BenchmarkBand component**: Visual horizontal bar showing score vs benchmark bands
- **Security fixes applied** (all 8 audit issues resolved):
  1. PDF routes use `Buffer.from(pdfBytes)` (was `.buffer` ArrayBufferLike type error)
  2. Register route always requires auth for privileged roles
  3. auth-helpers returns `AuthResult` discriminated union (no more throw-Response)
  4. Launch route wrapped in `prisma.$transaction()`
  5. Benchmarks GET requires auth
  6. Survey-templates all endpoints auth-gated (GET=requireAuth, POST/PATCH/DELETE=requireOrgAdmin)
  7. Close route agent calls are fire-and-forget via `after()`
  8. Seed password from `SEED_ADMIN_PASSWORD` env var or crypto.randomBytes(16)
