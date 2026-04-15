import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const CreateManagerSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  orgId: z.string().cuid(),
});

export async function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId");
  const managers = await prisma.manager.findMany({
    where: orgId ? { orgId } : undefined,
    include: {
      _count: { select: { teams: true, managerSurveys: true } },
      effectivenessScores: {
        orderBy: { calculatedAt: "desc" },
        take: 1,
        select: { overallScore: true, behaviorScores: true, calculatedAt: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });
  return Response.json(managers);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = CreateManagerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  try {
    const manager = await prisma.manager.create({ data: parsed.data });
    return Response.json(manager, { status: 201 });
  } catch {
    return Response.json({ error: "Manager with this email already exists in org" }, { status: 409 });
  }
}
