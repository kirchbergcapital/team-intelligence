import { NextRequest, after } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateAutomationAuth } from "../auth";
import { runTeamDiagnosticsAgent } from "@/agents/team-diagnostics";
import { runManagerCoachAgent, prepareBehaviorScores } from "@/agents/manager-coach";

export async function POST(req: NextRequest) {
  if (!validateAutomationAuth(req)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { orgId, triggerAgents = false } = body as { orgId: string; triggerAgents?: boolean };

  if (!orgId) {
    return Response.json({ error: "orgId is required" }, { status: 400 });
  }

  const now = new Date();

  // Close all active SurveyCycles for teams in org
  const activeCycles = await prisma.surveyCycle.findMany({
    where: {
      status: "ACTIVE",
      team: { orgId },
    },
    include: {
      team: { select: { id: true, name: true, teamSize: true, isRemote: true } },
    },
  });

  for (const cycle of activeCycles) {
    await prisma.surveyCycle.update({
      where: { id: cycle.id },
      data: { status: "CLOSED", closedAt: now },
    });
  }

  // Close all active ManagerSurveys for managers in org
  const activeManagerSurveys = await prisma.managerSurvey.findMany({
    where: {
      status: "ACTIVE",
      manager: { orgId },
    },
    include: {
      manager: { select: { id: true, name: true } },
    },
  });

  for (const survey of activeManagerSurveys) {
    await prisma.managerSurvey.update({
      where: { id: survey.id },
      data: { status: "CLOSED", closedAt: now },
    });
  }

  // Build the list of entities that will be processed by agents
  const processing: Array<{ type: string; entityId: string; entityName: string }> = [];

  if (triggerAgents) {
    const processedTeams = new Set<string>();
    for (const cycle of activeCycles) {
      if (!processedTeams.has(cycle.teamId)) {
        processedTeams.add(cycle.teamId);
        processing.push({ type: "TEAM_DIAGNOSTICS", entityId: cycle.teamId, entityName: cycle.team.name });
      }
    }

    const processedManagers = new Set<string>();
    for (const survey of activeManagerSurveys) {
      if (!processedManagers.has(survey.managerId)) {
        processedManagers.add(survey.managerId);
        processing.push({ type: "OXYGEN_COACHING", entityId: survey.managerId, entityName: survey.manager.name });
      }
    }

    // Fire AI agents after the response is sent — avoids serverless timeout
    after(async () => {
      // Team diagnostics
      for (const cycle of activeCycles) {
        if (processing.find((p) => p.entityId === cycle.teamId && p.type === "TEAM_DIAGNOSTICS")) {
          const healthScore = await prisma.teamHealthScore.findFirst({
            where: { teamId: cycle.teamId },
            orderBy: { calculatedAt: "desc" },
          });
          if (!healthScore) continue;

          const distribution = healthScore.distributionData as Record<string, { mean: number; stddev: number }> | null;
          const dynamics = [
            { dynamic: "psychological_safety", label: "Psychological Safety", score: healthScore.psychologicalSafety, mean: healthScore.psychologicalSafety, stddev: distribution?.["psychological_safety"]?.stddev ?? 0, questionCount: 7, isCritical: healthScore.psychologicalSafety < 3.2 },
            { dynamic: "dependability", label: "Dependability", score: healthScore.dependability, mean: healthScore.dependability, stddev: distribution?.["dependability"]?.stddev ?? 0, questionCount: 3, isCritical: healthScore.dependability < 3.2 },
            { dynamic: "structure_clarity", label: "Structure & Clarity", score: healthScore.structureClarity, mean: healthScore.structureClarity, stddev: distribution?.["structure_clarity"]?.stddev ?? 0, questionCount: 3, isCritical: healthScore.structureClarity < 3.2 },
            { dynamic: "meaning", label: "Meaning of Work", score: healthScore.meaning, mean: healthScore.meaning, stddev: distribution?.["meaning"]?.stddev ?? 0, questionCount: 2, isCritical: healthScore.meaning < 3.2 },
            { dynamic: "impact", label: "Impact of Work", score: healthScore.impact, mean: healthScore.impact, stddev: distribution?.["impact"]?.stddev ?? 0, questionCount: 2, isCritical: healthScore.impact < 3.2 },
          ];

          try {
            const report = await runTeamDiagnosticsAgent({
              teamId: cycle.teamId,
              teamName: cycle.team.name,
              teamSize: cycle.team.teamSize ?? 1,
              isRemote: cycle.team.isRemote,
              dynamics,
              overallScore: healthScore.overallScore,
            });

            await prisma.aICoachingPlan.create({
              data: {
                planType: "TEAM_DIAGNOSTICS",
                teamId: cycle.teamId,
                analysis: report.healthSummary,
                recommendations: report as unknown as object,
                rawResponse: report as unknown as object,
              },
            });
          } catch (err) {
            console.error(`Team diagnostics failed for ${cycle.teamId}:`, err);
          }
        }
      }

      // Manager coaching
      for (const survey of activeManagerSurveys) {
        if (processing.find((p) => p.entityId === survey.managerId && p.type === "OXYGEN_COACHING")) {
          const scoreRecord = await prisma.managerEffectivenessScore.findFirst({
            where: { managerId: survey.managerId },
            orderBy: { calculatedAt: "desc" },
          });
          if (!scoreRecord) continue;

          const manager = await prisma.manager.findUnique({
            where: { id: survey.managerId },
            include: { teams: { select: { teamSize: true } } },
          });
          if (!manager) continue;

          const surveyResponses = await prisma.managerSurveyResponse.findMany({
            where: { surveyId: scoreRecord.surveyId },
            select: { qualitativeText: true },
          });
          const qualTexts = surveyResponses.map((r) => r.qualitativeText ?? "").filter(Boolean);
          const teamSize = manager.teams.reduce((sum, t) => sum + (t.teamSize ?? 0), 0) || manager.teams.length;
          const behaviorScores = scoreRecord.behaviorScores as Record<string, number>;
          const behaviors = prepareBehaviorScores(behaviorScores);

          try {
            const plan = await runManagerCoachAgent({
              managerId: survey.managerId,
              managerFirstName: manager.name.split(" ")[0],
              teamSize,
              behaviors,
              qualitativeThemes: qualTexts,
            });

            await prisma.aICoachingPlan.create({
              data: {
                planType: "OXYGEN_COACHING",
                managerId: survey.managerId,
                analysis: plan.executiveSummary,
                recommendations: plan as unknown as object,
                rawResponse: plan as unknown as object,
                followUpAt: plan.followUpDate ? new Date(plan.followUpDate) : null,
              },
            });
          } catch (err) {
            console.error(`Manager coaching failed for ${survey.managerId}:`, err);
          }
        }
      }
    });
  }

  // Log (sync, before response)
  await prisma.automationLog.create({
    data: {
      action: "close",
      orgId,
      details: {
        closedCycles: activeCycles.length,
        closedManagerSurveys: activeManagerSurveys.length,
        agentsTriggered: triggerAgents,
        processingCount: processing.length,
      },
    },
  });

  return Response.json({
    closedCycles: activeCycles.length,
    closedManagerSurveys: activeManagerSurveys.length,
    agentsTriggered: triggerAgents,
    // Plans are now created async — processing list shows what was queued
    processing,
  });
}
