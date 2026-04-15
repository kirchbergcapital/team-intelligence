import { auth } from "./auth";
import type { Session } from "next-auth";

type AuthSuccess = { ok: true; session: Session };
type AuthFailure = { ok: false; response: Response };
export type AuthResult = AuthSuccess | AuthFailure;

export async function requireAuth(): Promise<AuthResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, response: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { ok: true, session };
}

export async function requireOrgAdmin(orgId?: string): Promise<AuthResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, response: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (session.user.role === "ORG_VIEWER") {
    return { ok: false, response: Response.json({ error: "Forbidden: ORG_VIEWER cannot perform this action" }, { status: 403 }) };
  }
  // Scope check: ORG_ADMIN can only act within their own org
  if (session.user.role === "ORG_ADMIN" && orgId && session.user.orgId !== orgId) {
    return { ok: false, response: Response.json({ error: "Forbidden: org mismatch" }, { status: 403 }) };
  }
  return { ok: true, session };
}

export async function requireSuperAdmin(): Promise<AuthResult> {
  const session = await auth();
  if (!session?.user) {
    return { ok: false, response: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (session.user.role !== "SUPER_ADMIN") {
    return { ok: false, response: Response.json({ error: "Forbidden: SUPER_ADMIN only" }, { status: 403 }) };
  }
  return { ok: true, session };
}

/**
 * Returns orgId for non-SUPER_ADMIN users, undefined for SUPER_ADMIN (can see all).
 */
export async function getOrgScope(): Promise<string | undefined> {
  const session = await auth();
  if (!session?.user) return undefined;
  if (session.user.role === "SUPER_ADMIN") return undefined;
  return session.user.orgId ?? undefined;
}
