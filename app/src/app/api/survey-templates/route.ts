import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireOrgAdmin } from "@/lib/auth-helpers";
import { z } from "zod";

const QuestionSchema = z.object({
  id: z.string(),
  text: z.string(),
  groupKey: z.string().optional(),
  reverseScored: z.boolean().optional(),
});

const CreateSchema = z.object({
  orgId: z.string(),
  name: z.string().min(1),
  description: z.string().optional(),
  scale: z.enum(["likert5", "likert7"]).default("likert5"),
  questions: z.array(QuestionSchema).min(1),
});

export async function GET(req: NextRequest) {
  const authResult = await requireAuth();
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("orgId");

  const templates = await prisma.customSurveyTemplate.findMany({
    where: orgId ? { orgId } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return Response.json(templates);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  // Require ORG_ADMIN or higher scoped to the target org
  const authResult = await requireOrgAdmin(parsed.data.orgId);
  if (!authResult.ok) return authResult.response;

  const { orgId, name, description, scale, questions } = parsed.data;

  const template = await prisma.customSurveyTemplate.create({
    data: {
      orgId,
      name,
      description,
      scale,
      questions: questions as object[],
    },
  });

  return Response.json(template, { status: 201 });
}
