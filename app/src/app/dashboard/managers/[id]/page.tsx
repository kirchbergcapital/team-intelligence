import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge, scoreBadge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/ui/score-ring";
import { ManagerBehaviorChart } from "@/components/dashboard/ManagerBehaviorChart";
import { formatDate, formatScore } from "@/lib/utils";
import { BEHAVIOR_LABELS } from "@/lib/survey-configs";
import type { CoachingPlan } from "@/agents/manager-coach";

export default async function ManagerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const manager = await prisma.manager.findUnique({
    where: { id },
    include: {
      org: { select: { name: true } },
      teams: { select: { id: true, name: true } },
      effectivenessScores: {
        orderBy: { calculatedAt: "desc" },
        take: 2,
      },
      coachingPlans: {
        where: { planType: "OXYGEN_COACHING" },
        orderBy: { generatedAt: "desc" },
        take: 1,
      },
      managerSurveys: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { _count: { select: { responses: true } } },
      },
    },
  });

  if (!manager) notFound();

  const latestScore = manager.effectivenessScores[0] ?? null;
  const latestPlan = manager.coachingPlans[0] ?? null;
  const coachingPlan = latestPlan?.recommendations as unknown as CoachingPlan | null;

  const behaviorScores = latestScore?.behaviorScores as Record<string, number> | null;

  // Build sorted behaviors list
  const behaviors = behaviorScores
    ? Object.entries(BEHAVIOR_LABELS).map(([key, label]) => ({
        key,
        label,
        score: behaviorScores[key] ?? 0,
      })).sort((a, b) => a.score - b.score)
    : [];

  const bottomTwo = behaviors.slice(0, 2);
  const topTwo = behaviors.slice(-2).reverse();

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/dashboard" className="hover:text-gray-900">Overview</Link>
        <span>›</span>
        <Link href="/dashboard" className="hover:text-gray-900">Managers</Link>
        <span>›</span>
        <span className="text-gray-900">{manager.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{manager.name}</h1>
          <div className="text-sm text-gray-500 mt-1">{manager.email}</div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-gray-400">{manager.org.name}</span>
            {manager.teams.map((t) => (
              <Link key={t.id} href={`/dashboard/teams/${t.id}`}>
                <Badge variant="default">{t.name}</Badge>
              </Link>
            ))}
          </div>
        </div>
        {latestScore && (
          <ScoreRing score={latestScore.overallScore} size="lg" label="Effectiveness" />
        )}
      </div>

      {!latestScore && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-400 mb-2">No survey data yet for this manager.</p>
            <Link href="/admin" className="text-sm text-indigo-600 hover:underline">
              Create and activate an Oxygen survey →
            </Link>
          </CardContent>
        </Card>
      )}

      {latestScore && (
        <>
          {/* Score summary */}
          <div className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 bg-white">
            <div>
              <span className="text-gray-500 text-sm">Overall score: </span>
              <span className="font-semibold">{formatScore(latestScore.overallScore)}/5.0</span>
              <span className="ml-2">{scoreBadge(latestScore.overallScore)}</span>
            </div>
            <div className="text-gray-300">·</div>
            <div className="text-sm text-gray-400">
              {latestScore.responseCount} responses · {formatDate(latestScore.calculatedAt)}
            </div>
          </div>

          {/* Behavior chart */}
          <div className="grid grid-cols-3 gap-6">
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Behavior Scores</CardTitle>
                <CardDescription>All 10 Oxygen behaviors (B1–B10)</CardDescription>
              </CardHeader>
              <CardContent>
                <ManagerBehaviorChart behaviorScores={behaviorScores!} />
              </CardContent>
            </Card>

            <div className="space-y-4">
              {/* Development areas */}
              <Card className="border-red-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-red-700">Development Focus</CardTitle>
                  <CardDescription className="text-xs">Bottom 2 behaviors</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {bottomTwo.map((b) => (
                    <div key={b.key} className="flex items-center justify-between">
                      <span className="text-xs text-gray-700 truncate flex-1 mr-2">{b.label}</span>
                      <span className="text-sm font-semibold text-red-600">{formatScore(b.score)}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Strengths */}
              <Card className="border-emerald-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-emerald-700">Strengths</CardTitle>
                  <CardDescription className="text-xs">Top 2 behaviors</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {topTwo.map((b) => (
                    <div key={b.key} className="flex items-center justify-between">
                      <span className="text-xs text-gray-700 truncate flex-1 mr-2">{b.label}</span>
                      <span className="text-sm font-semibold text-emerald-600">{formatScore(b.score)}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}

      {/* Coaching Plan */}
      {coachingPlan && (
        <Card>
          <CardHeader>
            <CardTitle>AI Coaching Plan</CardTitle>
            <CardDescription>
              Generated {formatDate(latestPlan!.generatedAt)}
              {latestPlan?.followUpAt && ` · Follow-up ${formatDate(latestPlan.followUpAt)}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-gray-700 leading-relaxed">{coachingPlan.executiveSummary}</p>

            {coachingPlan.developmentPriorities?.map((priority, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900">{priority.behavior}</h4>
                  <Badge variant="danger">Score: {priority.score?.toFixed(1)}</Badge>
                </div>
                <p className="text-sm text-gray-600">{priority.whyItMatters}</p>
                <div className="space-y-2">
                  {priority.practiceActions?.map((action, j) => (
                    <div key={j} className="flex gap-3 text-sm">
                      <span className="text-gray-400 shrink-0">→</span>
                      <div>
                        <span className="text-gray-700">{action.action}</span>
                        <span className="text-gray-400 mx-1">·</span>
                        <span className="text-gray-500">{action.frequency}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* 90-day plan */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "30 Days", items: coachingPlan.thirtyDayPlan },
                { label: "60 Days", items: coachingPlan.sixtyDayPlan },
                { label: "90 Days", items: coachingPlan.ninetyDayPlan },
              ].map((phase) => (
                <div key={phase.label} className="rounded-lg bg-gray-50 p-3">
                  <div className="text-xs font-semibold text-gray-500 uppercase mb-2">
                    {phase.label}
                  </div>
                  <ul className="space-y-1.5">
                    {phase.items?.map((item, i) => (
                      <li key={i} className="text-xs text-gray-700 flex gap-1.5">
                        <span className="text-indigo-400 shrink-0 mt-0.5">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Survey history */}
      <Card>
        <CardHeader>
          <CardTitle>Survey History</CardTitle>
        </CardHeader>
        <CardContent>
          {manager.managerSurveys.length === 0 ? (
            <p className="text-sm text-gray-400">No surveys created yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-gray-100">
                  <th className="pb-2">Title</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Responses</th>
                  <th className="pb-2">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {manager.managerSurveys.map((survey) => (
                  <tr key={survey.id}>
                    <td className="py-2 text-gray-700">{survey.title ?? "Oxygen Survey"}</td>
                    <td className="py-2">
                      <Badge
                        variant={
                          survey.status === "ACTIVE"
                            ? "success"
                            : survey.status === "CLOSED"
                            ? "neutral"
                            : "warning"
                        }
                      >
                        {survey.status}
                      </Badge>
                    </td>
                    <td className="py-2 text-gray-600">{survey._count.responses}</td>
                    <td className="py-2 text-gray-400">{formatDate(survey.createdAt)}</td>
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
