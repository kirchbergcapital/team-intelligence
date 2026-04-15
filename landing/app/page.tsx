export default function LandingPage() {
  return (
    <main style={{ fontFamily: "inherit" }}>
      {/* ── NAV ── */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)",
        borderBottom: "1px solid #e5e7eb",
        padding: "0 1.5rem"
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>🧠</span>
            <span style={{ fontWeight: 700, fontSize: "1rem", color: "#111827" }}>Team Intelligence</span>
          </div>
          <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.875rem", color: "#6b7280" }}>
            <a href="#research">Research</a>
            <a href="#system">System</a>
            <a href="#agents">AI Agents</a>
            <a href="#tech">Tech</a>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{
        background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4338ca 100%)",
        color: "white", padding: "5rem 1.5rem 4rem",
        textAlign: "center"
      }}>
        <div style={{ maxWidth: 820, margin: "0 auto" }}>
          <div style={{
            display: "inline-block", background: "rgba(255,255,255,0.15)",
            border: "1px solid rgba(255,255,255,0.3)", borderRadius: 999,
            padding: "0.35rem 1rem", fontSize: "0.75rem", letterSpacing: "0.08em",
            textTransform: "uppercase", marginBottom: "1.5rem"
          }}>
            Research-Backed · AI-Powered · All 5 Phases Complete
          </div>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.25rem)", fontWeight: 800, lineHeight: 1.15, marginBottom: "1.25rem" }}>
            AI-Powered<br />Organizational Effectiveness
          </h1>
          <p style={{ fontSize: "1.125rem", color: "rgba(255,255,255,0.8)", maxWidth: 640, margin: "0 auto 2rem", lineHeight: 1.7 }}>
            A system that turns Google's Oxygen and Aristotle research into actionable
            coaching — measuring manager effectiveness and team health bi-annually,
            then generating AI-driven development plans grounded in 20 years of people analytics.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <a href="#research" style={{
              background: "white", color: "#4338ca",
              padding: "0.75rem 1.75rem", borderRadius: 8,
              fontWeight: 600, fontSize: "0.9rem"
            }}>
              The Research ↓
            </a>
            <a href="#system" style={{
              background: "rgba(255,255,255,0.15)", color: "white",
              border: "1px solid rgba(255,255,255,0.4)",
              padding: "0.75rem 1.75rem", borderRadius: 8,
              fontWeight: 600, fontSize: "0.9rem"
            }}>
              How It Works ↓
            </a>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ── */}
      <section style={{ background: "#f9fafb", borderBottom: "1px solid #e5e7eb", padding: "2rem 1.5rem" }}>
        <div style={{
          maxWidth: 900, margin: "0 auto",
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1.5rem",
          textAlign: "center"
        }}>
          {[
            { num: "+10%", label: "team productivity: bottom → median manager" },
            { num: "+14%", label: "additional lift: median → top-quartile manager" },
            { num: "180+", label: "Google teams studied in Project Aristotle" },
            { num: "15k+", label: "citations: Edmondson PS Scale (α = 0.82)" },
          ].map(({ num, label }) => (
            <div key={num}>
              <div style={{ fontSize: "2rem", fontWeight: 800, color: "#4338ca" }}>{num}</div>
              <div style={{ fontSize: "0.8rem", color: "#6b7280", lineHeight: 1.4, marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── RESEARCH FOUNDATIONS ── */}
      <section id="research" style={{ padding: "5rem 1.5rem" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <SectionHeader
            eyebrow="The Research Foundation"
            title="Three Decades of People Science"
            subtitle="Every question, score, and AI recommendation in this system is grounded in peer-reviewed research — not opinion."
          />

          {/* Oxygen */}
          <ResearchCard
            color="#6366f1"
            icon="🔬"
            badge="Google · 2008 · HBS Case"
            title="Project Oxygen — Manager Effectiveness"
            tagline='"Technical expertise ranked last. Coaching ranked first."'
            body={`Google's People Analytics team set out to prove managers don't matter. They were wrong. After studying 10,000+ managers using performance reviews, surveys, and peer nominations, they identified 10 behaviors that consistently distinguish exceptional managers.

The finding that surprised everyone: technical expertise came in at #8. What came first? Coaching, empowering teams, and psychological safety in 1:1s.`}
            findings={[
              "Moving a manager from bottom quartile → median: +10% team productivity",
              "Moving median → top quartile: +14% additional lift",
              "Eliminating bad management has higher ROI than optimizing good management",
              "Introversion/extroversion, age, and tenure had zero predictive value",
            ]}
            items={[
              { num: "1", label: "Is a good coach — specific feedback, regular 1:1s" },
              { num: "2", label: "Empowers the team — gives autonomy, avoids micromanaging" },
              { num: "3", label: "Creates inclusive environment — well-being + belonging" },
              { num: "4", label: "Is productive and results-oriented" },
              { num: "5", label: "Good communicator — listens and shares information" },
              { num: "6", label: "Supports career development" },
              { num: "7", label: "Has clear vision and strategy" },
              { num: "8", label: "Has key technical skills to advise" },
              { num: "9", label: "Collaborates across the organization" },
              { num: "10", label: "Is a strong decision-maker" },
            ]}
            itemLabel="10 Behaviors"
            source="re:Work with Google · Garvin (2013) HBR · CC BY-NC-SA 4.0"
          />

          {/* Aristotle */}
          <ResearchCard
            color="#10b981"
            icon="🏛"
            badge="Google · 2012–2016"
            title="Project Aristotle — Team Effectiveness"
            tagline='"Who is on the team matters less than how they interact."'
            body={`Named after Aristotle's "the whole is greater than the sum of its parts," this 4-year study of 180+ Google teams answered one question: given the same individual talent, why do some teams dramatically outperform others?

The answer was counterintuitive — talent composition barely mattered. What predicted performance was five team-level dynamics, with psychological safety so dominant it enabled all others.`}
            findings={[
              "Psychological safety is foundational — without it, the other 4 dynamics are constrained",
              "Teams with high PS had 17% higher performance ratings",
              "The best teams had roughly equal speaking time across all members",
              "High empathy (reading emotional cues) strongly predicted team effectiveness",
            ]}
            items={[
              { num: "35%", label: "Psychological Safety — can we take risks without fear?" },
              { num: "25%", label: "Dependability — can we count on each other?" },
              { num: "20%", label: "Structure & Clarity — are goals and roles clear?" },
              { num: "10%", label: "Meaning of Work — is this personally important?" },
              { num: "10%", label: "Impact of Work — does our work create change?" },
            ]}
            itemLabel="5 Dynamics (weighted by predictive power)"
            source="Google re:Work · Duhigg (2016) NYT Magazine"
          />

          {/* Edmondson */}
          <ResearchCard
            color="#f59e0b"
            icon="📐"
            badge="Harvard · Edmondson 1999 · 15,000+ citations"
            title="Edmondson Psychological Safety Scale"
            tagline='"The most cited measure of team psychological safety in organizational research."'
            body={`Amy Edmondson's 7-item scale, published in Administrative Science Quarterly in 1999, provides a validated, academically rigorous baseline for psychological safety — independent of the Google survey. With Cronbach α = 0.82 and 15,000+ scholarly citations, it's the gold standard for org research.

This system uses it as the primary benchmark layer, combined with the Aristotle survey for a 360° view of team health.`}
            findings={[
              "Cronbach α = 0.82 — high internal consistency across cultures and industries",
              "Predicts learning behavior, error reporting, and team performance",
              "Score below 3.2/5.0 (normalized) triggers critical intervention flag",
              "Free for internal/educational organizational use",
            ]}
            items={[
              { num: "Q1", label: "If you make a mistake on this team, it is held against you. ®" },
              { num: "Q2", label: "Members of this team are able to bring up problems and tough issues." },
              { num: "Q3", label: "People on this team sometimes reject others for being different. ®" },
              { num: "Q4", label: "It is safe to take a risk on this team." },
              { num: "Q5", label: "It is difficult to ask other members of this team for help. ®" },
              { num: "Q6", label: "No one on this team would deliberately act to undermine my efforts." },
              { num: "Q7", label: "Working with this team, my unique skills and talents are valued." },
            ]}
            itemLabel="7 Items (® = reverse-scored)"
            source="Edmondson (1999) Administrative Science Quarterly · Free for internal org use"
          />
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="system" style={{ background: "#f9fafb", padding: "5rem 1.5rem" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <SectionHeader
            eyebrow="The System"
            title="Survey → Score → AI → Action"
            subtitle="A complete bi-annual workflow: collect anonymous feedback, calculate research-validated scores, run AI analysis, generate coaching plans."
          />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem" }}>
            {[
              {
                step: "1", color: "#6366f1",
                title: "Bi-Annual Survey",
                desc: "Anonymous surveys launched to teams (Aristotle 17Q + PS Scale 7Q) and to team members about their manager (Oxygen 13Q). Hash-based respondent tokens — no PII stored."
              },
              {
                step: "2", color: "#10b981",
                title: "Score Calculation",
                desc: "Weighted aggregation across the 5 Aristotle dynamics (PS 35%, Dep 25%, SC 20%, Meaning 10%, Impact 10%). Manager behaviors scored individually. Critical threshold flagged at 3.2/5.0."
              },
              {
                step: "3", color: "#f59e0b",
                title: "AI Analysis",
                desc: "Three Claude AI agents analyze aggregated scores. No individual responses ever reach the agents — only team-level and manager-level aggregates."
              },
              {
                step: "4", color: "#f43f5e",
                title: "Coaching & Intervention",
                desc: "Managers receive 90-day development plans grounded in Oxygen research. Teams receive facilitation guides. Admins receive org-level diagnostics."
              },
            ].map(({ step, color, title, desc }) => (
              <div key={step} style={{
                background: "white", borderRadius: 12, padding: "1.5rem",
                border: "1px solid #e5e7eb", position: "relative"
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: color, color: "white",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 700, fontSize: "0.9rem", marginBottom: "1rem"
                }}>{step}</div>
                <h3 style={{ fontWeight: 700, marginBottom: "0.5rem", color: "#111827" }}>{title}</h3>
                <p style={{ fontSize: "0.875rem", color: "#6b7280", lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>

          {/* Survey modules */}
          <div style={{ marginTop: "3rem" }}>
            <h3 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "1rem", color: "#111827" }}>Three Survey Modules</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
              {[
                {
                  title: "Aristotle Team Survey", color: "#10b981", bg: "#d1fae5",
                  items: ["17 questions across 5 dynamics", "5-point Likert scale", "Anonymous — hash-protected tokens", "Weighted scoring (PS 35% → Impact 10%)"]
                },
                {
                  title: "Edmondson PS Scale", color: "#f59e0b", bg: "#fef3c7",
                  items: ["7 items, 7-point Likert scale", "3 reverse-scored items (Q1/Q3/Q5)", "Academic baseline (α = 0.82)", "Cross-validated against Aristotle PS"]
                },
                {
                  title: "Oxygen Manager Survey", color: "#6366f1", bg: "#e0e7ff",
                  items: ["13 questions mapping 10 behaviors", "Anonymous upward feedback", "Bottom-2 behavior detection", "AI coaching triggered on cycle close"]
                },
              ].map(({ title, color, bg, items }) => (
                <div key={title} style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden" }}>
                  <div style={{ background: bg, padding: "0.75rem 1rem" }}>
                    <span style={{ fontWeight: 700, fontSize: "0.9rem", color }}>{title}</span>
                  </div>
                  <ul style={{ padding: "1rem 1rem 1rem 1.5rem" }}>
                    {items.map((item) => (
                      <li key={item} style={{ fontSize: "0.825rem", color: "#374151", marginBottom: 4, lineHeight: 1.5 }}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── AI AGENTS ── */}
      <section id="agents" style={{ padding: "5rem 1.5rem" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <SectionHeader
            eyebrow="AI Agent Stack"
            title="Three Specialized Agents"
            subtitle="Each agent operates on aggregated scores only — never individual responses. All outputs are grounded in the Google/Edmondson research frameworks."
          />

          <div style={{ display: "grid", gap: "1.5rem" }}>
            {[
              {
                icon: "👤",
                title: "Manager Coach Agent",
                trigger: "Auto-triggers after each Oxygen survey cycle closes",
                color: "#6366f1",
                bg: "#eef2ff",
                inputs: ["Manager behavior scores (B1–B10)", "Previous cycle scores for trend context", "Team size", "Qualitative themes from open-ended Q13"],
                outputs: ["Executive summary (2–3 sentences)", "Top 2 strengths (brief)", "Development priorities with 90-day action plan", "30/60/90-day checkpoints", "Suggested resources"],
                insight: "Focuses on bottom 2 behaviors — Google research shows these have highest leverage for improvement.",
              },
              {
                icon: "🔭",
                title: "Team Diagnostics Agent",
                trigger: "Auto-triggers after each Aristotle/PS Scale cycle closes",
                color: "#10b981",
                bg: "#ecfdf5",
                inputs: ["Team health scores (5 dynamics)", "PS Scale academic baseline", "Team size and composition metadata", "Historical trend data (previous cycles)"],
                outputs: ["Critical dynamics identification", "Root cause hypotheses", "Escalation flag if PS < 2.5 or 3+ critical dynamics", "Trend analysis narrative"],
                insight: "Escalation logic: psychological safety below 2.5 or 3+ dynamics below 3.2 triggers urgent intervention flag.",
              },
              {
                icon: "🗺",
                title: "Intervention Planner Agent",
                trigger: "Triggered after Team Diagnostics completes",
                color: "#f59e0b",
                bg: "#fffbeb",
                inputs: ["Team diagnostics output", "Critical dynamics identified", "Team context and history", "Remote/hybrid status"],
                outputs: ["Facilitation guide for team workshop", "Specific exercises (Frame-Invite-Respond, Failure Postmortem)", "OKR alignment workshop agenda", "Remote-adapted versions of exercises"],
                insight: "Uses evidence-based intervention library: Frame-Invite-Respond Protocol (Edmondson), Failure Postmortem Template, OKR Structure Workshop.",
              },
            ].map(({ icon, title, trigger, color, bg, inputs, outputs, insight }) => (
              <div key={title} style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: 16, overflow: "hidden" }}>
                <div style={{ background: bg, padding: "1.25rem 1.5rem", display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: "1.5rem" }}>{icon}</span>
                  <div>
                    <h3 style={{ fontWeight: 700, color: "#111827" }}>{title}</h3>
                    <p style={{ fontSize: "0.8rem", color, marginTop: 2 }}>{trigger}</p>
                  </div>
                </div>
                <div style={{ padding: "1.25rem 1.5rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                  <div>
                    <div style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", color: "#9ca3af", letterSpacing: "0.06em", marginBottom: 8 }}>Inputs</div>
                    <ul style={{ paddingLeft: "1rem" }}>
                      {inputs.map((i) => <li key={i} style={{ fontSize: "0.825rem", color: "#374151", marginBottom: 3 }}>{i}</li>)}
                    </ul>
                  </div>
                  <div>
                    <div style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", color: "#9ca3af", letterSpacing: "0.06em", marginBottom: 8 }}>Outputs</div>
                    <ul style={{ paddingLeft: "1rem" }}>
                      {outputs.map((o) => <li key={o} style={{ fontSize: "0.825rem", color: "#374151", marginBottom: 3 }}>{o}</li>)}
                    </ul>
                  </div>
                </div>
                <div style={{ padding: "0 1.5rem 1.25rem" }}>
                  <div style={{
                    background: bg, borderLeft: `3px solid ${color}`,
                    padding: "0.6rem 0.875rem", borderRadius: "0 8px 8px 0",
                    fontSize: "0.8rem", color: "#374151"
                  }}>
                    💡 {insight}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DASHBOARD ── */}
      <section style={{ background: "#f9fafb", padding: "5rem 1.5rem" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <SectionHeader
            eyebrow="Dashboard"
            title="Visibility at Every Level"
            subtitle="Navigate from organization → team → manager. Color-coded health indicators surface critical issues instantly."
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            {[
              { icon: "🗺", title: "Org Heatmap", desc: "Color-coded grid of all teams. Red cells (< 3.2) surface immediately. Click any team to drill down." },
              { icon: "📡", title: "Team Radar", desc: "Radar chart showing all 5 Aristotle dynamics. Previous cycle overlaid as ghost shape for trend comparison." },
              { icon: "📊", title: "Manager Profile", desc: "Horizontal bar chart for all 10 Oxygen behaviors. Bottom performers highlighted. Coaching plan rendered inline." },
              { icon: "📈", title: "Trend Lines", desc: "Score history over multiple cycles. Critical threshold line at 3.2. All 5 dynamics toggleable." },
              { icon: "📉", title: "Benchmark Bands", desc: "P25/P50/P75 percentile bands shown on every score — compare your teams against the aggregated anonymous baseline." },
              { icon: "📄", title: "PDF Export", desc: "One-click team and manager reports as PDFs — scores, trend history, and AI coaching summary formatted for sharing." },
            ].map(({ icon, title, desc }) => (
              <div key={title} style={{ background: "white", borderRadius: 12, padding: "1.5rem", border: "1px solid #e5e7eb" }}>
                <div style={{ fontSize: "1.75rem", marginBottom: "0.75rem" }}>{icon}</div>
                <h3 style={{ fontWeight: 700, marginBottom: "0.5rem", color: "#111827" }}>{title}</h3>
                <p style={{ fontSize: "0.85rem", color: "#6b7280", lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section id="tech" style={{ padding: "5rem 1.5rem" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <SectionHeader
            eyebrow="Technology"
            title="Built on Modern, Production-Grade Stack"
            subtitle="Designed for self-hosted organizational use. Everything runs locally or on your infrastructure — survey data never leaves your control."
          />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
            {[
              {
                category: "Frontend", color: "#6366f1",
                items: ["Next.js 16 (TypeScript)", "Tailwind CSS 4", "Recharts (radar, bar, line)", "Server + Client Components"]
              },
              {
                category: "Backend & Data", color: "#10b981",
                items: ["Prisma 6 + PostgreSQL 17", "11-table schema", "Anonymous hash-based responses", "Docker Compose for local dev"]
              },
              {
                category: "AI Layer", color: "#f59e0b",
                items: ["Anthropic Claude Sonnet", "3 specialized agents", "Structured JSON outputs", "Aggregated scores only (privacy)"]
              },
              {
                category: "Automation", color: "#8b5cf6",
                items: ["n8n workflow engine", "Bi-annual cron schedule (Jan 1 + Jul 1)", "O365 Outlook email notifications", "Fire-and-forget AI agent trigger on close"]
              },
              {
                category: "Multi-Org & Security", color: "#f43f5e",
                items: ["NextAuth v5 + RBAC (3 roles)", "Custom survey builder", "PDF export (pdf-lib)", "Benchmark P25/P50/P75 database"]
              },
            ].map(({ category, color, items }) => (
              <div key={category} style={{ background: "#f9fafb", borderRadius: 12, padding: "1.5rem", border: "1px solid #e5e7eb" }}>
                <div style={{ fontWeight: 700, color, fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.875rem" }}>
                  {category}
                </div>
                <ul style={{ paddingLeft: "1rem" }}>
                  {items.map((item) => (
                    <li key={item} style={{ fontSize: "0.85rem", color: "#374151", marginBottom: 4 }}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Privacy note */}
          <div style={{
            marginTop: "2.5rem", background: "#f0fdf4", border: "1px solid #bbf7d0",
            borderRadius: 12, padding: "1.25rem 1.5rem",
            display: "flex", gap: 12, alignItems: "flex-start"
          }}>
            <span style={{ fontSize: "1.25rem", marginTop: 2 }}>🔒</span>
            <div>
              <div style={{ fontWeight: 700, color: "#166534", marginBottom: 4 }}>Privacy by Design</div>
              <p style={{ fontSize: "0.875rem", color: "#15803d", lineHeight: 1.6 }}>
                Individual responses are never stored or sent to AI agents. Respondents are identified only by a SHA-256 hash of the cycle ID + a token — no names, no email addresses. AI agents receive only aggregated team-level and manager-level scores. Survey data stays on your infrastructure.
              </p>
            </div>
          </div>

          {/* License note */}
          <div style={{
            marginTop: "1rem", background: "#fffbeb", border: "1px solid #fde68a",
            borderRadius: 12, padding: "1.25rem 1.5rem",
            display: "flex", gap: 12, alignItems: "flex-start"
          }}>
            <span style={{ fontSize: "1.25rem", marginTop: 2 }}>📜</span>
            <div>
              <div style={{ fontWeight: 700, color: "#92400e", marginBottom: 4 }}>License Notes</div>
              <p style={{ fontSize: "0.875rem", color: "#b45309", lineHeight: 1.6 }}>
                Google re:Work materials are licensed CC BY-NC-SA 4.0 — for internal and educational use only, not commercial SaaS.
                The Edmondson Psychological Safety Scale is academically published and free for internal organizational use.
                This system is built for private organizational deployment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── ROADMAP ── */}
      <section style={{ background: "#f9fafb", padding: "5rem 1.5rem" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <SectionHeader
            eyebrow="Implementation Roadmap"
            title="Five Phases to Full Deployment"
          />
          <div style={{ position: "relative" }}>
            {[
              { phase: "Phase 1", title: "Foundation", status: "complete", desc: "Next.js app, PostgreSQL schema (11 tables), survey engine, anonymous response API, admin UI." },
              { phase: "Phase 2", title: "AI Agents", status: "complete", desc: "All 3 Claude agents operational: Manager Coach, Team Diagnostics, Intervention Planner. Results stored in DB." },
              { phase: "Phase 3", title: "Dashboard", status: "complete", desc: "Org heatmap, team radar charts, manager profiles, trend lines, survey form UI." },
              { phase: "Phase 4", title: "Automation", status: "complete", desc: "n8n workflow for bi-annual survey cycle (Jan 1 + Jul 1). O365 email notifications at launch, reminder at 2 weeks, summary on close. AI agents fire-and-forget after cycle closes." },
              { phase: "Phase 5", title: "Multi-Org & Export", status: "complete", desc: "Role-based access control (SUPER_ADMIN / ORG_ADMIN / ORG_VIEWER), NextAuth v5 login, custom survey builder, PDF report export, benchmark P25/P50/P75 database." },
            ].map(({ phase, title, status, desc }, i) => (
              <div key={phase} style={{ display: "flex", gap: "1.25rem", marginBottom: "1.25rem" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
                    background: status === "complete" ? "#10b981" : status === "active" ? "#6366f1" : "#e5e7eb",
                    color: status === "pending" ? "#9ca3af" : "white",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 700, fontSize: "0.8rem"
                  }}>
                    {status === "complete" ? "✓" : i + 1}
                  </div>
                  {i < 4 && <div style={{ width: 2, flex: 1, background: "#e5e7eb", margin: "4px 0" }} />}
                </div>
                <div style={{ paddingBottom: "0.5rem" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: "#111827" }}>{phase}: {title}</span>
                    <span style={{
                      padding: "2px 8px", borderRadius: 999, fontSize: "0.7rem", fontWeight: 600,
                      background: status === "complete" ? "#d1fae5" : status === "active" ? "#e0e7ff" : "#f3f4f6",
                      color: status === "complete" ? "#065f46" : status === "active" ? "#4338ca" : "#6b7280"
                    }}>
                      {status === "complete" ? "✅ Complete" : status === "active" ? "🔄 In Progress" : "⏳ Pending"}
                    </span>
                  </div>
                  <p style={{ fontSize: "0.875rem", color: "#6b7280", lineHeight: 1.5 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{
        background: "#111827", color: "rgba(255,255,255,0.6)",
        padding: "2.5rem 1.5rem", textAlign: "center"
      }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div style={{ fontWeight: 700, color: "white", marginBottom: 8, fontSize: "1rem" }}>
            🧠 Team Intelligence
          </div>
          <p style={{ fontSize: "0.825rem", lineHeight: 1.7, marginBottom: "1rem" }}>
            Built on Google Project Oxygen, Google Project Aristotle, and the Edmondson Psychological Safety Scale.<br />
            For internal organizational use. Research frameworks licensed for educational/internal use only.
          </p>
          <div style={{ display: "flex", gap: "1.5rem", justifyContent: "center", fontSize: "0.8rem", flexWrap: "wrap" }}>
            <span>Google re:Work: CC BY-NC-SA 4.0</span>
            <span>·</span>
            <span>Edmondson PS Scale: Academic, internal use</span>
            <span>·</span>
            <a href="https://github.com/kirchbergcapital/team-intelligence" style={{ color: "rgba(255,255,255,0.5)" }}>
              View on GitHub ↗
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

/* ── SHARED COMPONENTS ── */

function SectionHeader({
  eyebrow, title, subtitle
}: {
  eyebrow: string; title: string; subtitle?: string;
}) {
  return (
    <div style={{ textAlign: "center", marginBottom: "3rem" }}>
      <div style={{
        display: "inline-block", background: "#e0e7ff", color: "#4338ca",
        padding: "0.3rem 0.875rem", borderRadius: 999, fontSize: "0.75rem",
        fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.875rem"
      }}>{eyebrow}</div>
      <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 2.25rem)", fontWeight: 800, color: "#111827", lineHeight: 1.2 }}>{title}</h2>
      {subtitle && (
        <p style={{ marginTop: "0.875rem", color: "#6b7280", maxWidth: 580, margin: "0.875rem auto 0", lineHeight: 1.7 }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

function ResearchCard({
  color, icon, badge, title, tagline, body, findings, items, itemLabel, source
}: {
  color: string; icon: string; badge: string; title: string;
  tagline: string; body: string; findings: string[];
  items: { num: string; label: string }[]; itemLabel: string; source: string;
}) {
  const lightBg = color === "#6366f1" ? "#eef2ff" : color === "#10b981" ? "#ecfdf5" : "#fffbeb";
  return (
    <div style={{
      border: `1px solid #e5e7eb`, borderRadius: 16, overflow: "hidden",
      marginBottom: "2rem"
    }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${color}ee, ${color}bb)`,
        padding: "1.75rem 2rem", color: "white"
      }}>
        <div style={{ fontSize: "0.75rem", opacity: 0.85, marginBottom: 6, fontWeight: 500 }}>{badge}</div>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "0.5rem" }}>
          {icon} {title}
        </h2>
        <p style={{ fontSize: "0.9rem", opacity: 0.9, fontStyle: "italic" }}>{tagline}</p>
      </div>

      <div style={{ padding: "1.75rem 2rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
        {/* Left: description + findings */}
        <div>
          <p style={{ color: "#374151", lineHeight: 1.7, marginBottom: "1.25rem", fontSize: "0.9rem" }}>
            {body}
          </p>
          <div style={{ fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", color: "#9ca3af", letterSpacing: "0.06em", marginBottom: 8 }}>
            Key Findings
          </div>
          <ul style={{ paddingLeft: "1.1rem" }}>
            {findings.map((f) => (
              <li key={f} style={{ fontSize: "0.85rem", color: "#374151", marginBottom: 6, lineHeight: 1.5 }}>{f}</li>
            ))}
          </ul>
        </div>

        {/* Right: items */}
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.8rem", textTransform: "uppercase", color: "#9ca3af", letterSpacing: "0.06em", marginBottom: "0.875rem" }}>
            {itemLabel}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {items.map(({ num, label }) => (
              <div key={num} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{
                  background: lightBg, color, fontWeight: 700, fontSize: "0.75rem",
                  padding: "2px 7px", borderRadius: 6, flexShrink: 0, marginTop: 1
                }}>{num}</span>
                <span style={{ fontSize: "0.85rem", color: "#374151", lineHeight: 1.5 }}>{label}</span>
              </div>
            ))}
          </div>
          <div style={{
            marginTop: "1.25rem", fontSize: "0.75rem", color: "#9ca3af",
            borderTop: "1px solid #f3f4f6", paddingTop: "0.875rem"
          }}>
            {source}
          </div>
        </div>
      </div>
    </div>
  );
}
