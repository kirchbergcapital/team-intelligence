import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { runTeamDiagnosticsAgent } from "@/agents/team-diagnostics";
import { z } from "zod";

const Schema = z.object({
  teamId: z.string().cuid(),
  cycleId: z.string().cuid().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { teamId, cycleId } = parsed.data;

  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { id: true, name: true, teamSize: true, isRemote: true },
  });

  if (!team) {
    return Response.json({ error: "Team not found" }, { status: 404 });
  }

  // Get health score
  const healthScore = cycleId
    ? await prisma.teamHealthScore.findUnique({ where: { cycleId } })
    : await prisma.teamHealthScore.findFirst({
        where: { teamId },
        orderBy: { calculatedAt: "desc" },
      });

  if (!healthScore) {
    return Response.json({ error: "No survey results found for this team" }, { status: 404 });
  }

  // Previous score for trend
  const previousScore = await prisma.teamHealthScore.findFirst({
    where: { teamId, id: { not: healthScore.id } },
    orderBy: { calculatedAt: "desc" },
    select: { overallScore: true },
  });

  const distribution = healthScore.distributionData as Record<string, { mean: number; stddev: number }> | null;

  const dynamics = [
    { dynamic: "psychological_safety", label: "Psychological Safety", score: healthScore.psychologicalSafety, mean: healthScore.psychologicalSafety, stddev: distribution?.["psychological_safety"]?.stddev ?? 0, questionCount: 7, isCritical: healthScore.psychologicalSafety < 3.2 },
    { dynamic: "dependability", label: "Dependability", score: healthScore.dependability, mean: healthScore.dependability, stddev: distribution?.["dependability"]?.stddev ?? 0, questionCount: 3, isCritical: healthScore.dependability < 3.2 },
    { dynamic: "structure_clarity", label: "Structure & Clarity", score: healthScore.structureClarity, mean: healthScore.structureClarity, stddev: distribution?.["structure_clarity"]?.stddev ?? 0, questionCount: 3, isCritical: healthScore.structureClarity < 3.2 },
    { dynamic: "meaning", label: "Meaning of Work", score: healthScore.meaning, mean: healthScore.meaning, stddev: distribution?.["meaning"]?.stddev ?? 0, questionCount: 2, isCritical: healthScore.meaning < 3.2 },
    { dynamic: "impact", label: "Impact of Work", score: healthScore.impact, mean: healthScore.impact, stddev: distribution?.["impact"]?.stddev ?? 0, questionCount: 2, isCritical: healthScore.impact < 3.2 },
  ];

  const report = await runTeamDiagnosticsAgent({
    teamId,
    teamName: team.name,
    teamSize: team.teamSize ?? dynamics.length,
    isRemote: team.isRemote,
    dynamics,
    overallScore: healthScore.overallScore,
    previousOverallScore: previousScore?.overallScore,
  });

  const saved = await prisma.aICoachingPlan.create({
    data: {
      planType: "TEAM_DIAGNOSTICS",
      teamId,
      analysis: report.healthSummary,
      recommendations: report as unknown as object,
      rawResponse: report as unknown as object,
    },
  });

  return Response.json({ planId: saved.id, report });
}
