"use client";

import { useState } from "react";
import type { SurveyConfig } from "@/lib/survey-configs";
import { Button } from "@/components/ui/button";
import { v4 as uuidv4 } from "uuid";

interface SurveyFormProps {
  surveyId: string;
  config: SurveyConfig;
  onComplete: () => void;
}

export function SurveyForm({ surveyId, config, onComplete }: SurveyFormProps) {
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [qualitativeText, setQualitativeText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scoredQuestions = config.questions.filter((q) => q.groupKey !== "open");
  const openQuestion = config.questions.find((q) => q.groupKey === "open");
  const answered = Object.keys(responses).length;
  const total = scoredQuestions.length;
  const progress = Math.round((answered / total) * 100);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (answered < total) {
      setError("Please answer all questions before submitting.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/surveys/${surveyId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          respondentToken: uuidv4(),
          responses,
          qualitativeText: qualitativeText.trim() || undefined,
        }),
      });
      if (res.status === 409) {
        setError("It looks like you have already submitted this survey.");
        return;
      }
      if (!res.ok) {
        setError("An error occurred. Please try again.");
        return;
      }
      onComplete();
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-500">
          <span>{answered}/{total} answered</span>
          <span>{progress}%</span>
        </div>
        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Scale header */}
      <div className="hidden md:grid gap-2 text-xs text-center text-gray-400"
        style={{ gridTemplateColumns: "1fr repeat(var(--scale-points, 5), 44px)" }}>
        <div />
        {config.scaleLabels.map((label, i) => (
          <div key={i}>{label}</div>
        ))}
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {scoredQuestions.map((q, idx) => {
          const scalePoints = config.scaleLabels.length;
          return (
            <div key={q.id} className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
              <p className="text-sm text-gray-800 font-medium leading-snug">
                <span className="text-gray-400 mr-1">{idx + 1}.</span>
                {q.text}
              </p>

              {/* Mobile: labeled buttons */}
              <div className="flex flex-wrap gap-2 md:hidden">
                {config.scaleLabels.map((label, val) => {
                  const value = val + 1;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setResponses((prev) => ({ ...prev, [q.id]: value }))}
                      className={`flex-1 min-w-[60px] py-2 px-2 rounded-lg border text-xs font-medium transition-colors ${
                        responses[q.id] === value
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {value}. {label.split(" ")[0]}
                    </button>
                  );
                })}
              </div>

              {/* Desktop: radio row */}
              <div
                className="hidden md:grid items-center gap-2"
                style={{ gridTemplateColumns: `1fr repeat(${scalePoints}, 44px)` }}
              >
                <div />
                {Array.from({ length: scalePoints }, (_, i) => i + 1).map((value) => (
                  <div key={value} className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setResponses((prev) => ({ ...prev, [q.id]: value }))}
                      className={`h-8 w-8 rounded-full border-2 text-xs font-semibold transition-colors ${
                        responses[q.id] === value
                          ? "border-indigo-500 bg-indigo-500 text-white"
                          : "border-gray-300 text-gray-500 hover:border-indigo-300"
                      }`}
                    >
                      {value}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Open-ended question */}
        {openQuestion && (
          <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
            <p className="text-sm text-gray-800 font-medium">{openQuestion.text}</p>
            <textarea
              value={qualitativeText}
              onChange={(e) => setQualitativeText(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Your response here…"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" size="lg" loading={submitting}>
          Submit Response
        </Button>
      </div>
    </form>
  );
}
