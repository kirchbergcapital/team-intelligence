// POST /api/surveys/[id]/respond — anonymous survey response submission
// Security: respondent identity is hashed, never stored as PII
// Token uniqueness enforced via DB unique constraint
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashRespondent } from "@/lib/utils";
import { calculateTeamHealthScore } from "@/lib/scoring";
import { calculateManagerEffectivenessScore } from "@/lib/scoring";
import { z } from "zod";

const RespondSchema = z.object({
  respondentToken: z.string().min(8),   // caller-generated UUID, never stored
  responses: z.record(z.string(), z.number()),
  qualitativeText: z.string().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const parsed = RespondSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { respondentToken, responses, qualitativeText } = parsed.data;
  const respondentHash = hashRespondent(id, respondentToken);

  // Determine if this is a team survey or manager survey
  const teamCycle = await prisma.surveyCycle.findUnique({
    where: { id },
    select: { id: true, status: true, type: true, teamId: true },
  });

  if (teamCycle) {
    if (teamCycle.status !== "ACTIVE") {
      return Response.json({ error: "Survey is not active" }, { status: 400 });
    }

    try {
      await prisma.surveyResponse.create({
        data: { cycleId: id, respondentHash, responses, qualitativeText },
      });
    } catch {
      return Response.json({ error: "Already submitted" }, { status: 409 });
    }

    // Recalculate health score after each submission
    const allResponses = await prisma.surveyResponse.findMany({
      where: { cycleId: id },
      select: { responses: true },
    });

    const responseMaps = allResponses.map((r) => r.responses as Record<string, number>);
    const surveyType = teamCycle.type === "PS_SCALE" ? "PS_SCALE" : "ARISTOTLE";
    const score = calculateTeamHealthScore(responseMaps, surveyType);

    await prisma.teamHealthScore.upsert({
      where: { cycleId: id },
      create: {
        teamId: teamCycle.teamId,
        cycleId: id,
        psychologicalSafety: score.psychologicalSafety,
        dependability: score.dependability,
        structureClarity: score.structureClarity,
        meaning: score.meaning,
        impact: score.impact,
        overallScore: score.overallScore,
        responseCount: responseMaps.length,
        distributionData: score.distributionData,
      },
      update: {
        psychologicalSafety: score.psychologicalSafety,
        dependability: score.dependability,
        structureClarity: score.structureClarity,
        meaning: score.meaning,
        impact: score.impact,
        overallScore: score.overallScore,
        responseCount: responseMaps.length,
        distributionData: score.distributionData,
        calculatedAt: new Date(),
      },
    });

    return Response.json({ success: true, responseCount: responseMaps.length });
  }

  // Manager survey
  const managerSurvey = await prisma.managerSurvey.findUnique({
    where: { id },
    select: { id: true, status: true, managerId: true },
  });

  if (!managerSurvey) {
    return Response.json({ error: "Survey not found" }, { status: 404 });
  }
  if (managerSurvey.status !== "ACTIVE") {
    return Response.json({ error: "Survey is not active" }, { status: 400 });
  }

  try {
    await prisma.managerSurveyResponse.create({
      data: { surveyId: id, respondentHash, responses, qualitativeText },
    });
  } catch {
    return Response.json({ error: "Already submitted" }, { status: 409 });
  }

  // Recalculate manager effectiveness score
  const allManagerResponses = await prisma.managerSurveyResponse.findMany({
    where: { surveyId: id },
    select: { responses: true, qualitativeText: true },
  });

  const responseMaps = allManagerResponses.map((r) => r.responses as Record<string, number>);
  const qualTexts = allManagerResponses.map((r) => r.qualitativeText ?? "").filter(Boolean);
  const score = calculateManagerEffectivenessScore(responseMaps, qualTexts);

  await prisma.managerEffectivenessScore.upsert({
    where: { surveyId: id },
    create: {
      managerId: managerSurvey.managerId,
      surveyId: id,
      behaviorScores: score.behaviorScores,
      overallScore: score.overallScore,
      responseCount: responseMaps.length,
    },
    update: {
      behaviorScores: score.behaviorScores,
      overallScore: score.overallScore,
      responseCount: responseMaps.length,
      calculatedAt: new Date(),
    },
  });

  return Response.json({ success: true, responseCount: responseMaps.length });
}
