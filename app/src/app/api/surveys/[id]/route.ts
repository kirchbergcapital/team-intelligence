// GET /api/surveys/[id] — fetch survey + questions config
// PATCH /api/surveys/[id] — activate or close a survey
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { SURVEY_CONFIGS } from "@/lib/survey-configs";
import { z } from "zod";

const UpdateSchema = z.object({
  status: z.enum(["ACTIVE", "CLOSED", "DRAFT"]),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Try team survey first
  let cycle = await prisma.surveyCycle.findUnique({
    where: { id },
    include: { _count: { select: { responses: true } } },
  });

  if (cycle) {
    const config = SURVEY_CONFIGS[cycle.type] ?? null;
    return Response.json({ ...cycle, config });
  }

  // Try manager survey
  const managerSurvey = await prisma.managerSurvey.findUnique({
    where: { id },
    include: { _count: { select: { responses: true } } },
  });

  if (!managerSurvey) {
    return Response.json({ error: "Survey not found" }, { status: 404 });
  }

  const config = SURVEY_CONFIGS["OXYGEN"];
  return Response.json({ ...managerSurvey, config });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const now = new Date();
  const updateData = {
    status: parsed.data.status,
    ...(parsed.data.status === "ACTIVE" ? { startedAt: now } : {}),
    ...(parsed.data.status === "CLOSED" ? { closedAt: now } : {}),
  };

  // Try team survey
  try {
    const updated = await prisma.surveyCycle.update({
      where: { id },
      data: updateData,
    });
    return Response.json(updated);
  } catch {
    // Try manager survey
    try {
      const updated = await prisma.managerSurvey.update({
        where: { id },
        data: updateData,
      });
      return Response.json(updated);
    } catch {
      return Response.json({ error: "Survey not found" }, { status: 404 });
    }
  }
}
