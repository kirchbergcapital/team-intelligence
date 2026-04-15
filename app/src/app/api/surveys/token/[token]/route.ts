// GET /api/surveys/token/[token] — resolve anonymous survey link to survey ID + config
// This is the public-facing endpoint for survey participants
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { SURVEY_CONFIGS, getCustomSurveyConfig } from "@/lib/survey-configs";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  // Try team survey
  const teamCycle = await prisma.surveyCycle.findUnique({
    where: { anonymousLinkToken: token },
    include: {
      team: { select: { name: true } },
      _count: { select: { responses: true } },
    },
  });

  if (teamCycle) {
    if (teamCycle.status !== "ACTIVE") {
      return Response.json({ error: "This survey is not currently active." }, { status: 410 });
    }

    let config = SURVEY_CONFIGS[teamCycle.type] ?? null;

    // Handle CUSTOM survey type — fetch template and build config
    if (teamCycle.type === "CUSTOM" && teamCycle.templateId) {
      const template = await prisma.customSurveyTemplate.findUnique({
        where: { id: teamCycle.templateId },
      });
      if (template) {
        config = getCustomSurveyConfig(template);
      }
    }

    return Response.json({
      surveyId: teamCycle.id,
      type: teamCycle.type,
      title: teamCycle.title ?? config?.title,
      description: config?.description,
      teamName: teamCycle.team.name,
      config,
    });
  }

  // Try manager survey
  const managerSurvey = await prisma.managerSurvey.findUnique({
    where: { anonymousLinkToken: token },
    include: {
      manager: { select: { name: true } },
      _count: { select: { responses: true } },
    },
  });

  if (!managerSurvey) {
    return Response.json({ error: "Survey link not found." }, { status: 404 });
  }

  if (managerSurvey.status !== "ACTIVE") {
    return Response.json({ error: "This survey is not currently active." }, { status: 410 });
  }

  const config = SURVEY_CONFIGS["OXYGEN"];
  return Response.json({
    surveyId: managerSurvey.id,
    type: "OXYGEN",
    title: managerSurvey.title ?? config.title,
    description: config.description,
    managerName: managerSurvey.manager.name,
    config,
  });
}
