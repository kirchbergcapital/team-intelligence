"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { useSession } from "next-auth/react";

interface Org {
  id: string;
  name: string;
  slug: string;
  _count: { teams: number };
}

interface Team {
  id: string;
  name: string;
  orgId: string;
  manager?: { name: string } | null;
}

interface Manager {
  id: string;
  name: string;
  email: string;
  orgId: string;
}

interface SurveyCycle {
  id: string;
  type: string;
  status: string;
  anonymousLinkToken: string;
  teamId?: string;
  managerId?: string;
  _count: { responses: number };
  createdAt: string;
  healthScore?: { overallScore: number } | null;
}

export default function AdminPage() {
  const { data: session } = useSession();
  const role = session?.user?.role ?? "ORG_VIEWER";
  const isViewer = role === "ORG_VIEWER";

  const [orgs, setOrgs] = useState<Org[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [surveys, setSurveys] = useState<SurveyCycle[]>([]);
  const [loading, setLoading] = useState(true);

  // Create org form
  const [newOrg, setNewOrg] = useState({ name: "", slug: "" });

  // Create team form
  const [newTeam, setNewTeam] = useState({ name: "", orgId: "", managerId: "" });

  // Create manager form
  const [newManager, setNewManager] = useState({ name: "", email: "", orgId: "" });

  // Create survey form
  const [newSurvey, setNewSurvey] = useState({ teamId: "", managerId: "", type: "ARISTOTLE" });

  // AI actions
  const [aiLoading, setAiLoading] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<string | null>(null);

  async function load() {
    const [orgsRes, teamsRes, managersRes, surveysRes] = await Promise.all([
      fetch("/api/orgs").then((r) => r.json()),
      fetch("/api/teams").then((r) => r.json()),
      fetch("/api/managers").then((r) => r.json()),
      fetch("/api/surveys").then((r) => r.json()),
    ]);
    setOrgs(orgsRes);
    setTeams(teamsRes);
    setManagers(managersRes);
    setSurveys(surveysRes);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function createOrg() {
    if (!newOrg.name || !newOrg.slug) return;
    await fetch("/api/orgs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newOrg),
    });
    setNewOrg({ name: "", slug: "" });
    load();
  }

  async function createTeam() {
    if (!newTeam.name || !newTeam.orgId) return;
    await fetch("/api/teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newTeam.name,
        orgId: newTeam.orgId,
        managerId: newTeam.managerId || undefined,
      }),
    });
    setNewTeam({ name: "", orgId: "", managerId: "" });
    load();
  }

  async function createManager() {
    if (!newManager.name || !newManager.email || !newManager.orgId) return;
    await fetch("/api/managers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newManager),
    });
    setNewManager({ name: "", email: "", orgId: "" });
    load();
  }

  async function createSurvey() {
    if (!newSurvey.teamId && !newSurvey.managerId) return;
    const payload = newSurvey.managerId
      ? { managerId: newSurvey.managerId }
      : { teamId: newSurvey.teamId, type: newSurvey.type };
    await fetch("/api/surveys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setNewSurvey({ teamId: "", managerId: "", type: "ARISTOTLE" });
    load();
  }

  async function activateSurvey(id: string) {
    await fetch(`/api/surveys/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ACTIVE" }),
    });
    load();
  }

  async function closeSurvey(id: string) {
    await fetch(`/api/surveys/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CLOSED" }),
    });
    load();
  }

  async function runTeamDiagnostics(teamId: string) {
    setAiLoading(`diagnostics-${teamId}`);
    setAiResult(null);
    const res = await fetch("/api/agents/team-diagnostics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamId }),
    });
    const data = await res.json();
    setAiLoading(null);
    if (res.ok) {
      setAiResult(`Diagnostics complete: ${data.report.healthSummary}`);
    } else {
      setAiResult(`Error: ${data.error}`);
    }
  }

  async function runManagerCoach(managerId: string) {
    setAiLoading(`coach-${managerId}`);
    setAiResult(null);
    const res = await fetch("/api/agents/manager-coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ managerId }),
    });
    const data = await res.json();
    setAiLoading(null);
    if (res.ok) {
      setAiResult(`Coaching plan generated: ${data.plan.executiveSummary}`);
    } else {
      setAiResult(`Error: ${data.error}`);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="flex items-center gap-3 text-gray-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-indigo-500" />
          Loading…
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage organizations, teams, managers, and surveys
          </p>
        </div>
        <Link
          href="/admin/surveys/builder"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          Custom Survey Builder
        </Link>
      </div>

      {/* AI Result Banner */}
      {aiResult && (
        <div className="rounded-lg bg-indigo-50 border border-indigo-200 p-4 text-sm text-indigo-800">
          <strong>AI Result:</strong> {aiResult}
          <button onClick={() => setAiResult(null)} className="ml-3 text-indigo-400 hover:text-indigo-600">✕</button>
        </div>
      )}

      {isViewer && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
          You are viewing as <strong>ORG_VIEWER</strong>. Mutation controls are hidden.
        </div>
      )}

      {!isViewer && <div className="grid grid-cols-2 gap-6">
        {/* Create Organization */}
        <Card>
          <CardHeader>
            <CardTitle>Create Organization</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              value={newOrg.name}
              onChange={(e) => setNewOrg((p) => ({ ...p, name: e.target.value }))}
              placeholder="Organization name"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              value={newOrg.slug}
              onChange={(e) =>
                setNewOrg((p) => ({
                  ...p,
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                }))
              }
              placeholder="slug (e.g. acme-corp)"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Button onClick={createOrg} className="w-full">
              Create Organization
            </Button>
          </CardContent>
        </Card>

        {/* Create Manager */}
        <Card>
          <CardHeader>
            <CardTitle>Create Manager</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              value={newManager.name}
              onChange={(e) => setNewManager((p) => ({ ...p, name: e.target.value }))}
              placeholder="Full name"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              value={newManager.email}
              onChange={(e) => setNewManager((p) => ({ ...p, email: e.target.value }))}
              placeholder="Email"
              type="email"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select
              value={newManager.orgId}
              onChange={(e) => setNewManager((p) => ({ ...p, orgId: e.target.value }))}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select organization</option>
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
            <Button onClick={createManager} className="w-full">
              Create Manager
            </Button>
          </CardContent>
        </Card>

        {/* Create Team */}
        <Card>
          <CardHeader>
            <CardTitle>Create Team</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              value={newTeam.name}
              onChange={(e) => setNewTeam((p) => ({ ...p, name: e.target.value }))}
              placeholder="Team name"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select
              value={newTeam.orgId}
              onChange={(e) => setNewTeam((p) => ({ ...p, orgId: e.target.value }))}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select organization</option>
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
            <select
              value={newTeam.managerId}
              onChange={(e) => setNewTeam((p) => ({ ...p, managerId: e.target.value }))}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Assign manager (optional)</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
            <Button onClick={createTeam} className="w-full">
              Create Team
            </Button>
          </CardContent>
        </Card>

        {/* Create Survey */}
        <Card>
          <CardHeader>
            <CardTitle>Create Survey</CardTitle>
            <CardDescription>Team survey (Aristotle/PS) or manager survey (Oxygen)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <select
              value={newSurvey.teamId}
              onChange={(e) => setNewSurvey((p) => ({ ...p, teamId: e.target.value, managerId: "" }))}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select team (for team survey)</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            {newSurvey.teamId && (
              <select
                value={newSurvey.type}
                onChange={(e) => setNewSurvey((p) => ({ ...p, type: e.target.value }))}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ARISTOTLE">Aristotle (5 dynamics)</option>
                <option value="PS_SCALE">Edmondson PS Scale</option>
                <option value="CUSTOM">Custom Template</option>
              </select>
            )}
            <div className="text-center text-xs text-gray-400">— or —</div>
            <select
              value={newSurvey.managerId}
              onChange={(e) => setNewSurvey((p) => ({ ...p, managerId: e.target.value, teamId: "" }))}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select manager (for Oxygen survey)</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
            <Button onClick={createSurvey} className="w-full">
              Create Survey
            </Button>
          </CardContent>
        </Card>
      </div>}

      {/* Survey Management */}
      <Card>
        <CardHeader>
          <CardTitle>Survey Management</CardTitle>
          <CardDescription>Activate surveys to generate shareable anonymous links</CardDescription>
        </CardHeader>
        <CardContent>
          {surveys.length === 0 ? (
            <p className="text-sm text-gray-400">No surveys created yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-gray-100">
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Responses</th>
                  <th className="pb-3">Survey Link</th>
                  <th className="pb-3">AI Actions</th>
                  <th className="pb-3">Actions</th>
                  <th className="pb-3 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {surveys.map((survey) => {
                  const surveyUrl = `${typeof window !== "undefined" ? window.location.origin : "http://localhost:3300"}/surveys/${survey.anonymousLinkToken}`;
                  const team = teams.find((t) => t.id === (survey as { teamId?: string }).teamId);
                  const manager = managers.find((m) => m.id === (survey as { managerId?: string }).managerId);
                  return (
                    <tr key={survey.id} className="hover:bg-gray-50">
                      <td className="py-3 pr-4">
                        <div className="font-medium">{survey.type}</div>
                        <div className="text-xs text-gray-400">
                          {team?.name ?? manager?.name ?? "—"}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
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
                      <td className="py-3 pr-4 text-gray-600">
                        {survey._count.responses}
                      </td>
                      <td className="py-3 pr-4">
                        {survey.status === "ACTIVE" && (
                          <button
                            onClick={() => navigator.clipboard.writeText(surveyUrl)}
                            className="text-xs text-indigo-600 hover:underline"
                            title={surveyUrl}
                          >
                            Copy link
                          </button>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        {survey.status === "CLOSED" && survey._count.responses > 0 && (
                          <div className="flex gap-2">
                            {team && (
                              <Button
                                size="sm"
                                variant="secondary"
                                loading={aiLoading === `diagnostics-${team.id}`}
                                onClick={() => runTeamDiagnostics(team.id)}
                              >
                                Diagnose
                              </Button>
                            )}
                            {manager && (
                              <Button
                                size="sm"
                                variant="secondary"
                                loading={aiLoading === `coach-${manager.id}`}
                                onClick={() => runManagerCoach(manager.id)}
                              >
                                Coach
                              </Button>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex gap-2">
                          {survey.status === "DRAFT" && (
                            <Button size="sm" onClick={() => activateSurvey(survey.id)}>
                              Activate
                            </Button>
                          )}
                          {survey.status === "ACTIVE" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => closeSurvey(survey.id)}
                            >
                              Close
                            </Button>
                          )}
                        </div>
                      </td>
                      <td className="py-3 text-right text-xs text-gray-400">
                        {formatDate(survey.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Orgs/Teams/Managers overview */}
      <div className="grid grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Organizations</CardTitle>
          </CardHeader>
          <CardContent>
            {orgs.length === 0 ? (
              <p className="text-sm text-gray-400">None yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {orgs.map((o) => (
                  <li key={o.id} className="flex justify-between">
                    <span>{o.name}</span>
                    <Badge variant="neutral">{o._count.teams} teams</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Teams</CardTitle>
          </CardHeader>
          <CardContent>
            {teams.length === 0 ? (
              <p className="text-sm text-gray-400">None yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {teams.map((t) => (
                  <li key={t.id} className="flex justify-between">
                    <span>{t.name}</span>
                    <span className="text-xs text-gray-400">{t.manager?.name ?? "—"}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Managers</CardTitle>
          </CardHeader>
          <CardContent>
            {managers.length === 0 ? (
              <p className="text-sm text-gray-400">None yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {managers.map((m) => (
                  <li key={m.id}>
                    <div>{m.name}</div>
                    <div className="text-xs text-gray-400">{m.email}</div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
