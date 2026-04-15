import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateAutomationAuth } from "../auth";

export async function POST(req: NextRequest) {
  if (!validateAutomationAuth(req)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { orgId, cycleTitle } = body as { orgId: string; cycleTitle?: string };

  if (!orgId) {
    return Response.json({ error: "orgId is required" }, { status: 400 });
  }

  // Find all teams and managers in org (read-only, outside transaction)
  const [teams, managers] = await Promise.all([
    prisma.team.findMany({
      where: { orgId },
      include: { manager: { select: { id: true, name: true } } },
    }),
    prisma.manager.findMany({
      where: { orgId },
      select: { id: true, name: true },
    }),
  ]);

  const now = new Date();
  const title = cycleTitle ?? `Survey — ${new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" })}`;

  // Wrap all cycle/survey creation in a transaction — either everything is created or nothing is.
  const { cycles, managerSurveys } = await prisma.$transaction(async (tx) => {
    const cycles: Array<{
      id: string;
      teamName: string;
      teamId: string;
      type: string;
      surveyUrl: string;
      anonymousLinkToken: string;
    }> = [];

    for (const team of teams) {
      for (const type of ["ARISTOTLE", "PS_SCALE"] as const) {
        const cycle = await tx.surveyCycle.create({
          data: {
            teamId: team.id,
            type,
            title: `${type} — ${title}`,
            status: "ACTIVE",
            startedAt: now,
          },
        });
        const surveyUrl = `${process.env.NEXTAUTH_URL}/surveys/${cycle.anonymousLinkToken}`;
        cycles.push({
          id: cycle.id,
          teamName: team.name,
          teamId: team.id,
          type,
          surveyUrl,
          anonymousLinkToken: cycle.anonymousLinkToken,
        });
      }
    }

    const managerSurveys: Array<{
      id: string;
      managerName: string;
      managerId: string;
      surveyUrl: string;
      anonymousLinkToken: string;
    }> = [];

    for (const manager of managers) {
      const survey = await tx.managerSurvey.create({
        data: {
          managerId: manager.id,
          title: `Oxygen Survey — ${title}`,
          status: "ACTIVE",
          startedAt: now,
        },
      });
      const surveyUrl = `${process.env.NEXTAUTH_URL}/surveys/${survey.anonymousLinkToken}`;
      managerSurveys.push({
        id: survey.id,
        managerName: manager.name,
        managerId: manager.id,
        surveyUrl,
        anonymousLinkToken: survey.anonymousLinkToken,
      });
    }

    return { cycles, managerSurveys };
  });

  // Log to AutomationLog (outside transaction — non-critical, best-effort)
  await prisma.automationLog.create({
    data: {
      action: "launch",
      orgId,
      details: {
        cycleCount: cycles.length,
        managerSurveyCount: managerSurveys.length,
      },
    },
  });

  return Response.json({
    success: true,
    cycles,
    managerSurveys,
  });
}
