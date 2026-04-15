import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth-helpers";

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.floor((p / 100) * sorted.length);
  return sorted[Math.min(idx, sorted.length - 1)];
}

export async function POST(req: NextRequest) {
  const authResult = await requireSuperAdmin();
  if (!authResult.ok) return authResult.response;

  const body = await req.json().catch(() => ({}));
  const surveyType = (body.surveyType as string) || "ARISTOTLE";

  if (!["ARISTOTLE", "PS_SCALE", "OXYGEN"].includes(surveyType)) {
    return Response.json({ error: "surveyType must be ARISTOTLE, PS_SCALE, or OXYGEN" }, { status: 400 });
  }

  if (surveyType === "OXYGEN") {
    // Manager benchmarks
    const scores = await prisma.managerEffectivenessScore.findMany({
      select: { overallScore: true, behaviorScores: true, managerId: true },
    });

    const managerIds = new Set(scores.map((s) => s.managerId));
    const orgIds = new Set(
      (await prisma.manager.findMany({
        where: { id: { in: [...managerIds] } },
        select: { orgId: true },
      })).map((m) => m.orgId)
    );

    const overallValues = scores.map((s) => s.overallScore).sort((a, b) => a - b);

    // Behavior percentiles
    const behaviorCollections: Record<string, number[]> = {};
    for (const s of scores) {
      const bs = s.behaviorScores as Record<string, number>;
      for (const [k, v] of Object.entries(bs)) {
        if (!behaviorCollections[k]) behaviorCollections[k] = [];
        behaviorCollections[k].push(v);
      }
    }
    for (const k of Object.keys(behaviorCollections)) {
      behaviorCollections[k].sort((a, b) => a - b);
    }
    const behaviorData: Record<string, { p25: number; p50: number; p75: number }> = {};
    for (const [k, vals] of Object.entries(behaviorCollections)) {
      behaviorData[k] = {
        p25: percentile(vals, 25),
        p50: percentile(vals, 50),
        p75: percentile(vals, 75),
      };
    }

    const snap = await prisma.benchmarkSnapshot.create({
      data: {
        surveyType: "OXYGEN",
        orgCount: orgIds.size,
        teamCount: 0,
        responseCount: scores.length,
        managerOverallP25: percentile(overallValues, 25),
        managerOverallP50: percentile(overallValues, 50),
        managerOverallP75: percentile(overallValues, 75),
        behaviorData,
      },
    });

    return Response.json(snap, { status: 201 });
  }

  // Aristotle / PS_SCALE benchmarks
  const scores = await prisma.teamHealthScore.findMany({
    select: {
      psychologicalSafety: true,
      dependability: true,
      structureClarity: true,
      meaning: true,
      impact: true,
      overallScore: true,
      responseCount: true,
      teamId: true,
    },
  });

  const teamIds = new Set(scores.map((s) => s.teamId));
  const teams = await prisma.team.findMany({
    where: { id: { in: [...teamIds] } },
    select: { orgId: true },
  });
  const orgIds = new Set(teams.map((t) => t.orgId));

  function sortedField(field: keyof typeof scores[0]): number[] {
    return scores
      .map((s) => s[field] as number)
      .filter((v) => typeof v === "number")
      .sort((a, b) => a - b);
  }

  const psVals = sortedField("psychologicalSafety");
  const depVals = sortedField("dependability");
  const scVals = sortedField("structureClarity");
  const mVals = sortedField("meaning");
  const impVals = sortedField("impact");
  const overallVals = sortedField("overallScore");
  const totalResponses = scores.reduce((sum, s) => sum + s.responseCount, 0);

  const snap = await prisma.benchmarkSnapshot.create({
    data: {
      surveyType: surveyType as "ARISTOTLE" | "PS_SCALE",
      orgCount: orgIds.size,
      teamCount: teamIds.size,
      responseCount: totalResponses,
      psychSafetyP25: percentile(psVals, 25),
      psychSafetyP50: percentile(psVals, 50),
      psychSafetyP75: percentile(psVals, 75),
      dependabilityP25: percentile(depVals, 25),
      dependabilityP50: percentile(depVals, 50),
      dependabilityP75: percentile(depVals, 75),
      structClarityP25: percentile(scVals, 25),
      structClarityP50: percentile(scVals, 50),
      structClarityP75: percentile(scVals, 75),
      meaningP25: percentile(mVals, 25),
      meaningP50: percentile(mVals, 50),
      meaningP75: percentile(mVals, 75),
      impactP25: percentile(impVals, 25),
      impactP50: percentile(impVals, 50),
      impactP75: percentile(impVals, 75),
      overallP25: percentile(overallVals, 25),
      overallP50: percentile(overallVals, 50),
      overallP75: percentile(overallVals, 75),
    },
  });

  return Response.json(snap, { status: 201 });
}
