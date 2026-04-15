import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/ui/score-ring";
import { heatmapBg, formatScore, formatDate } from "@/lib/utils";

const DYNAMIC_KEYS = [
  { key: "psychologicalSafety", label: "PS", title: "Psych Safety" },
  { key: "dependability", label: "Dep", title: "Dependability" },
  { key: "structureClarity", label: "SC", title: "Structure" },
  { key: "meaning", label: "Mng", title: "Meaning" },
  { key: "impact", label: "Imp", title: "Impact" },
] as const;

export default async function DashboardPage() {
  const [orgs, teams, managers] = await Promise.all([
    prisma.organization.findMany({ include: { _count: { select: { teams: true } } } }),
    prisma.team.findMany({
      include: {
        org: { select: { name: true } },
        manager: { select: { name: true } },
        healthScores: {
          orderBy: { calculatedAt: "desc" },
          take: 1,
        },
      },
    }),
    prisma.manager.findMany({
      include: {
        effectivenessScores: {
          orderBy: { calculatedAt: "desc" },
          take: 1,
          select: { overallScore: true, calculatedAt: true },
        },
        _count: { select: { teams: true } },
      },
    }),
  ]);

  const teamsWithScores = teams.filter((t) => t.healthScores.length > 0);
  const avgOrgHealth =
    teamsWithScores.length > 0
      ? teamsWithScores.reduce((sum, t) => sum + t.healthScores[0].overallScore, 0) / teamsWithScores.length
      : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Organization Overview</h1>
        <p className="text-sm text-gray-500 mt-1">
          Team health + manager effectiveness across your organization
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-gray-900">{orgs.length}</div>
            <div className="text-sm text-gray-500 mt-1">Organizations</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-gray-900">{teams.length}</div>
            <div className="text-sm text-gray-500 mt-1">Teams</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-3xl font-bold text-gray-900">{managers.length}</div>
            <div className="text-sm text-gray-500 mt-1">Managers</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            {avgOrgHealth !== null ? (
              <>
                <div className="text-3xl font-bold text-gray-900">{formatScore(avgOrgHealth)}</div>
                <div className="text-sm text-gray-500 mt-1">Avg Team Health</div>
              </>
            ) : (
              <>
                <div className="text-3xl font-bold text-gray-400">—</div>
                <div className="text-sm text-gray-500 mt-1">No surveys yet</div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Team Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>Team Health Heatmap</CardTitle>
          <CardDescription>
            Latest health scores across all teams — 5 Aristotle dynamics
          </CardDescription>
        </CardHeader>
        <CardContent>
          {teamsWithScores.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-lg mb-2">No survey data yet</p>
              <p className="text-sm">
                Go to{" "}
                <Link href="/admin" className="text-indigo-600 hover:underline">
                  Admin
                </Link>{" "}
                to create and activate your first survey.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase tracking-wide">
                    <th className="pb-3 font-medium">Team</th>
                    <th className="pb-3 font-medium">Manager</th>
                    {DYNAMIC_KEYS.map((d) => (
                      <th key={d.key} className="pb-3 font-medium text-center">
                        {d.title}
                      </th>
                    ))}
                    <th className="pb-3 font-medium text-center">Overall</th>
                    <th className="pb-3 font-medium text-right">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {teamsWithScores.map((team) => {
                    const score = team.healthScores[0];
                    return (
                      <tr key={team.id} className="hover:bg-gray-50">
                        <td className="py-3 pr-4">
                          <Link
                            href={`/dashboard/teams/${team.id}`}
                            className="font-medium text-gray-900 hover:text-indigo-600"
                          >
                            {team.name}
                          </Link>
                          <div className="text-xs text-gray-400">{team.org.name}</div>
                        </td>
                        <td className="py-3 pr-4 text-gray-600 text-xs">
                          {team.manager?.name ?? "—"}
                        </td>
                        {DYNAMIC_KEYS.map((d) => {
                          const val = score[d.key as keyof typeof score] as number;
                          return (
                            <td key={d.key} className="py-3 text-center">
                              <span
                                className={`inline-flex items-center justify-center w-12 rounded-md py-1 text-xs font-semibold ${heatmapBg(val)}`}
                              >
                                {formatScore(val)}
                              </span>
                            </td>
                          );
                        })}
                        <td className="py-3 text-center">
                          <ScoreRing score={score.overallScore} size="sm" />
                        </td>
                        <td className="py-3 text-right text-xs text-gray-400">
                          {formatDate(score.calculatedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Teams without scores */}
      {teams.filter((t) => t.healthScores.length === 0).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Teams Awaiting Survey</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {teams
                .filter((t) => t.healthScores.length === 0)
                .map((team) => (
                  <Badge key={team.id} variant="neutral">
                    {team.name}
                  </Badge>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manager effectiveness overview */}
      <Card>
        <CardHeader>
          <CardTitle>Manager Effectiveness</CardTitle>
          <CardDescription>Latest Oxygen survey scores</CardDescription>
        </CardHeader>
        <CardContent>
          {managers.filter((m) => m.effectivenessScores.length > 0).length === 0 ? (
            <p className="text-sm text-gray-400 py-4">No manager surveys completed yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {managers
                .filter((m) => m.effectivenessScores.length > 0)
                .map((manager) => {
                  const score = manager.effectivenessScores[0];
                  return (
                    <Link
                      key={manager.id}
                      href={`/dashboard/managers/${manager.id}`}
                      className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 bg-white p-4 hover:border-indigo-300 hover:shadow-sm transition-all"
                    >
                      <ScoreRing score={score.overallScore} size="md" />
                      <div className="text-center">
                        <div className="text-sm font-medium text-gray-900">{manager.name}</div>
                        <div className="text-xs text-gray-400">
                          {manager._count.teams} team{manager._count.teams !== 1 ? "s" : ""}
                        </div>
                      </div>
                    </Link>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
