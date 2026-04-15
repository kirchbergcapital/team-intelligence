import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { generateTeamPDF } from "@/lib/pdf-generator";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth();
  if (!authResult.ok) return authResult.response;

  const { id } = await params;

  const team = await prisma.team.findUnique({
    where: { id },
    include: {
      org: { select: { name: true } },
      healthScores: {
        orderBy: { calculatedAt: "desc" },
        take: 1,
      },
      coachingPlans: {
        where: { planType: "TEAM_DIAGNOSTICS" },
        orderBy: { generatedAt: "desc" },
        take: 1,
      },
      surveyCycles: {
        where: { status: "CLOSED" },
        orderBy: { closedAt: "desc" },
        take: 5,
        include: { healthScore: { select: { overallScore: true } } },
      },
    },
  });

  if (!team) {
    return Response.json({ error: "Team not found" }, { status: 404 });
  }

  const latestScore = team.healthScores[0];
  if (!latestScore) {
    return Response.json({ error: "No survey data available for this team" }, { status: 404 });
  }

  const latestPlan = team.coachingPlans[0];

  const cycleHistory = team.surveyCycles
    .filter((c) => c.healthScore)
    .map((c) => ({
      title: c.title ?? undefined,
      closedAt: c.closedAt ?? undefined,
      overallScore: c.healthScore!.overallScore,
    }));

  const pdfBytes = await generateTeamPDF({
    teamName: team.name,
    orgName: team.org.name,
    generatedAt: new Date(),
    scores: {
      psychologicalSafety: latestScore.psychologicalSafety,
      dependability: latestScore.dependability,
      structureClarity: latestScore.structureClarity,
      meaning: latestScore.meaning,
      impact: latestScore.impact,
      overallScore: latestScore.overallScore,
    },
    responseCount: latestScore.responseCount,
    diagnosticSummary: latestPlan?.analysis ?? undefined,
    cycles: cycleHistory,
  });

  const safeTeamName = team.name.replace(/[^a-z0-9]/gi, "-").toLowerCase();

  return new Response(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="team-report-${safeTeamName}.pdf"`,
    },
  });
}
