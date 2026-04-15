import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { runManagerCoachAgent, prepareBehaviorScores } from "@/agents/manager-coach";
import { z } from "zod";

const Schema = z.object({
  managerId: z.string().cuid(),
  surveyId: z.string().cuid().optional(), // use latest if not specified
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { managerId, surveyId } = parsed.data;

  const manager = await prisma.manager.findUnique({
    where: { id: managerId },
    include: {
      teams: { select: { teamSize: true } },
    },
  });

  if (!manager) {
    return Response.json({ error: "Manager not found" }, { status: 404 });
  }

  // Get latest effectiveness score
  const scoreRecord = surveyId
    ? await prisma.managerEffectivenessScore.findUnique({ where: { surveyId } })
    : await prisma.managerEffectivenessScore.findFirst({
        where: { managerId },
        orderBy: { calculatedAt: "desc" },
      });

  if (!scoreRecord) {
    return Response.json({ error: "No survey results found for this manager" }, { status: 404 });
  }

  // Get qualitative responses
  const surveyResponses = await prisma.managerSurveyResponse.findMany({
    where: { surveyId: scoreRecord.surveyId },
    select: { qualitativeText: true },
  });
  const qualTexts = surveyResponses.map((r) => r.qualitativeText ?? "").filter(Boolean);

  const teamSize = manager.teams.reduce((sum, t) => sum + (t.teamSize ?? 0), 0) || manager.teams.length;
  const behaviorScores = scoreRecord.behaviorScores as Record<string, number>;
  const behaviors = prepareBehaviorScores(behaviorScores);

  const plan = await runManagerCoachAgent({
    managerId,
    managerFirstName: manager.name.split(" ")[0],
    teamSize,
    behaviors,
    qualitativeThemes: qualTexts,
  });

  // Persist coaching plan
  const saved = await prisma.aICoachingPlan.create({
    data: {
      planType: "OXYGEN_COACHING",
      managerId,
      analysis: plan.executiveSummary,
      recommendations: plan as unknown as object,
      rawResponse: plan as unknown as object,
      followUpAt: plan.followUpDate ? new Date(plan.followUpDate) : null,
    },
  });

  return Response.json({ planId: saved.id, plan });
}
