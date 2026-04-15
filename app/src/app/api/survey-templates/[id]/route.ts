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

const PatchSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  scale: z.enum(["likert5", "likert7"]).optional(),
  questions: z.array(QuestionSchema).optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth();
  if (!authResult.ok) return authResult.response;

  const { id } = await params;

  const template = await prisma.customSurveyTemplate.findUnique({
    where: { id },
  });

  if (!template) {
    return Response.json({ error: "Template not found" }, { status: 404 });
  }

  return Response.json(template);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const body = await req.json();
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  // Look up template to get orgId for scope check
  const existing = await prisma.customSurveyTemplate.findUnique({ where: { id }, select: { orgId: true } });
  if (!existing) {
    return Response.json({ error: "Template not found" }, { status: 404 });
  }

  const authResult = await requireOrgAdmin(existing.orgId);
  if (!authResult.ok) return authResult.response;

  const data = parsed.data;

  const template = await prisma.customSurveyTemplate.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.scale !== undefined && { scale: data.scale }),
      ...(data.questions !== undefined && { questions: data.questions as object[] }),
    },
  });

  return Response.json(template);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Look up template to get orgId for scope check
  const existing = await prisma.customSurveyTemplate.findUnique({ where: { id }, select: { orgId: true } });
  if (!existing) {
    return Response.json({ error: "Template not found" }, { status: 404 });
  }

  const authResult = await requireOrgAdmin(existing.orgId);
  if (!authResult.ok) return authResult.response;

  await prisma.customSurveyTemplate.delete({
    where: { id },
  });

  return new Response(null, { status: 204 });
}
