import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const Schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["SUPER_ADMIN", "ORG_ADMIN", "ORG_VIEWER"]).default("ORG_VIEWER"),
  orgId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  // Creating a SUPER_ADMIN always requires an authenticated SUPER_ADMIN caller.
  // ORG_ADMIN/ORG_VIEWER creation is also restricted to authenticated callers.
  const { auth } = await import("@/lib/auth");
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (parsed.data.role === "SUPER_ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return Response.json({ error: "Forbidden: only a SUPER_ADMIN can create another SUPER_ADMIN" }, { status: 403 });
  }
  if (session.user.role !== "SUPER_ADMIN" && parsed.data.role === "ORG_ADMIN") {
    return Response.json({ error: "Forbidden: only SUPER_ADMIN can create ORG_ADMIN users" }, { status: 403 });
  }

  const { name, email, password, role, orgId } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return Response.json({ error: "Email already registered" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: passwordHash,
      role,
      orgId: orgId ?? null,
    },
  });

  return Response.json(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    { status: 201 }
  );
}
