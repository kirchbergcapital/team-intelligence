# Team Intelligence

AI-powered organizational effectiveness system based on Google's Project Oxygen, Project Aristotle, and Amy Edmondson's Psychological Safety Scale.

Bi-annual surveys run automatically, scores are calculated against research-validated frameworks, and three Claude AI agents generate coaching plans — all without any individual responses ever reaching the AI layer.

**Landing page**: [team-intelligence-landing.vercel.app](https://team-intelligence-landing.vercel.app)

---

## What This System Does

| Module | Based On | Purpose |
|--------|----------|---------|
| Oxygen Survey (13Q) | Google re:Work | Measure manager effectiveness across 10 behaviors |
| Aristotle Survey (17Q) | Google re:Work | Assess team health across 5 dynamics |
| PS Scale (7Q) | Edmondson (1999) | Academically validated psychological safety |
| Manager Coach Agent | Claude claude-sonnet-4-6 | 90-day coaching plan from Oxygen scores |
| Team Diagnostics Agent | Claude claude-sonnet-4-6 | Critical dynamics + root cause analysis |
| Intervention Planner Agent | Claude claude-sonnet-4-6 | Facilitation guides + workshop materials |
| Dashboard | — | Org heatmap, team radar, manager profiles, trend lines |
| Survey Automation | n8n | Bi-annual cycle: launch → remind → close → analyze |
| RBAC | NextAuth v5 | SUPER_ADMIN / ORG_ADMIN / ORG_VIEWER roles |
| Custom Surveys | — | Survey builder UI + custom question templates |
| PDF Export | pdf-lib | Team and manager reports as downloadable PDFs |
| Benchmarks | — | P25/P50/P75 percentile bands across orgs |

---

## Architecture

- **Frontend + API**: Next.js 16 (App Router, TypeScript) on port **3300**
- **Database**: PostgreSQL 17 (Docker) on port **5435**
- **ORM**: Prisma 6 with custom output path
- **AI**: Claude claude-sonnet-4-6 via Anthropic SDK
- **Auth**: NextAuth v5 (beta) with PrismaAdapter + bcrypt
- **Automation**: n8n workflow engine (bi-annual schedule trigger)
- **Email**: Microsoft Outlook via O365 OAuth2
- **Charts**: Recharts (radar, bar, line)
- **PDF**: pdf-lib (server-side generation)
- **Styling**: Tailwind CSS 4 (CSS-based config)

---

## Quick Start

```bash
# 1. Start database
docker compose up -d

# 2. Configure environment
cp app/.env.example app/.env
# Edit app/.env — set NEXTAUTH_SECRET and ANTHROPIC_API_KEY

# 3. Install, migrate, and seed
cd app
npm install
npx prisma migrate dev
SEED_ADMIN_PASSWORD=yourpassword npx prisma db seed
# Seed creates: admin@team-intelligence.local with your password

# 4. Start dev server
npm run dev
# → http://localhost:3300/auth/login
```

---

## n8n Automation Setup

The bi-annual survey workflow runs in n8n. After importing:

1. Create credential **"TI Automation API Key"** (HTTP Header Auth):
   - Header Name: `Authorization`
   - Header Value: `Bearer <your AUTOMATION_API_KEY from .env>`

2. Create credential **"Microsoft Outlook"** (OAuth2) — for email notifications.

3. Activate the workflow. It fires Jan 1 + Jul 1 at 09:00 UTC.

Manual trigger: `POST /api/automation/launch` and `POST /api/automation/close` accept `{ "orgId": "..." }` with Bearer auth.

---

## API Routes

| Route | Auth | Purpose |
|-------|------|---------|
| `POST /api/automation/launch` | Automation key | Create ARISTOTLE + PS_SCALE + Oxygen surveys for all org teams/managers |
| `GET /api/automation/status?orgId=` | Automation key | Per-cycle completion percentages |
| `POST /api/automation/close` | Automation key | Close cycles, trigger AI agents (fire-and-forget) |
| `GET /api/automation/orgs` | Automation key | List all active organizations |
| `GET /api/export/team/[id]` | Session | Download team PDF report |
| `GET /api/export/manager/[id]` | Session | Download manager PDF report |
| `GET/POST /api/survey-templates` | Session (ORG_ADMIN+) | Custom survey template management |
| `GET /api/benchmarks` | Session | P25/P50/P75 benchmark snapshot |
| `POST /api/benchmarks/snapshot` | SUPER_ADMIN | Compute and store new benchmark snapshot |
| `POST /api/auth/register` | Session (privileged) | Create users (SUPER_ADMIN required for admin roles) |

---

## Documentation

| File | Description |
|------|-------------|
| [docs/01-google-oxygen-research.md](docs/01-google-oxygen-research.md) | Project Oxygen: 10 behaviors, survey design, research findings |
| [docs/02-google-aristotle-research.md](docs/02-google-aristotle-research.md) | Project Aristotle: 5 dynamics, scoring weights, intervention frameworks |
| [docs/03-psychological-safety-scale.md](docs/03-psychological-safety-scale.md) | Edmondson 7-item scale, reverse scoring, academic benchmarks |
| [docs/04-system-architecture.md](docs/04-system-architecture.md) | DB schema, API routes, data flow, privacy model |
| [docs/05-agent-workflows.md](docs/05-agent-workflows.md) | AI agent designs, prompts, structured output schemas |
| [docs/06-implementation-roadmap.md](docs/06-implementation-roadmap.md) | All 5 phases — complete |

---

## Privacy Model

Individual responses are **never** stored by name or sent to AI agents. Each respondent is identified only by a SHA-256 hash of `cycleId + token`. AI agents receive only aggregated team-level and manager-level scores. Survey data stays entirely on your infrastructure.

---

## License

The implementation code is MIT licensed.

**Research framework licensing constraints:**
- Google re:Work materials (Oxygen/Aristotle) are licensed **CC BY-NC-SA 4.0** — internal and educational use only, not for commercial SaaS.
- Edmondson's Psychological Safety Scale is academically published and free for internal organizational research and use.

This system is designed for private organizational deployment, not commercial redistribution.
