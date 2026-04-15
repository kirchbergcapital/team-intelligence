import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateAutomationAuth } from "../auth";

/**
 * GET /api/automation/orgs
 * Returns all active organisations. Used by n8n to discover which orgs to run cycles for.
 * Requires automation API key.
 */
export async function GET(req: NextRequest) {
  if (!validateAutomationAuth(req)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orgs = await prisma.organization.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return Response.json({ orgs });
}
