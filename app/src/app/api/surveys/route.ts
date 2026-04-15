// Surveys API — create team survey cycles (ARISTOTLE, PS_SCALE) and manager surveys (OXYGEN)
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const CreateTeamSurveySchema = z.object({
  teamId: z.string().cuid(),
  type: z.enum(["ARISTOTLE", "PS_SCALE", "CUSTOM"]),
  title: z.string().optional(),
});

const CreateManagerSurveySchema = z.object({
  managerId: z.string().cuid(),
  title: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const teamId = req.nextUrl.searchParams.get("teamId");
  const managerId = req.nextUrl.searchParams.get("managerId");

  if (managerId) {
    const surveys = await prisma.managerSurvey.findMany({
      where: { managerId },
      include: {
        _count: { select: { responses: true } },
        effectivenessScore: {
          select: { overallScore: true, calculatedAt: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return Response.json(surveys);
  }

  const cycles = await prisma.surveyCycle.findMany({
    where: teamId ? { teamId } : undefined,
    include: {
      _count: { select: { responses: true } },
      healthScore: {
        select: { overallScore: true, calculatedAt: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return Response.json(cycles);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Route to manager survey if managerId present
  if (body.managerId) {
    const parsed = CreateManagerSurveySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const survey = await prisma.managerSurvey.create({
      data: {
        managerId: parsed.data.managerId,
        title: parsed.data.title,
      },
    });
    return Response.json(survey, { status: 201 });
  }

  const parsed = CreateTeamSurveySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const cycle = await prisma.surveyCycle.create({
    data: {
      teamId: parsed.data.teamId,
      type: parsed.data.type,
      title: parsed.data.title,
    },
  });
  return Response.json(cycle, { status: 201 });
}
