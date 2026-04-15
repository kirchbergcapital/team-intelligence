"use client";

import { use, useState, useEffect } from "react";
import { SurveyForm } from "@/components/surveys/SurveyForm";
import type { SurveyConfig } from "@/lib/survey-configs";

interface SurveyData {
  surveyId: string;
  type: string;
  title: string;
  description: string;
  teamName?: string;
  managerName?: string;
  config: SurveyConfig;
}

export default function SurveyPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const [survey, setSurvey] = useState<SurveyData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    fetch(`/api/surveys/token/${token}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json();
          setError(data.error ?? "Survey not found.");
          return;
        }
        setSurvey(await res.json());
      })
      .catch(() => setError("Failed to load survey. Please try again."));
  }, [token]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="text-5xl mb-4">🔒</div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Survey Unavailable</h1>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-indigo-500" />
          Loading survey…
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="text-5xl mb-4">✓</div>
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Thank you!</h1>
          <p className="text-gray-500 text-sm">
            Your anonymous response has been recorded. Your feedback helps build a better team.
          </p>
          <p className="text-xs text-gray-400 mt-4">
            No identifying information was stored.
          </p>
        </div>
      </div>
    );
  }

  const contextLabel = survey.teamName
    ? `for team: ${survey.teamName}`
    : survey.managerName
    ? `for: ${survey.managerName}`
    : "";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs text-indigo-600 bg-indigo-50 rounded-full px-3 py-1 mb-4">
            <span>Anonymous Survey</span>
            {contextLabel && <span>· {contextLabel}</span>}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{survey.title}</h1>
          <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
            {survey.description}
          </p>
          <p className="text-xs text-gray-400 mt-3">
            ~{survey.config.estimatedMinutes} min · All responses are anonymous and aggregated only
          </p>
        </div>

        {/* Scale explanation */}
        <div className="mb-6 rounded-xl bg-white border border-gray-200 p-4">
          <p className="text-xs text-gray-500 font-medium mb-2">SCALE</p>
          <div className="flex justify-between text-xs text-gray-600">
            {survey.config.scaleLabels.map((label, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100 font-semibold text-gray-700">
                  {i + 1}
                </span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <SurveyForm
          surveyId={survey.surveyId}
          config={survey.config}
          onComplete={() => setCompleted(true)}
        />
      </div>
    </div>
  );
}
