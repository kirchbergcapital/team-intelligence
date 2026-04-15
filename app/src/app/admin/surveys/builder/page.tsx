"use client";

import { useState, useEffect } from "react";

interface Question {
  id: string;
  text: string;
  groupKey: string;
  reverseScored: boolean;
}

interface Org {
  id: string;
  name: string;
}

export default function SurveyBuilderPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [scale, setScale] = useState<"likert5" | "likert7">("likert5");
  const [questions, setQuestions] = useState<Question[]>([
    { id: `q${Date.now()}`, text: "", groupKey: "", reverseScored: false },
  ]);
  const [orgId, setOrgId] = useState("");
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/orgs")
      .then((r) => r.json())
      .then((data) => {
        setOrgs(data);
        if (data.length > 0) setOrgId(data[0].id);
      })
      .catch(() => {});
  }, []);

  function addQuestion() {
    setQuestions((prev) => [
      ...prev,
      { id: `q${Date.now()}`, text: "", groupKey: "", reverseScored: false },
    ]);
  }

  function removeQuestion(idx: number) {
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  }

  function moveUp(idx: number) {
    if (idx === 0) return;
    setQuestions((prev) => {
      const copy = [...prev];
      [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
      return copy;
    });
  }

  function moveDown(idx: number) {
    setQuestions((prev) => {
      if (idx === prev.length - 1) return prev;
      const copy = [...prev];
      [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
      return copy;
    });
  }

  function updateQuestion(idx: number, field: keyof Question, value: string | boolean) {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, [field]: value } : q))
    );
  }

  async function handleSave() {
    setError(null);
    setSaved(null);

    if (!name.trim()) { setError("Survey name is required."); return; }
    if (!orgId) { setError("Please select an organization."); return; }
    if (questions.some((q) => !q.text.trim())) { setError("All questions must have text."); return; }

    setSaving(true);
    try {
      const res = await fetch("/api/survey-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId, name, description, scale, questions }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ? JSON.stringify(data.error) : "Failed to save template.");
      } else {
        setSaved(data.id);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "8px 10px",
    borderRadius: "6px",
    border: "1px solid #e5e7eb",
    fontSize: "13px",
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        maxWidth: "780px",
        margin: "0 auto",
        padding: "32px 24px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "22px", fontWeight: 700, color: "#111827", margin: "0 0 4px" }}>
          Custom Survey Builder
        </h1>
        <p style={{ color: "#6b7280", fontSize: "14px", margin: 0 }}>
          Build a custom Likert-scale survey and save it as a template.
        </p>
      </div>

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "8px", padding: "12px 14px", marginBottom: "20px", color: "#dc2626", fontSize: "13px" }}>
          {error}
        </div>
      )}

      {saved && (
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "8px", padding: "12px 14px", marginBottom: "20px", color: "#16a34a", fontSize: "13px" }}>
          Template saved successfully (id: {saved}).{" "}
          <a href="/admin" style={{ color: "#4f46e5", textDecoration: "underline" }}>Back to Admin</a>
        </div>
      )}

      {/* Basic fields */}
      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "24px", marginBottom: "20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#374151", marginBottom: "5px" }}>Survey Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Team Engagement Q3" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#374151", marginBottom: "5px" }}>Organization *</label>
            <select value={orgId} onChange={(e) => setOrgId(e.target.value)} style={inputStyle}>
              <option value="">Select org</option>
              {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#374151", marginBottom: "5px" }}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain the purpose of this survey to respondents"
            rows={2}
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>
        <div>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#374151", marginBottom: "5px" }}>Scale</label>
          <div style={{ display: "flex", gap: "12px" }}>
            {(["likert5", "likert7"] as const).map((s) => (
              <label key={s} style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px", color: "#374151" }}>
                <input type="radio" name="scale" value={s} checked={scale === s} onChange={() => setScale(s)} />
                {s === "likert5" ? "Likert 5 (Strongly Disagree → Strongly Agree)" : "Likert 7 (7-point scale)"}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Questions */}
      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", padding: "24px", marginBottom: "20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 style={{ fontSize: "15px", fontWeight: 600, color: "#111827", margin: 0 }}>
            Questions ({questions.length})
          </h2>
          <button
            onClick={addQuestion}
            style={{ padding: "6px 14px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: "6px", fontSize: "13px", cursor: "pointer", fontWeight: 500 }}
          >
            + Add Question
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {questions.map((q, idx) => (
            <div
              key={q.id}
              style={{ border: "1px solid #f3f4f6", borderRadius: "8px", padding: "14px", background: "#fafafa" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                <span style={{ fontSize: "12px", fontWeight: 600, color: "#6b7280", minWidth: "20px" }}>#{idx + 1}</span>
                <input
                  value={q.text}
                  onChange={(e) => updateQuestion(idx, "text", e.target.value)}
                  placeholder="Question text"
                  style={{ ...inputStyle, flex: 1 }}
                />
                <button onClick={() => moveUp(idx)} disabled={idx === 0} style={{ padding: "4px 8px", border: "1px solid #e5e7eb", borderRadius: "4px", background: "#fff", cursor: idx === 0 ? "not-allowed" : "pointer", fontSize: "12px" }}>↑</button>
                <button onClick={() => moveDown(idx)} disabled={idx === questions.length - 1} style={{ padding: "4px 8px", border: "1px solid #e5e7eb", borderRadius: "4px", background: "#fff", cursor: idx === questions.length - 1 ? "not-allowed" : "pointer", fontSize: "12px" }}>↓</button>
                <button onClick={() => removeQuestion(idx)} style={{ padding: "4px 8px", border: "1px solid #fecaca", borderRadius: "4px", background: "#fff", cursor: "pointer", color: "#dc2626", fontSize: "12px" }}>✕</button>
              </div>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", fontSize: "11px", color: "#6b7280", marginBottom: "3px" }}>Group Key (optional)</label>
                  <input
                    value={q.groupKey}
                    onChange={(e) => updateQuestion(idx, "groupKey", e.target.value)}
                    placeholder="e.g. engagement"
                    style={{ ...inputStyle, fontSize: "12px" }}
                  />
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#374151", cursor: "pointer", paddingTop: "14px" }}>
                  <input
                    type="checkbox"
                    checked={q.reverseScored}
                    onChange={(e) => updateQuestion(idx, "reverseScored", e.target.checked)}
                  />
                  Reverse scored
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Save */}
      <div style={{ display: "flex", gap: "12px" }}>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{ padding: "10px 24px", background: saving ? "#c7d2fe" : "#4f46e5", color: "#fff", border: "none", borderRadius: "8px", fontSize: "14px", fontWeight: 600, cursor: saving ? "not-allowed" : "pointer" }}
        >
          {saving ? "Saving…" : "Save Template"}
        </button>
        <a
          href="/admin"
          style={{ padding: "10px 24px", background: "#f3f4f6", color: "#374151", border: "none", borderRadius: "8px", fontSize: "14px", fontWeight: 500, cursor: "pointer", textDecoration: "none", display: "inline-flex", alignItems: "center" }}
        >
          Cancel
        </a>
      </div>
    </div>
  );
}
