import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateAutomationAuth } from "../auth";

export async function GET(req: NextRequest) {
  if (!validateAutomationAuth(req)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("orgId");

  if (!orgId) {
    return Response.json({ error: "orgId query param is required" }, { status: 400 });
  }

  // Active team cycles
  const activeCycles = await prisma.surveyCycle.findMany({
    where: {
      status: "ACTIVE",
      team: { orgId },
    },
    include: {
      team: { select: { name: true, teamSize: true } },
      _count: { select: { responses: true } },
    },
  });

  // Active manager surveys
  const activeManagerSurveys = await prisma.managerSurvey.findMany({
    where: {
      status: "ACTIVE",
      manager: { orgId },
    },
    include: {
      manager: { select: { name: true } },
      _count: { select: { responses: true } },
    },
  });

  const cycleStats = activeCycles.map((cycle) => {
    const teamSize = cycle.team.teamSize ?? 1;
    const responseCount = cycle._count.responses;
    const completionPct = Math.min(100, (responseCount / Math.max(teamSize, 1)) * 100);
    return {
      id: cycle.id,
      teamName: cycle.team.name,
      type: cycle.type,
      responseCount,
      teamSize,
      completionPct: +completionPct.toFixed(1),
      status: cycle.status,
    };
  });

  const managerStats = activeManagerSurveys.map((survey) => {
    const responseCount = survey._count.responses;
    // Assume manager surveys target ~5 respondents (typical direct reports)
    const completionPct = Math.min(100, (responseCount / 5) * 100);
    return {
      id: survey.id,
      managerName: survey.manager.name,
      responseCount,
      completionPct: +completionPct.toFixed(1),
    };
  });

  // Overall completion
  const totalPossible = cycleStats.reduce((sum, c) => sum + c.teamSize, 0) + managerStats.length * 5;
  const totalReceived = cycleStats.reduce((sum, c) => sum + c.responseCount, 0) + managerStats.reduce((sum, m) => sum + m.responseCount, 0);
  const overallCompletionPct = totalPossible > 0 ? +Math.min(100, (totalReceived / totalPossible) * 100).toFixed(1) : 0;

  return Response.json({
    orgId,
    activeCycles: cycleStats,
    activeManagerSurveys: managerStats,
    overallCompletionPct,
  });
}
