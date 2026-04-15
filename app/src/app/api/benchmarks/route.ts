import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  const authResult = await requireAuth();
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(req.url);
  const surveyType = searchParams.get("surveyType") ?? "ARISTOTLE";

  if (!["ARISTOTLE", "PS_SCALE", "OXYGEN", "CUSTOM"].includes(surveyType)) {
    return Response.json({ error: "Invalid surveyType" }, { status: 400 });
  }

  const snapshot = await prisma.benchmarkSnapshot.findFirst({
    where: { surveyType: surveyType as "ARISTOTLE" | "PS_SCALE" | "OXYGEN" | "CUSTOM" },
    orderBy: { snapshotAt: "desc" },
  });

  if (!snapshot) {
    return Response.json(null);
  }

  return Response.json(snapshot);
}
