import { PDFDocument, rgb, StandardFonts, PDFPage, PDFFont } from "pdf-lib";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export interface TeamReportData {
  teamName: string;
  orgName: string;
  generatedAt: Date;
  scores: {
    psychologicalSafety: number;
    dependability: number;
    structureClarity: number;
    meaning: number;
    impact: number;
    overallScore: number;
  };
  responseCount: number;
  diagnosticSummary?: string;
  cycles: Array<{ title?: string; closedAt?: Date; overallScore: number }>;
}

export interface ManagerReportData {
  managerName: string;
  orgName: string;
  generatedAt: Date;
  overallScore: number;
  behaviorScores: Record<string, number>;
  responseCount: number;
  coachingSummary?: string;
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

const INDIGO = rgb(0.31, 0.28, 0.9);
const DARK = rgb(0.07, 0.09, 0.15);
const GRAY = rgb(0.42, 0.45, 0.52);
const LIGHT_GRAY = rgb(0.94, 0.95, 0.96);
const WHITE = rgb(1, 1, 1);
const GREEN = rgb(0.12, 0.68, 0.39);
const YELLOW = rgb(0.92, 0.65, 0.12);
const RED = rgb(0.86, 0.22, 0.22);

function scoreColor(score: number) {
  if (score >= 4.0) return GREEN;
  if (score >= 3.2) return YELLOW;
  return RED;
}

function drawText(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  font: PDFFont,
  size: number,
  color = DARK
) {
  page.drawText(text, { x, y, font, size, color });
}

function drawRect(
  page: PDFPage,
  x: number,
  y: number,
  width: number,
  height: number,
  color: ReturnType<typeof rgb>
) {
  page.drawRectangle({ x, y, width, height, color });
}

function wrapText(text: string, maxCharsPerLine: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length <= maxCharsPerLine) {
      current = (current + " " + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// ─────────────────────────────────────────────
// Team Report
// ─────────────────────────────────────────────

export async function generateTeamPDF(data: TeamReportData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // ── Cover page ──────────────────────────────
  const cover = pdfDoc.addPage([595, 842]); // A4
  const cw = cover.getWidth();

  // Header bar
  drawRect(cover, 0, 742, cw, 100, INDIGO);
  drawText(cover, "Team Intelligence Report", 40, 800, helveticaBold, 22, WHITE);
  drawText(cover, "Powered by Google Project Aristotle Framework", 40, 775, helvetica, 11, rgb(0.8, 0.8, 1));

  // Team info
  drawText(cover, data.teamName, 40, 700, helveticaBold, 26, DARK);
  drawText(cover, data.orgName, 40, 672, helvetica, 14, GRAY);
  drawText(cover, `Generated: ${data.generatedAt.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`, 40, 650, helvetica, 11, GRAY);
  drawText(cover, `${data.responseCount} survey responses`, 40, 632, helvetica, 11, GRAY);

  // Overall score box
  drawRect(cover, 40, 560, 180, 60, LIGHT_GRAY);
  drawText(cover, "Overall Score", 55, 606, helvetica, 10, GRAY);
  drawText(cover, `${data.scores.overallScore.toFixed(2)} / 5.0`, 55, 582, helveticaBold, 20, scoreColor(data.scores.overallScore));

  // ── Score page ──────────────────────────────
  const scorePage = pdfDoc.addPage([595, 842]);

  // Header
  drawRect(scorePage, 0, 800, 595, 42, INDIGO);
  drawText(scorePage, "5 Team Dynamics — Aristotle Framework", 40, 816, helveticaBold, 14, WHITE);

  const dynamics: Array<{ label: string; key: keyof typeof data.scores }> = [
    { label: "Psychological Safety (35%)", key: "psychologicalSafety" },
    { label: "Dependability (25%)", key: "dependability" },
    { label: "Structure & Clarity (20%)", key: "structureClarity" },
    { label: "Meaning of Work (10%)", key: "meaning" },
    { label: "Impact of Work (10%)", key: "impact" },
  ];

  let y = 750;
  // Table header
  drawText(scorePage, "Dimension", 40, y, helveticaBold, 11, GRAY);
  drawText(scorePage, "Score", 380, y, helveticaBold, 11, GRAY);
  drawText(scorePage, "Bar", 440, y, helveticaBold, 11, GRAY);
  y -= 16;
  scorePage.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 0.5, color: LIGHT_GRAY });
  y -= 10;

  for (const d of dynamics) {
    const score = data.scores[d.key] as number;
    // Row background alternating
    drawText(scorePage, d.label, 40, y, helvetica, 11, DARK);
    drawText(scorePage, score.toFixed(2), 380, y, helveticaBold, 11, scoreColor(score));
    // Mini bar
    const barWidth = Math.round((score / 5) * 100);
    drawRect(scorePage, 440, y - 2, 100, 10, LIGHT_GRAY);
    drawRect(scorePage, 440, y - 2, barWidth, 10, scoreColor(score));
    y -= 32;
  }

  // Overall
  y -= 8;
  scorePage.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 0.5, color: LIGHT_GRAY });
  y -= 18;
  drawText(scorePage, "Overall Score", 40, y, helveticaBold, 12, DARK);
  drawText(scorePage, data.scores.overallScore.toFixed(2), 380, y, helveticaBold, 14, scoreColor(data.scores.overallScore));

  // Trend table if cycles available
  if (data.cycles.length > 0) {
    y -= 50;
    drawText(scorePage, "Score History", 40, y, helveticaBold, 13, DARK);
    y -= 20;
    for (const cycle of data.cycles.slice(0, 5)) {
      const label = cycle.title ?? (cycle.closedAt ? cycle.closedAt.toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—");
      drawText(scorePage, label, 40, y, helvetica, 10, GRAY);
      drawText(scorePage, cycle.overallScore.toFixed(2), 380, y, helveticaBold, 10, scoreColor(cycle.overallScore));
      y -= 18;
    }
  }

  // ── Diagnostic page (if available) ──────────
  if (data.diagnosticSummary) {
    const diagPage = pdfDoc.addPage([595, 842]);
    drawRect(diagPage, 0, 800, 595, 42, INDIGO);
    drawText(diagPage, "AI Diagnostic Summary", 40, 816, helveticaBold, 14, WHITE);

    let dy = 760;
    const lines = wrapText(data.diagnosticSummary, 90);
    for (const line of lines) {
      drawText(diagPage, line, 40, dy, helvetica, 11, DARK);
      dy -= 18;
      if (dy < 60) break;
    }

    // Footer
    drawText(diagPage, "Generated by Team Intelligence | Google Project Aristotle Framework", 40, 30, helvetica, 9, GRAY);
  }

  // Footer on all pages
  for (const page of pdfDoc.getPages()) {
    drawText(page, "Generated by Team Intelligence | Google Project Aristotle Framework", 40, 20, helvetica, 8, GRAY);
  }

  return pdfDoc.save();
}

// ─────────────────────────────────────────────
// Manager Report
// ─────────────────────────────────────────────

const BEHAVIOR_LABELS: Record<string, string> = {
  "1": "Is a good coach",
  "2": "Empowers team, avoids micromanaging",
  "3": "Creates inclusive environment",
  "4": "Productive and results-oriented",
  "5": "Good communicator",
  "6": "Supports career development",
  "7": "Clear vision & strategy",
  "8": "Has relevant technical expertise",
  "9": "Collaborates across the org",
  "10": "Strong decision-maker",
};

export async function generateManagerPDF(data: ManagerReportData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // ── Cover page ──────────────────────────────
  const cover = pdfDoc.addPage([595, 842]);
  const cw = cover.getWidth();

  drawRect(cover, 0, 742, cw, 100, INDIGO);
  drawText(cover, "Manager Effectiveness Report", 40, 800, helveticaBold, 22, WHITE);
  drawText(cover, "Powered by Google Project Oxygen Framework", 40, 775, helvetica, 11, rgb(0.8, 0.8, 1));

  drawText(cover, data.managerName, 40, 700, helveticaBold, 26, DARK);
  drawText(cover, data.orgName, 40, 672, helvetica, 14, GRAY);
  drawText(cover, `Generated: ${data.generatedAt.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`, 40, 650, helvetica, 11, GRAY);
  drawText(cover, `${data.responseCount} survey responses`, 40, 632, helvetica, 11, GRAY);

  drawRect(cover, 40, 560, 180, 60, LIGHT_GRAY);
  drawText(cover, "Overall Score", 55, 606, helvetica, 10, GRAY);
  drawText(cover, `${data.overallScore.toFixed(2)} / 5.0`, 55, 582, helveticaBold, 20, scoreColor(data.overallScore));

  // ── Behavior scores page ──────────────────────────────
  const bPage = pdfDoc.addPage([595, 842]);

  drawRect(bPage, 0, 800, 595, 42, INDIGO);
  drawText(bPage, "10 Manager Behaviors — Oxygen Framework", 40, 816, helveticaBold, 14, WHITE);

  let y = 752;
  drawText(bPage, "Behavior", 40, y, helveticaBold, 11, GRAY);
  drawText(bPage, "Score", 390, y, helveticaBold, 11, GRAY);
  drawText(bPage, "Bar", 450, y, helveticaBold, 11, GRAY);
  y -= 16;
  bPage.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 0.5, color: LIGHT_GRAY });
  y -= 10;

  for (const [key, label] of Object.entries(BEHAVIOR_LABELS)) {
    const score = data.behaviorScores[key] ?? 0;
    drawText(bPage, label, 40, y, helvetica, 10, DARK);
    drawText(bPage, score.toFixed(2), 390, y, helveticaBold, 10, scoreColor(score));
    const barWidth = Math.round((score / 5) * 90);
    drawRect(bPage, 450, y - 2, 90, 9, LIGHT_GRAY);
    drawRect(bPage, 450, y - 2, barWidth, 9, scoreColor(score));
    y -= 28;
  }

  // Overall
  y -= 6;
  bPage.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 0.5, color: LIGHT_GRAY });
  y -= 18;
  drawText(bPage, "Overall Score", 40, y, helveticaBold, 12, DARK);
  drawText(bPage, data.overallScore.toFixed(2), 390, y, helveticaBold, 14, scoreColor(data.overallScore));

  // ── Coaching summary page ──────────────────────────────
  if (data.coachingSummary) {
    const coachPage = pdfDoc.addPage([595, 842]);
    drawRect(coachPage, 0, 800, 595, 42, INDIGO);
    drawText(coachPage, "AI Coaching Summary", 40, 816, helveticaBold, 14, WHITE);

    let cy = 760;
    const lines = wrapText(data.coachingSummary, 90);
    for (const line of lines) {
      drawText(coachPage, line, 40, cy, helvetica, 11, DARK);
      cy -= 18;
      if (cy < 60) break;
    }
  }

  // Footer on all pages
  for (const page of pdfDoc.getPages()) {
    drawText(page, "Generated by Team Intelligence | Google Project Oxygen Framework", 40, 20, helvetica, 8, GRAY);
  }

  return pdfDoc.save();
}
