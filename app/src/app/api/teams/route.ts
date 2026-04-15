import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const CreateTeamSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  orgId: z.string().cuid(),
  managerId: z.string().cuid().optional(),
  teamSize: z.number().int().positive().optional(),
  isRemote: z.boolean().optional().default(false),
});

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId");
  const teams = await prisma.team.findMany({
    where: orgId ? { orgId } : undefined,
    include: {
      manager: { select: { id: true, name: true, email: true } },
      _count: { select: { teamMembers: true, surveyCycles: true } },
      healthScores: {
        orderBy: { calculatedAt: "desc" },
        take: 1,
        select: {
          psychologicalSafety: true,
          dependability: true,
          structureClarity: true,
          meaning: true,
          impact: true,
          overallScore: true,
          calculatedAt: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
  return Response.json(teams);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = CreateTeamSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const team = await prisma.team.create({
    data: parsed.data,
    include: { manager: { select: { id: true, name: true } } },
  });
  return Response.json(team, { status: 201 });
}
