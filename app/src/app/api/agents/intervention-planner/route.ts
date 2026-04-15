import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { runInterventionPlannerAgent } from "@/agents/intervention-planner";
import type { TeamDiagnosticReport } from "@/agents/team-diagnostics";
import { z } from "zod";

const Schema = z.object({
  teamId: z.string().cuid(),
  diagnosticPlanId: z.string().cuid(), // ID of an existing TEAM_DIAGNOSTICS plan
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { teamId, diagnosticPlanId } = parsed.data;

  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { id: true, name: true, teamSize: true, isRemote: true },
  });
  if (!team) {
    return Response.json({ error: "Team not found" }, { status: 404 });
  }

  const diagnosticPlan = await prisma.aICoachingPlan.findUnique({
    where: { id: diagnosticPlanId, teamId, planType: "TEAM_DIAGNOSTICS" },
  });
  if (!diagnosticPlan) {
    return Response.json({ error: "Diagnostic plan not found" }, { status: 404 });
  }

  const diagnostic = diagnosticPlan.recommendations as unknown as TeamDiagnosticReport;

  const roadmap = await runInterventionPlannerAgent({
    teamName: team.name,
    teamSize: team.teamSize ?? 5,
    isRemote: team.isRemote,
    diagnostic,
  });

  const saved = await prisma.aICoachingPlan.create({
    data: {
      planType: "INTERVENTION_PLAN",
      teamId,
      analysis: roadmap.executiveSummary,
      recommendations: roadmap as unknown as object,
      rawResponse: roadmap as unknown as object,
      followUpAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
  });

  return Response.json({ planId: saved.id, roadmap });
}
