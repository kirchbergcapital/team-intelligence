import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { generateManagerPDF } from "@/lib/pdf-generator";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth();
  if (!authResult.ok) return authResult.response;

  const { id } = await params;

  const manager = await prisma.manager.findUnique({
    where: { id },
    include: {
      org: { select: { name: true } },
      effectivenessScores: {
        orderBy: { calculatedAt: "desc" },
        take: 1,
      },
      coachingPlans: {
        where: { planType: "OXYGEN_COACHING" },
        orderBy: { generatedAt: "desc" },
        take: 1,
      },
    },
  });

  if (!manager) {
    return Response.json({ error: "Manager not found" }, { status: 404 });
  }

  const latestScore = manager.effectivenessScores[0];
  if (!latestScore) {
    return Response.json({ error: "No survey data available for this manager" }, { status: 404 });
  }

  const latestPlan = manager.coachingPlans[0];
  const behaviorScores = latestScore.behaviorScores as Record<string, number>;

  const pdfBytes = await generateManagerPDF({
    managerName: manager.name,
    orgName: manager.org.name,
    generatedAt: new Date(),
    overallScore: latestScore.overallScore,
    behaviorScores,
    responseCount: latestScore.responseCount,
    coachingSummary: latestPlan?.analysis ?? undefined,
  });

  const safeName = manager.name.replace(/[^a-z0-9]/gi, "-").toLowerCase();

  return new Response(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="manager-report-${safeName}.pdf"`,
    },
  });
}
