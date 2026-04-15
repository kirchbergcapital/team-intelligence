import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge, scoreBadge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/ui/score-ring";
import { TeamRadarChart } from "@/components/dashboard/TeamRadarChart";
import { TrendLineChart, TrendDataPoint } from "@/components/dashboard/TrendLineChart";
import { BenchmarkBand } from "@/components/dashboard/BenchmarkBand";
import { formatDate, formatScore, heatmapBg } from "@/lib/utils";
import { DYNAMIC_LABELS } from "@/lib/survey-configs";

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const team = await prisma.team.findUnique({
    where: { id },
    include: {
      org: true,
      manager: { select: { id: true, name: true } },
      healthScores: {
        orderBy: { calculatedAt: "desc" },
        take: 6,
      },
      surveyCycles: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { _count: { select: { responses: true } } },
      },
      coachingPlans: {
        where: { planType: "TEAM_DIAGNOSTICS" },
        orderBy: { generatedAt: "desc" },
        take: 1,
      },
    },
  });

  if (!team) notFound();

  const latestScore = team.healthScores[0] ?? null;
  const prevScore = team.healthScores[1] ?? null;

  // Build trend data
  const trendData: TrendDataPoint[] = team.healthScores
    .slice()
    .reverse()
    .map((s) => ({
      date: formatDate(s.calculatedAt).replace(/\d{4}/, "").trim(),
      psychological_safety: s.psychologicalSafety,
      dependability: s.dependability,
      structure_clarity: s.structureClarity,
      meaning: s.meaning,
      impact: s.impact,
      overall: s.overallScore,
    }));

  const dynamics = latestScore
    ? [
        { key: "psychologicalSafety", label: "Psychological Safety", score: latestScore.psychologicalSafety, weight: "35%" },
        { key: "dependability", label: "Dependability", score: latestScore.dependability, weight: "25%" },
        { key: "structureClarity", label: "Structure & Clarity", score: latestScore.structureClarity, weight: "20%" },
        { key: "meaning", label: "Meaning of Work", score: latestScore.meaning, weight: "10%" },
        { key: "impact", label: "Impact of Work", score: latestScore.impact, weight: "10%" },
      ]
    : [];

  void DYNAMIC_LABELS;

  const latestDiagnostic = team.coachingPlans[0] ?? null;

  // Fetch benchmark data
  const benchmarkRes = await fetch(
    `${process.env.NEXTAUTH_URL}/api/benchmarks?surveyType=ARISTOTLE`,
    { cache: "no-store" }
  ).catch(() => null);
  const benchmark = benchmarkRes?.ok ? await benchmarkRes.json() : null;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/dashboard" className="hover:text-gray-900">Overview</Link>
        <span>›</span>
        <span className="text-gray-900">{team.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{team.name}</h1>
            <a
              href={`/api/export/team/${id}`}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              Export PDF
            </a>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-sm text-gray-500">{team.org.name}</span>
            {team.manager && (
              <>
                <span className="text-gray-300">·</span>
                <Link
                  href={`/dashboard/managers/${team.manager.id}`}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  {team.manager.name}
                </Link>
              </>
            )}
            {team.isRemote && <Badge variant="neutral">Remote</Badge>}
            {team.teamSize && (
              <span className="text-sm text-gray-400">{team.teamSize} members</span>
            )}
          </div>
        </div>
        {latestScore && (
          <div className="flex flex-col items-center">
            <ScoreRing score={latestScore.overallScore} size="lg" label="Overall Health" />
          </div>
        )}
      </div>

      {!latestScore && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-400 mb-2">No survey data yet for this team.</p>
            <Link href="/admin" className="text-sm text-indigo-600 hover:underline">
              Create and activate a survey →
            </Link>
          </CardContent>
        </Card>
      )}

      {latestScore && (
        <>
          {/* 5 Dynamics Grid */}
          <div className="grid grid-cols-5 gap-3">
            {dynamics.map((d) => (
              <Card key={d.key} className={d.score < 3.2 ? "border-red-200 bg-red-50" : ""}>
                <CardContent className="pt-4 pb-3 text-center">
                  <div className={`text-2xl font-bold ${heatmapBg(d.score).split(" ")[1]}`}>
                    {formatScore(d.score)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 font-medium">{d.label}</div>
                  <div className="text-xs text-gray-300 mt-0.5">{d.weight}</div>
                  {d.score < 3.2 && (
                    <div className="mt-1">
                      <Badge variant="danger">Critical</Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Radar + Trend */}
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Team Health Radar</CardTitle>
                {prevScore && (
                  <CardDescription>Solid = current, dashed = previous cycle</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <TeamRadarChart
                  scores={{
                    psychological_safety: latestScore.psychologicalSafety,
                    dependability: latestScore.dependability,
                    structureClarity: latestScore.structureClarity,
                    meaning: latestScore.meaning,
                    impact: latestScore.impact,
                  }}
                  previousScores={
                    prevScore
                      ? {
                          psychological_safety: prevScore.psychologicalSafety,
                          dependability: prevScore.dependability,
                          structureClarity: prevScore.structureClarity,
                          meaning: prevScore.meaning,
                          impact: prevScore.impact,
                        }
                      : undefined
                  }
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Score Trend</CardTitle>
                <CardDescription>All dynamics over time</CardDescription>
              </CardHeader>
              <CardContent>
                {trendData.length > 1 ? (
                  <TrendLineChart data={trendData} showAll />
                ) : (
                  <div className="flex items-center justify-center h-[200px] text-gray-400 text-sm">
                    Need 2+ survey cycles for trend view
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Score summary row */}
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-6 text-sm">
                <div>
                  <span className="text-gray-500">Overall: </span>
                  <span className="font-semibold">{formatScore(latestScore.overallScore)}/5.0</span>
                  <span className="ml-2">{scoreBadge(latestScore.overallScore)}</span>
                </div>
                <div className="text-gray-400">
                  {latestScore.responseCount} responses · Last updated {formatDate(latestScore.calculatedAt)}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Benchmark comparison */}
          {benchmark && (
            <Card>
              <CardHeader>
                <CardTitle>Benchmark Comparison</CardTitle>
                <CardDescription>
                  Where this team scores vs. all teams in the database
                  (P25/P50/P75 from {benchmark.teamCount} teams)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <BenchmarkBand
                  label="Psychological Safety"
                  score={latestScore.psychologicalSafety}
                  p25={benchmark.psychSafetyP25 ?? undefined}
                  p50={benchmark.psychSafetyP50 ?? undefined}
                  p75={benchmark.psychSafetyP75 ?? undefined}
                />
                <BenchmarkBand
                  label="Dependability"
                  score={latestScore.dependability}
                  p25={benchmark.dependabilityP25 ?? undefined}
                  p50={benchmark.dependabilityP50 ?? undefined}
                  p75={benchmark.dependabilityP75 ?? undefined}
                />
                <BenchmarkBand
                  label="Structure & Clarity"
                  score={latestScore.structureClarity}
                  p25={benchmark.structClarityP25 ?? undefined}
                  p50={benchmark.structClarityP50 ?? undefined}
                  p75={benchmark.structClarityP75 ?? undefined}
                />
                <BenchmarkBand
                  label="Meaning"
                  score={latestScore.meaning}
                  p25={benchmark.meaningP25 ?? undefined}
                  p50={benchmark.meaningP50 ?? undefined}
                  p75={benchmark.meaningP75 ?? undefined}
                />
                <BenchmarkBand
                  label="Impact"
                  score={latestScore.impact}
                  p25={benchmark.impactP25 ?? undefined}
                  p50={benchmark.impactP50 ?? undefined}
                  p75={benchmark.impactP75 ?? undefined}
                />
                <BenchmarkBand
                  label="Overall"
                  score={latestScore.overallScore}
                  p25={benchmark.overallP25 ?? undefined}
                  p50={benchmark.overallP50 ?? undefined}
                  p75={benchmark.overallP75 ?? undefined}
                />
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Latest AI Diagnostic */}
      {latestDiagnostic && (
        <Card>
          <CardHeader>
            <CardTitle>Latest AI Diagnostic</CardTitle>
            <CardDescription>
              Generated {formatDate(latestDiagnostic.generatedAt)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700 leading-relaxed">
              {latestDiagnostic.analysis}
            </p>
            {latestDiagnostic.followUpAt && (
              <p className="text-xs text-gray-400 mt-3">
                Follow-up: {formatDate(latestDiagnostic.followUpAt)}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Survey History */}
      <Card>
        <CardHeader>
          <CardTitle>Survey History</CardTitle>
        </CardHeader>
        <CardContent>
          {team.surveyCycles.length === 0 ? (
            <p className="text-sm text-gray-400">No surveys created yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-gray-100">
                  <th className="pb-2">Type</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Responses</th>
                  <th className="pb-2">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {team.surveyCycles.map((cycle) => (
                  <tr key={cycle.id}>
                    <td className="py-2 text-gray-700">{cycle.type}</td>
                    <td className="py-2">
                      <Badge
                        variant={
                          cycle.status === "ACTIVE"
                            ? "success"
                            : cycle.status === "CLOSED"
                            ? "neutral"
                            : "warning"
                        }
                      >
                        {cycle.status}
                      </Badge>
                    </td>
                    <td className="py-2 text-gray-600">{cycle._count.responses}</td>
                    <td className="py-2 text-gray-400">{formatDate(cycle.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
