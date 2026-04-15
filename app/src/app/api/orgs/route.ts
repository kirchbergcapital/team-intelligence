import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const CreateOrgSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
});

export async function GET() {
  const orgs = await prisma.organization.findMany({
    include: { _count: { select: { teams: true, managers: true } } },
    orderBy: { createdAt: "asc" },
  });
  return Response.json(orgs);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = CreateOrgSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const org = await prisma.organization.create({ data: parsed.data });
    return Response.json(org, { status: 201 });
  } catch {
    return Response.json({ error: "Slug already exists" }, { status: 409 });
  }
}
